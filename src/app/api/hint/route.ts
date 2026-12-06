import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { findLpmAnswerForPracticeQuestion } from "@/lib/lpm-answers";
import { findLpmQuestionById, findQuestionById } from "@/lib/questions";
import {
  SESSION_COOKIE_NAME,
  consumeHintQuota,
  getSessionState,
  toRateLimitStatus,
} from "@/lib/rate-limiter";
import {
  sliceLpmQuestionForAI,
  sliceQuestionForAI,
  type AIQuestionContext,
  type LpmAIQuestionContext,
} from "@/lib/slicer";
import type { HintMessage, TokenUsage } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface HintRequestBody {
  questionId?: string;
  subQuestionLabel?: string;
  hintLevel?: 1 | 2 | 3;
  studentAttempt?: string;
  messages?: HintMessage[];
}

function isIlmuConfigured(): boolean {
  return Boolean(process.env.ILMU_API_KEY?.trim());
}

function buildMockHint(
  context: AIQuestionContext,
  hintLevel: 1 | 2 | 3,
  studentAttempt?: string,
  subQuestionLabel?: string,
  lastUserMessage?: string
): string {
  const isEnglish = context.metadata.language === "en";
  const { key_concept, common_mistake } = context.solution.ai_hint_context;

  const targetSub = subQuestionLabel
    ? context.content.sub_questions.find((s) => s.label === subQuestionLabel)
    : undefined;

  const steps = targetSub?.marking_scheme ?? context.solution.marking_scheme;
  const firstStep = steps[0];

  const attemptNote = studentAttempt?.trim()
    ? isEnglish
      ? `Looking at your attempt ("${studentAttempt.trim().slice(0, 120)}"), check how it aligns with the concept below. `
      : `Merujuk percubaan anda ("${studentAttempt.trim().slice(0, 120)}"), semak semula bagaimana langkah itu berkait dengan konsep di bawah. `
    : "";

  const followUpNote = lastUserMessage?.trim()
    ? isEnglish
      ? `Regarding your question ("${lastUserMessage.trim().slice(0, 100)}"): `
      : `Berkenaan soalan anda ("${lastUserMessage.trim().slice(0, 100)}"): `
    : "";

  if (hintLevel === 1) {
    return isEnglish
      ? `${followUpNote}${attemptNote}**Hint 1 (Key Concept):** Focus on **${key_concept}**. Re-read the key values or clues in ${subQuestionLabel || "the question stem"} before jumping to an answer.`
      : `${followUpNote}${attemptNote}**Petunjuk 1 (Konsep Utama):** Fokus pada **${key_concept}**. Kenal pasti maklumat atau kata kunci penting dalam ${subQuestionLabel || "soalan"} sebelum menulis jawapan.`;
  }

  if (hintLevel === 2) {
    return isEnglish
      ? `${followUpNote}${attemptNote}**Hint 2 (Watch Out):** A frequent pitfall here is: *${common_mistake}*. Double-check your setup against this trap.`
      : `${followUpNote}${attemptNote}**Petunjuk 2 (Kesilapan Lazim):** Kesilapan yang sering berlaku ialah: *${common_mistake}*. Semak semula kerja anda supaya tidak terperangkap dengan kesilapan ini.`;
  }

  const stepPrompt = firstStep
    ? firstStep.description
    : isEnglish
    ? "Start by writing down the first formula or core fact."
    : "Mulakan dengan menulis rumus atau fakta utama terlebih dahulu.";

  return isEnglish
    ? `${followUpNote}${attemptNote}**Hint 3 (First Step Guide):** Begin with this opening step: ${stepPrompt}. Complete the remaining calculation or explanation from here to reach your final answer.`
    : `${followUpNote}${attemptNote}**Petunjuk 3 (Panduan Langkah Awal):** Mulakan dengan langkah ini: ${stepPrompt}. Teruskan pengiraan atau huraian daripada langkah tersebut untuk mendapatkan jawapan akhir.`;
}

