import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { findLpmAnswerForPracticeQuestion } from "@/lib/lpm-answers";
import {
  buildCompactGradingPayload,
  evaluateLpmDraftDeterministically,
} from "@/lib/lpm-matcher";
import type { LpmAiGradingResult } from "@/lib/lpm-types";
import { findLpmQuestionById } from "@/lib/questions";
import {
  SESSION_COOKIE_NAME,
  consumeHintQuota,
} from "@/lib/rate-limiter";
import type { RateLimitStatus, TokenUsage } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface CheckRequestBody {
  questionId?: string;
  answerText?: string;
  subAnswers?: Record<string, string>;
  selectedNovelCode?: string;
  requestAiFeedback?: boolean;
}

function parseAiGradingJson(raw: string): LpmAiGradingResult {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as Partial<LpmAiGradingResult>;
    if (
      (parsed.status === "betul" ||
        parsed.status === "separa" ||
        parsed.status === "salah") &&
      typeof parsed.ringkasan === "string"
    ) {
      return {
        status: parsed.status,
        markah_anggaran: parsed.markah_anggaran,
        ringkasan: parsed.ringkasan,
        semakan_isi: Array.isArray(parsed.semakan_isi)
          ? parsed.semakan_isi
          : undefined,
        pembetulan_bahasa: Array.isArray(parsed.pembetulan_bahasa)
          ? parsed.pembetulan_bahasa
          : undefined,
      };
    }
  } catch {
    // Fall back to raw prose summary if model did not output JSON
  }

  return {
    status: "separa",
    ringkasan: raw.trim(),
  };
}