function buildLpmMockHint(
  context: LpmAIQuestionContext,
  hintLevel: 1 | 2 | 3,
  studentAttempt?: string,
  subQuestionLabel?: string,
  lastUserMessage?: string
): string {
  const { metadata, question, section_group, guidance } = context;

  if (metadata.language === "en") {
    const wordRule = metadata.had_perkataan
      ? metadata.had_perkataan.anggaran
        ? ` Aim for about **${metadata.had_perkataan.anggaran} words**.`
        : ` Keep your response between **${metadata.had_perkataan.minimum} and ${metadata.had_perkataan.maksimum} words**.`
      : "";
    const attemptWords = studentAttempt?.trim()
      ? studentAttempt.trim().split(/\s+/).filter(Boolean).length
      : 0;
    const attemptNote =
      attemptWords > 0
        ? `Your current draft has **${attemptWords} words**. `
        : "";
    const followUp = lastUserMessage?.trim()
      ? `Regarding your question ("${lastUserMessage.trim().slice(0, 90)}"): `
      : "";

    if (section_group || question.pilihan) {
      if (hintLevel === 1) {
        return `${followUp}**Hint 1 (Reading Focus):** Look at the exact wording in ${
          subQuestionLabel || metadata.bahagian
        }. Identify the key idea or paraphrased phrase rather than matching identical words blindly.`;
      }
      if (hintLevel === 2) {
        return `${followUp}**Hint 2 (Elimination Strategy):** Check the surrounding sentences before and after the clue in the text. Rule out options that contradict the tone, tense, or facts in the passage.`;
      }
      return `${followUp}**Hint 3 (Opening Step):** Pinpoint the exact paragraph or line mentioned in ${
        subQuestionLabel || "the question"
      } and test which option fits both grammatically and logically.`;
    }

    if (hintLevel === 1) {
      return `${followUp}${attemptNote}**Hint 1 (Task & Format):** This is a **${
        question.jenis_penulisan || "writing"
      }** task.${wordRule} Make sure you use the appropriate tone, greeting/headings, and address every bullet point.`;
    }
    if (hintLevel === 2) {
      const notesList = guidance.writing_notes?.join("; ") || question.tugasan || "";
      return `${followUp}${attemptNote}**Hint 2 (Required Content Points):** Check that your draft clearly covers all required points: **${notesList}**.${
        question.ayat_pembuka
          ? ` Remember to begin with: *"${question.ayat_pembuka}"*.`
          : ""
      }`;
    }
    return `${followUp}${attemptNote}**Hint 3 (Structure & Vocabulary):** Dedicate one short paragraph to each bullet point with a concrete example and linking words (*Firstly, Furthermore, In addition, In conclusion*) to boost Communicative Achievement and Organisation.`;
  }
  const wordRule = metadata.had_perkataan
    ? metadata.had_perkataan.minimum
      ? ` Pastikan panjang karangan antara **${metadata.had_perkataan.minimum} hingga ${metadata.had_perkataan.maksimum} patah perkataan**.`
      : ` Pastikan rumusan tidak melebihi **${metadata.had_perkataan.maksimum} patah perkataan**.`
    : "";

  const attemptWords = studentAttempt?.trim()
    ? studentAttempt.trim().split(/\s+/).filter(Boolean).length
    : 0;
  const attemptNote = attemptWords > 0
    ? `Draf semasa anda mempunyai **${attemptWords} patah perkataan**. `
    : "";

  const followUpNote = lastUserMessage?.trim()
    ? `Berkenaan soalan anda ("${lastUserMessage.trim().slice(0, 90)}"): `
    : "";

  // Matematik KSSM (1449)
  if (metadata.subject.toLowerCase() === "matematik") {
    const mathNote = studentAttempt?.trim()
      ? `Merujuk percubaan anda ("${studentAttempt.trim().slice(0, 100)}"), `
      : "";
    if (hintLevel === 1) {
      return `${followUpNote}${mathNote}**Petunjuk 1 (Konsep & Pembolehubah):** Kenal pasti maklumat berangka, unit (cth. $\\text{cm}, \\text{km j}^{-1}, \\text{RM}$), dan rumus SPM yang berkaitan sebelum membuat pengiraan.${question.rajah ? " Teliti nilai dan maklumat pada rajah/jadual dengan berhati-hati." : ""}`;
    }
    if (hintLevel === 2) {
      return `${followUpNote}${mathNote}**Petunjuk 2 (Elak Kesilapan Lazim):** Semak pertukaran unit (seperti minit kepada jam: $\\div 60$), tanda positif/negatif (kecerunan, faktor skala, atau ketaksamaan apabila membahagi dengan nombor negatif), serta syarat deduktibel/ko-insurans sebelum menyemak semula langkah anda.`;
    }
    const matchingStep = subQuestionLabel
      ? guidance.math_first_steps?.find((s) =>
          s.toLowerCase().startsWith(subQuestionLabel.toLowerCase())
        ) ?? guidance.math_first_steps?.[0]
      : guidance.math_first_steps?.[0];
    return `${followUpNote}${mathNote}**Petunjuk 3 (Langkah Permulaan):** ${
      matchingStep
        ? `Mulakan susunan pengiraan dengan: ${matchingStep}.`
        : "Tulis persamaan atau langkah gantian awal dahulu, kemudian permudahkan langkah demi langkah untuk mendapatkan jawapan akhir."
    }`;
  }

  // Sains KSSM (1511)
  if (metadata.subject.toLowerCase() === "sains") {
    const sciGuide = subQuestionLabel
      ? guidance.sejarah_guides?.find((g) => g.subnombor === subQuestionLabel)
      : guidance.sejarah_guides?.[0];
    if (hintLevel === 1) {
      const ruleText = sciGuide?.arahan_pemarkahan
        ? ` (${sciGuide.arahan_pemarkahan})`
        : "";
      return `${followUpNote}${attemptNote}**Petunjuk 1 (Konsep Sains & Pemboleh Ubah):** Kenal pasti konsep sains utama, pemboleh ubah (dimanipulasikan, bergerak balas, dimalarkan) bagi eksperimen, serta kata tugas soalan (*nyatakan, terangkan, wajarkan, bandingkan*).${question.rajah ? " Teliti label dan data pada rajah atau jadual dengan cermat." : ""}${ruleText}`;
    }
    if (hintLevel === 2) {
      const themes = sciGuide?.topic_titles?.length
        ? ` Fokus pecahan jawapan merangkumi: **${sciGuide.topic_titles.join(", ")}**.`
        : "";
      return `${followUpNote}${attemptNote}**Petunjuk 2 (Elak Kesilapan Lazim Sains):** Pastikan definisi secara operasi menyebut *apa yang diperhatikan dan apa yang dilakukan*, jawapan perbandingan menyatakan kedua-dua objek secara jelas, dan penerangan disertakan sebab saintifik (cth. zarah/ion bergerak bebas, tekanan, atom asing menghalang gelongsoran).${themes}`;
    }
    return `${followUpNote}${attemptNote}**Petunjuk 3 (Rangka Jawapan Awal):** Mulakan dengan kata kunci saintifik utama yang sepadan dengan pecahan markah (cth. 2 markah = 1 Fakta + 1 Penerangan / sebab saintifik), dan sertakan unit atau keadaan fizik yang tepat jika berkaitan.`;
  }

  // Sejarah KSSM (1249)
  if (metadata.subject.toLowerCase() === "sejarah") {
    const sejGuide = subQuestionLabel
      ? guidance.sejarah_guides?.find((g) => g.subnombor === subQuestionLabel)
      : guidance.sejarah_guides?.[0];
    if (hintLevel === 1) {
      const refText = sejGuide?.rujukan ? ` Rujuk tajuk berkaitan dalam **${sejGuide.rujukan}**.` : "";
      const ruleText = sejGuide?.arahan_pemarkahan ? ` (${sejGuide.arahan_pemarkahan})` : "";
      return `${followUpNote}**Petunjuk 1 (Fokus & Rujukan):** Kenal pasti kata tugas soalan (*nyatakan, jelaskan, mengapakah, ulaskan*) serta tempoh sejarah yang ditanya.${refText}${ruleText}`;
    }
    if (hintLevel === 2) {
      const themes = sejGuide?.topic_titles?.length
        ? ` Tema utama untuk dihuraikan termasuk: **${sejGuide.topic_titles.join(", ")}**.`
        : "";
      return `${followUpNote}**Petunjuk 2 (Teknik F-H-C):** Untuk markah penuh Kertas 2, nyatakan **Fakta** utama, diikuti **Huraian** sebab/kesan, dan **Contoh** (tokoh, tahun, akta, atau lokasi).${themes} Untuk soalan KBAT/petikan, elakkan menyalin bulat-bulat petikan.`;
    }
    return `${followUpNote}**Petunjuk 3 (Struktur Jawapan Awal):** Mulakan ayat pertama dengan mengulang kata kunci soalan, kemudian senaraikan isi berasingan mengikut jumlah markah (cth. 4 markah = sekurang-kurangnya 2 Fakta + 2 Huraian atau 4 isi ringkas).`;
  }

  // Kertas 1 (Karangan)
  if (guidance.arahan_cadangan) {
    if (hintLevel === 1) {
      return `${followUpNote}${attemptNote}**Petunjuk 1 (Kehendak Soalan):** ${guidance.arahan_cadangan}.${wordRule} Pastikan setiap perenggan isi mempunyai ayat judul, huraian sebab/kesan, contoh konkrit, dan ayat penegas.`;
    }
    if (hintLevel === 2) {
      if (guidance.isi_dalam_petikan && guidance.isi_dalam_petikan.length > 0) {
        return `${followUpNote}${attemptNote}**Petunjuk 2 (Isi Wajib Daripada Petikan):** Jangan tertinggal isi yang sudah dinyatakan dalam petikan iaitu: **${guidance.isi_dalam_petikan.join(", ")}**. Huraikan setiap satunya dalam perenggan berasingan.`;
      }
      return `${followUpNote}${attemptNote}**Petunjuk 2 (Bahan Rangsangan):** Teliti setiap elemen grafik atau maklumat dalam petikan (seperti angka diskaun, slogan kempen, atau usaha khusus yang disebut) dan kaitkan secara langsung dalam huraian anda.`;
    }
    const headings = guidance.isi_headings?.slice(0, 3) ?? [];
    return `${followUpNote}${attemptNote}**Petunjuk 3 (Rangka Isi Cadangan LPM):** Anda boleh menyusun isi utama berdasarkan fokus berikut: ${headings
      .map((h, i) => `(${i + 1}) **${h}**`)
      .join("; ")}. Kembangkan dengan contoh semasa serta peribahasa yang sesuai.`;
  }

  // Kertas 2 (Sistem Bahasa, Pemahaman, Rumusan)
  const subGuide = subQuestionLabel
    ? guidance.sub_question_guides?.find((s) => s.subnombor === subQuestionLabel)
    : guidance.sub_question_guides?.[0];

  if (hintLevel === 1) {
    const fokusLabel = guidance.fokus || metadata.tajuk || "Pemahaman";
    const reqText = subGuide?.isi_cukup
      ? ` Bagi ${subGuide.subnombor}, sasarkan **${subGuide.isi_cukup}**.`
      : "";
    return `${followUpNote}${attemptNote}**Petunjuk 1 (Fokus ${fokusLabel}):** Teliti arahan soalan dengan cermat.${reqText}${wordRule} ${subGuide?.catatan ? `Nota penting: *${subGuide.catatan}*.` : ""}`;
  }

  if (hintLevel === 2) {
    if (guidance.error_count_targets && guidance.error_count_targets.length > 0) {
      return `${followUpNote}${attemptNote}**Petunjuk 2 (Teknik Penyuntingan):** Semak kesalahan lazim seperti kata kerja tanpa imbuhan, kata majmuk yang sepatutnya dieja terpisah, kata penguat berganda, kata sendi masa/tempat ('di' vs 'pada'), dan ejaan kata pinjaman.`;
    }
    if (guidance.rumusan_fokus_titles && guidance.rumusan_fokus_titles.length > 0) {
      return `${followUpNote}${attemptNote}**Petunjuk 2 (Fokus Rumusan):** Pendahuluan dan isi anda mesti merangkumi semua fokus utama: **${guidance.rumusan_fokus_titles.join(" dan ")}** daripada Bahan 1, Bahan 2, dan Bahan 3.`;
    }
    return `${followUpNote}${attemptNote}**Petunjuk 2 (Strategi Menjawab):** Gariskan kata kunci dalam soalan, kemudian rujuk semula bahan yang dinyatakan (Bahan 1, Bahan 2, atau Bahan 3). Untuk soalan KBAT, kemukakan idea logik dengan ayat lengkap dan gramatis.`;
  }

  if (guidance.error_count_targets && guidance.error_count_targets.length > 0) {
    const samples = guidance.error_count_targets
      .map((b) => `${b.label}: contoh perkataan bermasalah ialah *"${b.error_words_to_spot[0]}"*`)
      .join("; ");
    return `${followUpNote}${attemptNote}**Petunjuk 3 (Langkah Awal):** Mulakan dengan mengesan perkataan yang melanggar hukum tatabahasa (${samples}). Tulis format *Salah → Betul* dengan jelas.`;
  }

  const firstInstruction =
    question.arahan || subGuide?.tajuk || "susunan ayat lengkap menggunakan ayat anda sendiri";
  return `${followUpNote}${attemptNote}**Petunjuk 3 (Panduan Langkah Awal):** Mulakan jawapan anda dengan fokus kepada **${firstInstruction}**. Pastikan setiap isi disokong dengan huraian ringkas tanpa menyalin bulat-bulat puisi atau dialog.`;
}

function buildSystemPrompt(
  context: AIQuestionContext,
  hintLevel: 1 | 2 | 3,
  subQuestionLabel?: string
): string {
  const langInstruction =
    context.metadata.language === "en"
      ? "Respond in clear, encouraging English suitable for an SPM Form 5 student."
      : "Jawab dalam Bahasa Melayu yang jelas, mesra dan sesuai untuk calon SPM Tingkatan 5.";

  const levelInstruction =
    hintLevel === 1
      ? "Give ONLY a gentle Level 1 conceptual nudge based on the key concept. Do NOT give formulas filled with numbers or the final answer."
      : hintLevel === 2
      ? "Give a Level 2 hint highlighting the common mistake and guiding how to inspect the student's work. Do NOT state the final answer."
      : "Give a Level 3 scaffolded hint showing the opening step/setup only, then ask the student to complete the final step themselves. NEVER reveal the final answer or correct MCQ option letter.";

  return [
    "You are an expert Malaysian SPM Tutor.",
    langInstruction,
    levelInstruction,
    subQuestionLabel
      ? `Focus specifically on sub-question ${subQuestionLabel}.`
      : "Focus on the main question.",
    "Use LaTeX wrapped in $...$ for math/science expressions when helpful.",
    `Question Context JSON:\n${JSON.stringify(context)}`,
  ].join("\n\n");
}