export async function POST(request: NextRequest) {
  let body: CheckRequestBody;
  try {
    body = (await request.json()) as CheckRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const {
    questionId,
    answerText = "",
    subAnswers = {},
    selectedNovelCode,
    requestAiFeedback = false,
  } = body;

  if (!questionId || typeof questionId !== "string") {
    return NextResponse.json(
      { error: "Missing questionId." },
      { status: 400 }
    );
  }

  const item = findLpmQuestionById(questionId);
  if (!item) {
    return NextResponse.json(
      { error: `LPM question '${questionId}' not found.` },
      { status: 404 }
    );
  }

  const answerScheme = findLpmAnswerForPracticeQuestion(item);
  const deterministic = evaluateLpmDraftDeterministically(
    item,
    answerScheme,
    answerText,
    subAnswers,
    selectedNovelCode
  );

  let aiGrading: LpmAiGradingResult | null = null;
  let tokenUsage: TokenUsage | null = null;
  let rateLimit: RateLimitStatus | undefined;
  let cookieToSet: { value: string; isHttps: boolean } | undefined;

  if (requestAiFeedback) {
    const apiKey = process.env.ILMU_API_KEY?.trim();
    const baseURL = process.env.ILMU_API_BASE_URL?.trim();
    const model = process.env.ILMU_MODEL?.trim() || "gpt-4o-mini";

    const quota = consumeHintQuota(request);
    rateLimit = quota.rateLimit;
    if (!quota.allowed) {
      return NextResponse.json(
        {
          error:
            "Had maksimum 20 permintaan AI bagi setiap sesi telah dicapai.",
          code: "RATE_LIMIT_EXCEEDED",
          deterministic,
          answerScheme,
          rateLimit,
        },
        { status: 429 }
      );
    }
    cookieToSet = { value: quota.cookieValue, isHttps: quota.isHttps };

    if (!apiKey) {
      const hits = deterministic.pointEvaluations.filter(
        (p) => p.status !== "belum"
      ).length;
      const total = deterministic.pointEvaluations.length;
      aiGrading = {
        status: hits === 0 ? "salah" : hits < total ? "separa" : "betul",
        ringkasan:
          "Mod Simulasi (ILMU_API_KEY belum ditetapkan): Penilaian ringkas dijana berdasarkan padanan kata kunci skema LPM dan semakan tatabahasa asas.",
        semakan_isi: deterministic.pointEvaluations.map((p) => ({
          perkara: p.label,
          status: p.status === "belum" ? "salah" : p.status,
          ulasan:
            p.status === "betul"
              ? "Isi dikesan dalam jawapan anda."
              : p.status === "separa"
              ? "Sebahagian kata kunci dikesan; perlu huraian lebih jelas."
              : "Belum dikesan dalam jawapan anda.",
        })),
      };
    } else {
      try {
        const client = new OpenAI({
          apiKey,
          ...(baseURL ? { baseURL } : {}),
        });
        const compactContext = buildCompactGradingPayload(
          item,
          answerScheme,
          selectedNovelCode
        );
        const studentSubmission = answerText.trim()
          ? answerText.trim()
          : JSON.stringify(subAnswers);

        const isEnglish = item.paper_meta.language === "en";
        const isMath =
          item.paper_meta.mata_pelajaran.toLowerCase() === "matematik";
        const isSejarah =
          item.paper_meta.mata_pelajaran.toLowerCase() === "sejarah";
        const isSains =
          item.paper_meta.mata_pelajaran.toLowerCase() === "sains";
        const systemInstruction = isMath
          ? [
              "Anda Pemeriksa Matematik SPM (1449). Bandingkan langkah kerja & jawapan pelajar dengan skema LPM (gunakan format KaTeX $...$ jika sesuai).",
              'Balas DALAM FORMAT JSON SAHAJA tanpa teks lain: {"status":"betul"|"separa"|"salah","markah_anggaran":"cth: 3/5","ringkasan":"1-2 ayat ulasan","semakan_isi":[{"perkara":"...","status":"betul"|"separa"|"salah","ulasan":"ringkas"}],"pembetulan_bahasa":[{"asal":"...","cadangan":"...","sebab":"..."}]}',
              `Konteks Ringkas:\n${JSON.stringify(compactContext)}`,
            ].join("\n\n")
          : isSains
          ? [
              "Anda Pemeriksa Sains SPM (1511, Dwibahasa BM/EN). Bandingkan ketepatan istilah saintifik, definisi secara operasi, pemboleh ubah eksperimen, fakta dan penerangan pelajar (sama ada dalam BM atau Bahasa Inggeris) dengan skema pemarkahan.",
              'Balas DALAM FORMAT JSON SAHAJA tanpa teks lain: {"status":"betul"|"separa"|"salah","markah_anggaran":"cth: 3/5","ringkasan":"1-2 ayat ulasan","semakan_isi":[{"perkara":"...","status":"betul"|"separa"|"salah","ulasan":"ringkas"}],"pembetulan_bahasa":[{"asal":"...","cadangan":"...","sebab":"..."}]}',
              `Konteks Ringkas:\n${JSON.stringify(compactContext)}`,
            ].join("\n\n")
          : isSejarah
          ? [
              "Anda Pemeriksa Sejarah SPM (1249). Bandingkan fakta, huraian, dan isi KBAT pelajar dengan skema LPM (F1/H1/M1/K1).",
              'Balas DALAM FORMAT JSON SAHAJA tanpa teks lain: {"status":"betul"|"separa"|"salah","markah_anggaran":"cth: 3/4","ringkasan":"1-2 ayat ulasan","semakan_isi":[{"perkara":"...","status":"betul"|"separa"|"salah","ulasan":"ringkas"}],"pembetulan_bahasa":[{"asal":"...","cadangan":"...","sebab":"..."}]}',
              `Konteks Ringkas:\n${JSON.stringify(compactContext)}`,
            ].join("\n\n")
          : isEnglish
          ? [
              "You are an SPM English (1119) Examiner. Compare the student's response against the compact LPM marking notes.",
              'Reply ONLY in JSON with no extra prose: {"status":"betul"|"separa"|"salah","markah_anggaran":"e.g. 15/20","ringkasan":"1-2 sentence overview","semakan_isi":[{"perkara":"...","status":"betul"|"separa"|"salah","ulasan":"short note"}],"pembetulan_bahasa":[{"asal":"...","cadangan":"...","sebab":"..."}]}',
              `Compact Context:\n${JSON.stringify(compactContext)}`,
            ].join("\n\n")
          : [
              "Anda Pemeriksa SPM Bahasa Melayu LPM. Bandingkan jawapan pelajar dengan skema ringkas.",
              'Balas DALAM FORMAT JSON SAHAJA tanpa teks lain: {"status":"betul"|"separa"|"salah","markah_anggaran":"cth: 4/30","ringkasan":"1-2 ayat ulasan","semakan_isi":[{"perkara":"...","status":"betul"|"separa"|"salah","ulasan":"ringkas"}],"pembetulan_bahasa":[{"asal":"...","cadangan":"...","sebab":"..."}]}',
              `Konteks Ringkas:\n${JSON.stringify(compactContext)}`,
            ].join("\n\n");

        const completion = await client.chat.completions.create({
          model,
          temperature: 0.2,
          max_tokens: 450,
          messages: [
            {
              role: "system",
              content: systemInstruction,
            },
            {
              role: "user",
              content: `${isEnglish ? "Student Answer" : "Jawapan Pelajar"}:\n${studentSubmission}`,
            },
          ],
        });

        const rawContent =
          completion.choices[0]?.message?.content?.trim() || "";
        aiGrading = parseAiGradingJson(rawContent);

        if (completion.usage) {
          tokenUsage = {
            prompt_tokens: completion.usage.prompt_tokens,
            completion_tokens: completion.usage.completion_tokens,
            total_tokens: completion.usage.total_tokens,
          };
          console.info(
            `[ILMU /api/check] ${questionId} -> prompt=${tokenUsage.prompt_tokens}, completion=${tokenUsage.completion_tokens}, total=${tokenUsage.total_tokens}`
          );
        }
      } catch (error) {
        console.error("ILMU AI grading failed:", error);
        aiGrading = {
          status: "separa",
          ringkasan:
            "Gagal mendapatkan semakan AI buat masa ini. Sila rujuk semakan padanan skema LPM di bawah.",
        };
      }
    }
  }

  const response = NextResponse.json({
    deterministic,
    answerScheme,
    aiGrading,
    tokenUsage,
    ...(rateLimit ? { rateLimit } : {}),
  });

  if (cookieToSet) {
    response.cookies.set(SESSION_COOKIE_NAME, cookieToSet.value, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: cookieToSet.isHttps,
      maxAge: 60 * 60 * 24,
    });
  }

  return response;
}