function buildLpmSystemPrompt(
  context: LpmAIQuestionContext,
  hintLevel: 1 | 2 | 3,
  subQuestionLabel?: string
): string {
  if (context.metadata.subject.toLowerCase() === "sejarah") {
    const levelInstruction =
      hintLevel === 1
        ? "Give Hint 1 only: explain the question's command word (Nyatakan/Jelaskan/Mengapakah/KBAT) and point the student to the relevant era or textbook chapter from `rujukan`. Do NOT list the answer facts."
        : hintLevel === 2
        ? "Give Hint 2: guide the student on the Fakta + Huraian + Contoh (F-H-C) technique or theme categories (`topic_titles`) and remind KBAT questions not to copy passages verbatim. Do NOT reveal final MCQ letter or full answer list."
        : "Give Hint 3: give an opening sentence frame and tell the student how many distinct points to include based on the marks, without listing the exact LPM scheme points verbatim.";

    return [
      "Anda ialah Tutor Pakar Sejarah SPM (1249). Jawab dalam Bahasa Melayu yang jelas, padat, dan membantu.",
      levelInstruction,
      subQuestionLabel
        ? `Fokus khusus pada pecahan soalan ${subQuestionLabel}.`
        : "Fokus pada soalan utama.",
      `Konteks Soalan & Panduan:\n${JSON.stringify(context)}`,
    ].join("\n\n");
  }

  if (context.metadata.subject.toLowerCase() === "sains") {
    const levelInstruction =
      hintLevel === 1
        ? "Give Hint 1 only: explain the core SPM Science (1511) concept, variables (MV/RV/CV), or command word requirement. Do NOT reveal the final answer or full marking points."
        : hintLevel === 2
        ? "Give Hint 2: warn about common SPM Science pitfalls (e.g. operational definition must state what is done & observed, comparison needs both objects, scientific reasoning with particles/ions/pressure/forces). Do NOT give away the full scheme answer."
        : "Give Hint 3: provide a concise opening sentence frame and how many distinct Fakta + Penerangan points are needed based on the marks, without copying the exact marking scheme verbatim.";

    return [
      "Anda ialah Tutor Pakar Sains SPM (1511, Dwibahasa BM/EN). Jawab dalam Bahasa Melayu atau Bahasa Inggeris mengikut bahasa pertanyaan pelajar secara padat dan membantu.",
      levelInstruction,
      subQuestionLabel
        ? `Fokus khusus pada pecahan soalan ${subQuestionLabel}.`
        : "Fokus pada soalan utama.",
      `Konteks Soalan & Panduan:\n${JSON.stringify(context)}`,
    ].join("\n\n");
  }

  if (context.metadata.subject.toLowerCase() === "matematik") {
    const levelInstruction =
      hintLevel === 1
        ? "Give Hint 1 only: explain the core SPM Mathematics concept, formula, or variables involved. Do NOT substitute numbers to finish the calculation or give the final answer."
        : hintLevel === 2
        ? "Give Hint 2: warn about the common mistake (e.g. unit conversion minutes->hours, inequality sign flip, sign errors, or graph reading) and ask the student to verify their setup. Do NOT reveal the final answer."
        : "Give Hint 3: show ONLY the first substitution/equation setup step using $...$ LaTeX notation, then ask the student to solve the rest. NEVER reveal the final number or MCQ option letter (A/B/C/D).";

    return [
      "You are an expert Malaysian SPM Mathematics (1449) Tutor. Respond clearly in Bahasa Melayu (or match the language the student writes in) and wrap math expressions in $...$ LaTeX.",
      levelInstruction,
      subQuestionLabel
        ? `Focus specifically on sub-question ${subQuestionLabel}.`
        : "Focus on the main question.",
      `Question Context & Hint Guidance:\n${JSON.stringify(context)}`,
    ].join("\n\n");
  }

  if (context.metadata.language === "en") {
    const levelInstruction =
      hintLevel === 1
        ? "Give Hint 1 only: explain the task requirement, format/tone, and word count target. Do NOT reveal the answer or write the essay."
        : hintLevel === 2
        ? "Give Hint 2: guide the student to the relevant part of the text/stimulus or required content notes and common pitfalls. Do NOT reveal the answer."
        : "Give Hint 3: give a brief structural outline or elimination step so the student can finish the answer themselves. NEVER reveal the final answer letter or full model essay.";

    return [
      "You are an expert Malaysian SPM English (1119) Tutor. Respond in clear, encouraging English.",
      levelInstruction,
      subQuestionLabel
        ? `Focus specifically on Question ${subQuestionLabel}.`
        : "Focus on the main question/section.",
      `Question Context:\n${JSON.stringify(context)}`,
    ].join("\n\n");
  }

  const levelInstruction =
    hintLevel === 1
      ? "Berikan Petunjuk 1 sahaja: jelaskan kehendak soalan, fokus utama, dan had perkataan (jika ada). JANGAN beri jawapan atau senarai isi penuh."
      : hintLevel === 2
      ? "Berikan Petunjuk 2: tunjukkan petunjuk daripada bahan rangsangan/petikan atau kesilapan tatabahasa lazim yang perlu disemak pelajar. JANGAN beri jawapan akhir."
      : "Berikan Petunjuk 3: beri rangka langkah awal atau tajuk isi ringkas sahaja supaya pelajar boleh menulis jawapan lengkap sendiri. JANGAN tulis karangan lengkap atau salin jawapan skema bulat-bulat.";

  return [
    "Anda ialah Tutor Pakar Bahasa Melayu SPM (Kertas 1 & Kertas 2 LPM). Jawab dalam Bahasa Melayu yang jelas, sopan, dan membantu.",
    levelInstruction,
    subQuestionLabel
      ? `Fokus khusus pada pecahan soalan ${subQuestionLabel}.`
      : "Fokus pada soalan utama.",
    `Konteks Soalan & Panduan LPM:\n${JSON.stringify(context)}`,
  ].join("\n\n");
}

export async function GET(request: NextRequest) {
  const connected = isIlmuConfigured();
  const session = getSessionState(request);
  return NextResponse.json({
    connected,
    mode: connected ? "live" : "fallback",
    rateLimit: toRateLimitStatus(session),
  });
}

export async function POST(request: NextRequest) {
  let body: HintRequestBody;
  try {
    body = (await request.json()) as HintRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const { questionId, subQuestionLabel, studentAttempt, messages = [] } = body;
  const hintLevel = body.hintLevel;

  if (
    !questionId ||
    typeof questionId !== "string" ||
    (hintLevel !== 1 && hintLevel !== 2 && hintLevel !== 3)
  ) {
    return NextResponse.json(
      { error: "Missing or invalid questionId or hintLevel (must be 1, 2, or 3)." },
      { status: 400 }
    );
  }

  const standardQuestion = findQuestionById(questionId);
  const lpmQuestion = standardQuestion ? null : findLpmQuestionById(questionId);

  if (!standardQuestion && !lpmQuestion) {
    return NextResponse.json(
      { error: `Question '${questionId}' not found.` },
      { status: 404 }
    );
  }

  const quota = consumeHintQuota(request);
  if (!quota.allowed) {
    return NextResponse.json(
      {
        error:
          "Had maksimum 20 petunjuk AI bagi setiap sesi telah dicapai. / Maximum 20 AI hints per session reached.",
        code: "RATE_LIMIT_EXCEEDED",
        rateLimit: quota.rateLimit,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(
            Math.max(1, Math.ceil((quota.rateLimit.resetAt - Date.now()) / 1000))
          ),
        },
      }
    );
  }

  const apiKey = process.env.ILMU_API_KEY?.trim();
  const baseURL = process.env.ILMU_API_BASE_URL?.trim();
  const model = process.env.ILMU_MODEL?.trim() || "gpt-4o-mini";

  const sanitizedMessages = Array.isArray(messages)
    ? messages
        .filter(
          (m): m is HintMessage =>
            (m.role === "user" || m.role === "assistant") &&
            typeof m.content === "string" &&
            m.content.trim().length > 0
        )
        .slice(-10)
    : [];

  const lastUserMessage = [...sanitizedMessages]
    .reverse()
    .find((m) => m.role === "user")?.content;

  let hintText: string;
  let isMock = false;
  let tokenUsage: TokenUsage | null = null;

  if (lpmQuestion) {
    const matchedAnswer = findLpmAnswerForPracticeQuestion(lpmQuestion);
    const slicedLpm = sliceLpmQuestionForAI(lpmQuestion, matchedAnswer);

    if (!apiKey) {
      isMock = true;
      hintText = buildLpmMockHint(
        slicedLpm,
        hintLevel,
        studentAttempt,
        subQuestionLabel,
        lastUserMessage
      );
    } else {
      try {
        const client = new OpenAI({
          apiKey,
          ...(baseURL ? { baseURL } : {}),
        });
        const attemptContext = studentAttempt?.trim()
          ? `Draf/percubaan pelajar:\n${studentAttempt.trim()}`
          : "Pelajar belum menulis draf jawapan.";

        const completion = await client.chat.completions.create({
          model,
          temperature: 0.4,
          max_tokens: 500,
          messages: [
            {
              role: "system",
              content: buildLpmSystemPrompt(
                slicedLpm,
                hintLevel,
                subQuestionLabel
              ),
            },
            { role: "user", content: attemptContext },
            ...sanitizedMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
            ...(sanitizedMessages.length === 0
              ? [{ role: "user" as const, content: `Berikan Petunjuk ${hintLevel}.` }]
              : []),
          ],
        });

        if (completion.usage) {
          tokenUsage = {
            prompt_tokens: completion.usage.prompt_tokens,
            completion_tokens: completion.usage.completion_tokens,
            total_tokens: completion.usage.total_tokens,
          };
          console.info(
            `[ILMU /api/hint LPM] ${questionId} -> prompt=${tokenUsage.prompt_tokens}, completion=${tokenUsage.completion_tokens}, total=${tokenUsage.total_tokens}`
          );
        }

        hintText =
          completion.choices[0]?.message?.content?.trim() ||
          buildLpmMockHint(
            slicedLpm,
            hintLevel,
            studentAttempt,
            subQuestionLabel,
            lastUserMessage
          );
      } catch (error) {
        console.error("ILMU API request failed:", error);
        return NextResponse.json(
          {
            error:
              "Gagal menghubungi pelayan ILMU AI. Sila cuba sebentar lagi. / Failed to reach ILMU AI service.",
            rateLimit: quota.rateLimit,
          },
          { status: 502 }
        );
      }
    }
  } else if (standardQuestion) {
    const slicedContext = sliceQuestionForAI(standardQuestion);

    if (!apiKey) {
      isMock = true;
      hintText = buildMockHint(
        slicedContext,
        hintLevel,
        studentAttempt,
        subQuestionLabel,
        lastUserMessage
      );
    } else {
      try {
        const client = new OpenAI({
          apiKey,
          ...(baseURL ? { baseURL } : {}),
        });

        const attemptContext = studentAttempt?.trim()
          ? `Student's current attempt: ${studentAttempt.trim()}`
          : "Student has not entered an attempt yet.";

        const completion = await client.chat.completions.create({
          model,
          temperature: 0.4,
          max_tokens: 450,
          messages: [
            {
              role: "system",
              content: buildSystemPrompt(
                slicedContext,
                hintLevel,
                subQuestionLabel
              ),
            },
            {
              role: "user",
              content: attemptContext,
            },
            ...sanitizedMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
            ...(sanitizedMessages.length === 0
              ? [
                  {
                    role: "user" as const,
                    content: `Please provide Hint ${hintLevel}.`,
                  },
                ]
              : []),
          ],
        });

        if (completion.usage) {
          tokenUsage = {
            prompt_tokens: completion.usage.prompt_tokens,
            completion_tokens: completion.usage.completion_tokens,
            total_tokens: completion.usage.total_tokens,
          };
          console.info(
            `[ILMU /api/hint] ${questionId} -> prompt=${tokenUsage.prompt_tokens}, completion=${tokenUsage.completion_tokens}, total=${tokenUsage.total_tokens}`
          );
        }

        hintText =
          completion.choices[0]?.message?.content?.trim() ||
          buildMockHint(
            slicedContext,
            hintLevel,
            studentAttempt,
            subQuestionLabel
          );
      } catch (error) {
        console.error("ILMU API request failed:", error);
        return NextResponse.json(
          {
            error:
              "Gagal menghubungi pelayan ILMU AI. Sila cuba sebentar lagi. / Failed to reach ILMU AI service.",
            rateLimit: quota.rateLimit,
          },
          { status: 502 }
        );
      }
    }
  } else {
    return NextResponse.json({ error: "Question not found." }, { status: 404 });
  }

  const response = NextResponse.json({
    hint: hintText,
    hintLevel,
    mock: isMock,
    tokenUsage,
    rateLimit: quota.rateLimit,
  });

  response.cookies.set(SESSION_COOKIE_NAME, quota.cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: quota.isHttps,
    maxAge: 60 * 60 * 24,
  });

  return response;
}
