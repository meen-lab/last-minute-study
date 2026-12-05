"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Filter,
  Info,
  Loader2,
  Lock,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";
import { HintDrawer } from "@/components/HintDrawer";
import type {
  LpmAiGradingResult,
  LpmBahanRangsanganGrafik,
  LpmBiStimulus,
  LpmDeterministicCheck,
  LpmMatchedAnswer,
  LpmPracticeQuestion,
} from "@/lib/lpm-types";
import type { RateLimitStatus, SubjectConfig, TokenUsage } from "@/lib/types";
import { LpmAnswerSchemeView } from "./LpmAnswerSchemeView";
import { LpmBiSectionView } from "./LpmBiSectionView";
import {
  LpmBahanCard,
  LpmBiStimulusCard,
  LpmGraphicStimulus,
  LpmNovelList,
  LpmPassageCard,
} from "./LpmMaterialView";

interface LpmPracticeClientProps {
  subject: SubjectConfig;
  questions: LpmPracticeQuestion[];
}

type StudyMode = "practice" | "exam";

interface CheckResultState {
  deterministic?: LpmDeterministicCheck;
  answerScheme: LpmMatchedAnswer | null;
  aiGrading?: LpmAiGradingResult | null;
  tokenUsage?: TokenUsage | null;
}

interface CheckApiResponse extends CheckResultState {
  error?: string;
  rateLimit?: RateLimitStatus;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
}

function isGraphicStimulus(
  stimulus: LpmBahanRangsanganGrafik | LpmBiStimulus
): stimulus is LpmBahanRangsanganGrafik {
  return stimulus.jenis === "grafik" && "elemen" in stimulus;
}

export function LpmPracticeClient({
  subject,
  questions,
}: LpmPracticeClientProps) {
  const searchParams = useSearchParams();
  const isEnglish = subject.language === "en";

  const availableYears = useMemo(
    () =>
      Array.from(new Set(questions.map((q) => q.paper_meta.tahun))).sort(
        (a, b) => b - a
      ),
    [questions]
  );

  const [yearFilter, setYearFilter] = useState<string>(() => {
    const raw = searchParams.get("year");
    return raw && availableYears.includes(Number(raw)) ? raw : "all";
  });
  const [paperFilter, setPaperFilter] = useState<string>(() => {
    const raw = searchParams.get("paper");
    return raw === "1" || raw === "2" ? raw : "all";
  });
  const [studyMode, setStudyMode] = useState<StudyMode>("practice");
  const [currentIndex, setCurrentIndex] = useState(0);

  const [singleAnswers, setSingleAnswers] = useState<Record<string, string>>(
    {}
  );
  const [subAnswersById, setSubAnswersById] = useState<
    Record<string, Record<string, string>>
  >({});
  const [selectedNovelsById, setSelectedNovelsById] = useState<
    Record<string, string>
  >({});
  const [checkResultsById, setCheckResultsById] = useState<
    Record<string, CheckResultState>
  >({});
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [isHintOpen, setIsHintOpen] = useState(false);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const yearOk =
        yearFilter === "all" || q.paper_meta.tahun === Number(yearFilter);
      const paperOk =
        paperFilter === "all" ||
        q.paper_meta.paper_number === Number(paperFilter);
      return yearOk && paperOk;
    });
  }, [questions, yearFilter, paperFilter]);

  const safeIndex =
    filteredQuestions.length > 0
      ? Math.min(currentIndex, filteredQuestions.length - 1)
      : 0;
  const activeItem = filteredQuestions[safeIndex] ?? null;

  function handleFilterChange(nextYear: string, nextPaper: string) {
    setYearFilter(nextYear);
    setPaperFilter(nextPaper);
    setCurrentIndex(0);
    setExamSubmitted(false);
    setIsHintOpen(false);
    setCheckError(null);
  }

  function handleModeSwitch(nextMode: StudyMode) {
    setStudyMode(nextMode);
    if (nextMode === "exam") {
      setIsHintOpen(false);
    }
  }

  function switchQuestion(nextIndex: number) {
    setCurrentIndex(nextIndex);
    setIsHintOpen(false);
    setCheckError(null);
  }

  function isQuestionAnswered(item: LpmPracticeQuestion): boolean {
    const qid = item.question_id;
    if (singleAnswers[qid]?.trim()) {
      return true;
    }
    const subMap = subAnswersById[qid];
    return Boolean(
      subMap && Object.values(subMap).some((val) => val.trim().length > 0)
    );
  }

  async function runCheck(
    item: LpmPracticeQuestion,
    requestAiFeedback: boolean
  ) {
    const qid = item.question_id;
    setCheckingId(qid);
    setCheckError(null);

    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: qid,
          answerText: singleAnswers[qid] ?? "",
          subAnswers: subAnswersById[qid] ?? {},
          selectedNovelCode: selectedNovelsById[qid],
          requestAiFeedback,
        }),
      });

      const data = (await res.json()) as CheckApiResponse;

      if (data.rateLimit) {
        window.dispatchEvent(
          new CustomEvent("spm-hint-status-updated", { detail: data.rateLimit })
        );
      }

      if (!res.ok) {
        setCheckError(
          data.error ||
            (isEnglish ? "Failed to check answer." : "Gagal menyemak jawapan.")
        );
        return;
      }

      setCheckResultsById((prev) => ({
        ...prev,
        [qid]: {
          deterministic: data.deterministic,
          answerScheme: data.answerScheme,
          aiGrading: data.aiGrading,
          tokenUsage: data.tokenUsage,
        },
      }));
    } catch {
      setCheckError(
        isEnglish
          ? "Network error while checking answer."
          : "Ralat rangkaian semasa menyemak jawapan."
      );
    } finally {
      setCheckingId(null);
    }
  }

  async function handleSubmitExam() {
    setExamSubmitted(true);
    if (activeItem && !checkResultsById[activeItem.question_id]) {
      await runCheck(activeItem, false);
    }
  }

  function handleResetActive() {
    if (!activeItem) {
      return;
    }
    const qid = activeItem.question_id;
    setSingleAnswers((prev) => {
      const copy = { ...prev };
      delete copy[qid];
      return copy;
    });
    setSubAnswersById((prev) => {
      const copy = { ...prev };
      delete copy[qid];
      return copy;
    });
    setCheckResultsById((prev) => {
      const copy = { ...prev };
      delete copy[qid];
      return copy;
    });
    setCheckError(null);
  }

  function handleRetakeExam() {
    const ids = new Set(filteredQuestions.map((q) => q.question_id));
    setSingleAnswers((prev) => {
      const copy = { ...prev };
      for (const id of ids) delete copy[id];
      return copy;
    });
    setSubAnswersById((prev) => {
      const copy = { ...prev };
      for (const id of ids) delete copy[id];
      return copy;
    });
    setCheckResultsById((prev) => {
      const copy = { ...prev };
      for (const id of ids) delete copy[id];
      return copy;
    });
    setExamSubmitted(false);
    setCurrentIndex(0);
    setCheckError(null);
  }

  const answeredCount = filteredQuestions.filter(isQuestionAnswered).length;
  const activeQid = activeItem?.question_id ?? "";
  const activeSingleText = activeQid ? singleAnswers[activeQid] ?? "" : "";
  const activeSubMap = activeQid ? subAnswersById[activeQid] ?? {} : {};
  const activeCheckResult = activeQid ? checkResultsById[activeQid] : undefined;
  const isChecked =
    studyMode === "practice"
      ? Boolean(activeCheckResult)
      : examSubmitted && Boolean(activeCheckResult);

  function getAttemptSummary(): string {
    if (!activeItem) {
      return "";
    }
    if (activeSingleText.trim()) {
      return activeSingleText.trim();
    }
    return Object.entries(activeSubMap)
      .filter(([, text]) => text.trim().length > 0)
      .map(([label, text]) => `${label}: ${text.trim()}`)
      .join(" | ");
  }

  function getSubQuestionLabels(): string[] {
    if (!activeItem) {
      return [];
    }
    if (activeItem.section_group) {
      const g = activeItem.section_group;
      if (g.kind === "cloze_mcq" || g.kind === "reading_mcq") {
        return g.soalan.map((s) => String(s.nombor));
      }
      if (g.kind === "gapped_text") {
        return g.nombor_soalan.map(String);
      }
      if (g.kind === "matching_and_summary") {
        return ["33", "34", "35", "36", "37", "38", "39", "40"];
      }
    }
    if (activeItem.question.pecahan_soalan) {
      return activeItem.question.pecahan_soalan.map((s) => s.subnombor);
    }
    if (
      activeItem.question.nombor === 3 &&
      activeItem.question.bahan &&
      activeItem.question.bahan.length > 0
    ) {
      return activeItem.question.bahan.map((b, i) => b.label || `Bahan ${i + 1}`);
    }
    return [];
  }

  const wordLimit = activeItem?.section_meta.had_perkataan;
  const currentWordCount = countWords(activeSingleText);
  const wordCountColor = !wordLimit
    ? "text-slate-600"
    : wordLimit.anggaran !== undefined
    ? currentWordCount < Math.round(wordLimit.anggaran * 0.75)
      ? "text-amber-700"
      : currentWordCount > Math.round(wordLimit.anggaran * 1.35)
      ? "text-rose-700"
      : "text-emerald-700"
    : wordLimit.minimum !== undefined && currentWordCount < wordLimit.minimum
    ? "text-amber-700"
    : wordLimit.maksimum !== undefined && currentWordCount > wordLimit.maksimum
    ? "text-rose-700"
    : "text-emerald-700";

  const isPenyuntinganQ3 =
    !isEnglish &&
    activeItem?.question.nombor === 3 &&
    Boolean(activeItem.question.bahan?.some((b) => b.jenis === "resume"));

  const isBiObjectivePart = Boolean(
    activeItem?.section_group ||
      (activeItem?.question.soalan && activeItem?.question.pilihan)
  );

  function getPagerLabel(q: LpmPracticeQuestion): string {
    if (q.section_group) {
      return q.section_meta.bahagian.replace("Part ", "Pt");
    }
    if (q.section_meta.bahagian.startsWith("Part ")) {
      return `Q${q.question.nombor}`;
    }
    return `${q.section_meta.bahagian}${q.question.nombor}`;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{isEnglish ? "Subjects" : "Subjek"}</span>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-950 sm:text-2xl">
                {subject.name}
              </h1>
              <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-bold text-white">
                {subject.code}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              {filteredQuestions.length > 0
                ? isEnglish
                  ? `Section ${safeIndex + 1} of ${filteredQuestions.length}`
                  : `Soalan ${safeIndex + 1} daripada ${filteredQuestions.length}`
                : isEnglish
                ? "0 matching items"
                : "0 soalan sepadan"}
            </p>
          </div>
        </div>

        {/* Question Pager */}
        {filteredQuestions.length > 0 ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => switchQuestion(safeIndex - 1)}
              aria-label={isEnglish ? "Previous" : "Soalan sebelumnya"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex flex-wrap items-center gap-1">
              {filteredQuestions.map((q, idx) => {
                const answered = isQuestionAnswered(q);
                return (
                  <button
                    key={q.question_id}
                    type="button"
                    onClick={() => switchQuestion(idx)}
                    className={`h-8 rounded-lg px-2.5 text-xs font-bold transition-colors ${
                      idx === safeIndex
                        ? "bg-slate-950 text-white"
                        : answered
                        ? "border-2 border-indigo-400 bg-indigo-50 text-indigo-950 hover:bg-indigo-100"
                        : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {getPagerLabel(q)}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={safeIndex === filteredQuestions.length - 1}
              onClick={() => switchQuestion(safeIndex + 1)}
              aria-label={isEnglish ? "Next" : "Soalan seterusnya"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </header>

      {/* Filter Bar & Mode Toggle */}
      <section
        aria-label={isEnglish ? "Filters and Mode" : "Penapis Soalan dan Mod Belajar"}
        className="mt-5 space-y-3 rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-2.5">
            <label
              htmlFor="lpm-year-filter"
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              {isEnglish ? "Year:" : "Tahun:"}
            </label>
            <select
              id="lpm-year-filter"
              value={yearFilter}
              onChange={(e) => handleFilterChange(e.target.value, paperFilter)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              <option value="all">
                {isEnglish ? "All Available Years" : "Semua Tahun Tersedia"}
              </option>
              {availableYears.map((yr) => (
                <option key={yr} value={String(yr)}>
                  SPM {yr}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="lpm-paper-filter"
              className="shrink-0 text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              {isEnglish ? "Paper:" : "Kertas:"}
            </label>
            <select
              id="lpm-paper-filter"
              value={paperFilter}
              onChange={(e) => handleFilterChange(yearFilter, e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              <option value="all">
                {isEnglish ? "All Papers" : "Semua Kertas"}
              </option>
              <option value="1">
                {isEnglish
                  ? "Paper 1 (Reading & Use of English)"
                  : "Kertas 1 (Karangan)"}
              </option>
              <option value="2">
                {isEnglish
                  ? "Paper 2 (Writing)"
                  : "Kertas 2 (Pemahaman & Bahasa)"}
              </option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label={isEnglish ? "Study Mode" : "Mod Latihan atau Peperiksaan"}
            className="grid grid-cols-1 gap-2 sm:inline-flex"
          >
            <button
              type="button"
              onClick={() => handleModeSwitch("practice")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                studyMode === "practice"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {isEnglish
                ? "Practice Mode (AI Tutor Active)"
                : "Mod Latihan (Tutor AI Aktif)"}
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch("exam")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                studyMode === "exam"
                  ? "bg-slate-950 text-white shadow-xs"
                  : "border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {isEnglish
                ? "Exam Mode (Check After Submit)"
                : "Mod Peperiksaan (Semak Selepas Hantar)"}
            </button>
          </div>

          {studyMode === "exam" && filteredQuestions.length > 0 ? (
            <span className="text-xs font-semibold text-slate-700">
              {answeredCount}/{filteredQuestions.length}{" "}
              {isEnglish ? "answered" : "dijawab"}
            </span>
          ) : null}
        </div>
      </section>

      {/* Exam Submitted Summary Banner */}
      {studyMode === "exam" && examSubmitted && filteredQuestions.length > 0 ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-4 text-emerald-950">
          <div>
            <p className="text-sm font-extrabold">
              {isEnglish
                ? "Exam Submitted — Review Official LPM Answer Schemes"
                : "Peperiksaan Dihantar — Rujuk Skema / Cadangan Jawapan LPM"}
            </p>
            <p className="mt-0.5 text-xs font-medium text-emerald-900">
              {answeredCount}/{filteredQuestions.length}{" "}
              {isEnglish
                ? "sections answered. Click Check Answer on any item to view its key."
                : "soalan telah dijawab. Klik Semak Jawapan pada mana-mana soalan untuk memaparkan skema."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRetakeExam}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-700 bg-white px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {isEnglish ? "Retake Exam" : "Ulang Peperiksaan"}
          </button>
        </div>
      ) : null}

      {/* Main Question Card */}
      {!activeItem ? (
        <div className="mt-6 rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-bold text-slate-900">
            {isEnglish
              ? "No questions found for this filter."
              : "Tiada soalan ditemui untuk penapis ini."}
          </p>
          <button
            type="button"
            onClick={() => handleFilterChange("all", "all")}
            className="mt-4 rounded-xl bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
          >
            {isEnglish ? "Reset Filters" : "Reset Penapis"}
          </button>
        </div>
      ) : (
        <main className="mt-6 rounded-2xl border-2 border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          {/* Official LPM Metadata Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-lg bg-slate-950 px-3 py-1 text-xs font-extrabold tracking-wide text-white">
              SPM {activeItem.paper_meta.tahun} • {activeItem.paper_meta.kertas}{" "}
              ({activeItem.paper_meta.kod_kertas}) •{" "}
              {activeItem.section_meta.bahagian.startsWith("Part")
                ? activeItem.section_meta.bahagian
                : `Bahagian ${activeItem.section_meta.bahagian}`}{" "}
              • [
              {activeItem.question.markah ?? activeItem.section_meta.markah}{" "}
              {isEnglish ? "Marks" : "Markah"}]
            </span>
            {activeItem.section_meta.tajuk ? (
              <span className="rounded-md bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-900">
                {activeItem.section_meta.tajuk}
              </span>
            ) : null}
            {activeItem.question.jenis_penulisan ? (
              <span className="rounded-md bg-indigo-100 px-2.5 py-1 text-xs font-bold uppercase text-indigo-900">
                {activeItem.question.jenis_penulisan}
              </span>
            ) : null}
            {activeItem.paper_meta.masa ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {activeItem.paper_meta.masa}
              </span>
            ) : null}
            {activeItem.section_meta.soalan_wajib_dijawab === 1 &&
            (activeItem.section_meta.bilangan_soalan ?? 0) > 1 ? (
              <span className="rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900">
                {isEnglish
                  ? `Choose 1 of ${activeItem.section_meta.bilangan_soalan} questions`
                  : `Pilih 1 daripada ${activeItem.section_meta.bilangan_soalan} soalan`}
              </span>
            ) : null}
          </div>

          {/* Collapsible Arahan Am */}
          {activeItem.paper_meta.arahan_am.length > 0 ? (
            <details className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700">
              <summary className="flex cursor-pointer items-center gap-1.5 font-bold text-slate-800">
                <Info
                  className="h-3.5 w-3.5 text-slate-500"
                  aria-hidden="true"
                />
                Arahan Am Kertas ({activeItem.paper_meta.kod_kertas})
              </summary>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {activeItem.paper_meta.arahan_am.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
              {activeItem.paper_meta.hak_cipta ? (
                <p className="mt-2 text-[11px] text-slate-500">
                  {activeItem.paper_meta.hak_cipta}
                </p>
              ) : null}
            </details>
          ) : null}

          {/* Section & Question Instructions */}
          <div className="mt-5 space-y-2">
            {activeItem.section_meta.arahan ? (
              <p className="text-xs font-bold uppercase tracking-wide text-indigo-900">
                {activeItem.section_meta.bahagian.startsWith("Part")
                  ? `${activeItem.section_meta.bahagian}: `
                  : `Bahagian ${activeItem.section_meta.bahagian}: `}
                {activeItem.section_meta.arahan}
              </p>
            ) : null}

            {!activeItem.section_group ? (
              <h2 className="text-lg font-extrabold text-slate-950">
                {isEnglish
                  ? `Question ${activeItem.question.nombor}`
                  : `Soalan ${activeItem.question.nombor}`}
              </h2>
            ) : null}

            {activeItem.question.teks_pengenalan ||
            activeItem.question.pengenalan ||
            activeItem.question.konteks ? (
              <p className="text-sm leading-relaxed text-slate-800 sm:text-base">
                {activeItem.question.teks_pengenalan ||
                  activeItem.question.pengenalan ||
                  activeItem.question.konteks}
              </p>
            ) : null}

            {activeItem.question.arahan ? (
              <p className="text-sm leading-relaxed text-slate-900 sm:text-base">
                {activeItem.question.arahan}
              </p>
            ) : null}
          </div>

          {/* Stimuli & Materials */}
          {activeItem.question.bahan_rangsangan ? (
            isGraphicStimulus(activeItem.question.bahan_rangsangan) ? (
              <LpmGraphicStimulus
                stimulus={activeItem.question.bahan_rangsangan}
              />
            ) : (
              <LpmBiStimulusCard
                stimulus={activeItem.question.bahan_rangsangan}
              />
            )
          ) : null}

          {activeItem.question.petikan ? (
            <LpmPassageCard
              title="Petikan"
              text={activeItem.question.petikan}
              source={activeItem.question.sumber}
              underlinedQuotes={activeItem.question.cakap_ajuk_bergaris}
            />
          ) : null}

          {activeItem.question.bahan ? (
            <div className="space-y-4">
              {activeItem.question.bahan.map((b, i) => (
                <LpmBahanCard key={i} bahan={b} />
              ))}
            </div>
          ) : null}

          {/* BI Paper 2 Notes / Required Opening / Email Format */}
          {activeItem.question.arahan_pembuka &&
          activeItem.question.ayat_pembuka ? (
            <div className="mt-4 rounded-xl border-2 border-indigo-200 bg-indigo-50/50 p-4 text-sm">
              <p className="text-xs font-bold uppercase text-indigo-900">
                {activeItem.question.arahan_pembuka}
              </p>
              <p className="mt-1.5 font-bold italic text-slate-950">
                {activeItem.question.ayat_pembuka}
              </p>
            </div>
          ) : null}

          {activeItem.question.nota_isi &&
          activeItem.question.nota_isi.length > 0 ? (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <p className="font-bold text-slate-900">
                {activeItem.question.arahan_isi || "You should include:"}
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-slate-800">
                {activeItem.question.nota_isi.map((n, idx) => (
                  <li key={idx}>{n}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {activeItem.question.format_jawapan ? (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
              {Object.entries(activeItem.question.format_jawapan).map(
                ([k, v]) => (
                  <p key={k}>
                    <strong>{k}:</strong> {v}
                  </p>
                )
              )}
            </div>
          ) : null}

          {/* Question Task */}
          {activeItem.question.tugasan ? (
            <div className="mt-5 rounded-xl border-2 border-slate-900 bg-slate-50 p-4">
              <p className="text-sm font-bold leading-relaxed text-slate-950 sm:text-base">
                {activeItem.question.tugasan}
              </p>
              {activeItem.question.arahan_panjang ||
              activeItem.section_meta.arahan_panjang ? (
                <p className="mt-1.5 text-xs font-semibold text-slate-600">
                  {activeItem.question.arahan_panjang ||
                    activeItem.section_meta.arahan_panjang}
                </p>
              ) : null}
            </div>
          ) : null}

          {/* Answer Input Area */}
          {isBiObjectivePart ? (
            <LpmBiSectionView
              group={activeItem.section_group}
              part1Question={
                activeItem.question.soalan && activeItem.question.pilihan
                  ? {
                      nombor: activeItem.question.nombor,
                      soalan: activeItem.question.soalan,
                      pilihan: activeItem.question.pilihan,
                    }
                  : undefined
              }
              singleAnswer={activeSingleText}
              subAnswers={activeSubMap}
              objectiveScore={
                isChecked
                  ? activeCheckResult?.deterministic?.objectiveScore
                  : undefined
              }
              onSelectSingle={(val) =>
                setSingleAnswers((prev) => ({ ...prev, [activeQid]: val }))
              }
              onChangeSub={(key, val) =>
                setSubAnswersById((prev) => ({
                  ...prev,
                  [activeQid]: {
                    ...(prev[activeQid] ?? {}),
                    [key]: val,
                  },
                }))
              }
            />
          ) : (
            <div className="mt-6">
              {activeItem.question.pecahan_soalan ? (
                <div className="space-y-5">
                  {activeItem.question.pecahan_soalan.map((sub) => {
                    const subVal = activeSubMap[sub.subnombor] ?? "";
                    return (
                      <div
                        key={sub.subnombor}
                        className="rounded-xl border-2 border-slate-200 bg-white p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-2">
                            <div className="flex items-start gap-2.5 text-sm font-semibold text-slate-950 sm:text-base">
                              <span className="inline-flex shrink-0 rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                                {sub.subnombor}
                              </span>
                              <div>
                                {sub.arahan ? (
                                  <p className="mb-1 text-xs font-bold text-slate-600">
                                    {sub.arahan}
                                  </p>
                                ) : null}
                                <p>{sub.soalan}</p>
                              </div>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                            [{sub.markah} Markah]
                          </span>
                        </div>

                        {sub.petikan ? (
                          <LpmPassageCard
                            title="Petikan Novel"
                            text={sub.petikan}
                            source={sub.sumber}
                          />
                        ) : null}

                        {sub.senarai_novel ? (
                          <>
                            <LpmNovelList novels={sub.senarai_novel} />
                            <div className="mt-3">
                              <label
                                htmlFor={`novel-select-${activeQid}`}
                                className="mb-1 block text-xs font-bold uppercase text-slate-600"
                              >
                                Pilih Novel Utama Anda untuk Semakan Skema:
                              </label>
                              <select
                                id={`novel-select-${activeQid}`}
                                value={selectedNovelsById[activeQid] ?? "a"}
                                onChange={(e) =>
                                  setSelectedNovelsById((prev) => ({
                                    ...prev,
                                    [activeQid]: e.target.value,
                                  }))
                                }
                                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-900"
                              >
                                {sub.senarai_novel.map((n) => (
                                  <option key={n.kod} value={n.kod}>
                                    ({n.kod}) {n.judul}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </>
                        ) : null}

                        <div className="mt-3">
                          <label
                            htmlFor={`sub-${activeQid}-${sub.subnombor}`}
                            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
                          >
                            Jawapan Anda
                          </label>
                          <textarea
                            id={`sub-${activeQid}-${sub.subnombor}`}
                            rows={3}
                            value={subVal}
                            onChange={(e) =>
                              setSubAnswersById((prev) => ({
                                ...prev,
                                [activeQid]: {
                                  ...(prev[activeQid] ?? {}),
                                  [sub.subnombor]: e.target.value,
                                },
                              }))
                            }
                            placeholder="Tulis jawapan anda menggunakan ayat yang lengkap..."
                            className="w-full rounded-lg border-2 border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : isPenyuntinganQ3 && activeItem.question.bahan ? (
                <div className="space-y-4">
                  {activeItem.question.bahan.map((b, idx) => {
                    const label = b.label || `Bahan ${idx + 1}`;
                    const val = activeSubMap[label] ?? "";
                    return (
                      <div
                        key={label}
                        className="rounded-xl border-2 border-slate-200 bg-white p-4"
                      >
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor={`penyuntingan-${activeQid}-${label}`}
                            className="text-xs font-extrabold uppercase tracking-wide text-slate-800"
                          >
                            Jawapan {label} (Salah → Betul)
                          </label>
                          {b.markah ? (
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                              [{b.markah} Markah]
                            </span>
                          ) : null}
                        </div>
                        <textarea
                          id={`penyuntingan-${activeQid}-${label}`}
                          rows={4}
                          value={val}
                          onChange={(e) =>
                            setSubAnswersById((prev) => ({
                              ...prev,
                              [activeQid]: {
                                ...(prev[activeQid] ?? {}),
                                [label]: e.target.value,
                              },
                            }))
                          }
                          placeholder="Contoh:&#10;1. bantu → membantu&#10;2. June → Jun"
                          className="mt-2 w-full rounded-lg border-2 border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                        />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div>
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor={`single-ans-${activeQid}`}
                      className="text-xs font-bold uppercase tracking-wide text-slate-600"
                    >
                      {isEnglish
                        ? "Your Response"
                        : wordLimit
                        ? "Ruangan Penulisan Jawapan"
                        : "Jawapan Anda"}
                    </label>
                    {wordLimit ? (
                      <span
                        className={`text-xs font-extrabold ${wordCountColor}`}
                      >
                        {currentWordCount}{" "}
                        {isEnglish ? "words" : "patah perkataan"} (
                        {isEnglish ? "Target" : "Sasaran"}:{" "}
                        {wordLimit.anggaran !== undefined
                          ? `~${wordLimit.anggaran}`
                          : wordLimit.minimum !== undefined
                          ? `${wordLimit.minimum}–${wordLimit.maksimum}`
                          : `≤ ${wordLimit.maksimum}`}
                        )
                      </span>
                    ) : null}
                  </div>
                  <textarea
                    id={`single-ans-${activeQid}`}
                    rows={wordLimit ? 10 : 5}
                    value={activeSingleText}
                    onChange={(e) =>
                      setSingleAnswers((prev) => ({
                        ...prev,
                        [activeQid]: e.target.value,
                      }))
                    }
                    placeholder={
                      isEnglish
                        ? "Write your answer here..."
                        : wordLimit
                        ? "Tulis karangan atau rumusan anda di sini..."
                        : "Tulis jawapan lengkap anda di sini..."
                    }
                    className="w-full rounded-xl border-2 border-slate-300 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-950 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              )}
            </div>
          )}

          {checkError ? (
            <div className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-900">
              {checkError}
            </div>
          ) : null}

          {/* Action Bar */}
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
            {studyMode === "practice" ? (
              <>
                <button
                  type="button"
                  disabled={checkingId === activeQid}
                  onClick={() => void runCheck(activeItem, false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-slate-800 disabled:opacity-50"
                >
                  {checkingId === activeQid ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  {isEnglish ? "Check Answer" : "Semak Jawapan"}
                </button>

                {!isBiObjectivePart ? (
                  <button
                    type="button"
                    disabled={checkingId === activeQid}
                    onClick={() => void runCheck(activeItem, true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-emerald-600 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-900 transition-colors hover:bg-emerald-100 disabled:opacity-50"
                  >
                    <Sparkles
                      className="h-4 w-4 text-emerald-700"
                      aria-hidden="true"
                    />
                    {isEnglish ? "Check with AI" : "Semak dengan AI"}
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => setIsHintOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-indigo-600 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-900 transition-colors hover:bg-indigo-100"
                >
                  <Sparkles
                    className="h-4 w-4 text-indigo-700"
                    aria-hidden="true"
                  />
                  {isEnglish ? "Ask AI Hint" : "Minta Petunjuk AI"}
                </button>

                {isChecked ||
                activeSingleText ||
                Object.keys(activeSubMap).length > 0 ? (
                  <button
                    type="button"
                    onClick={handleResetActive}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    {isEnglish ? "Try Again" : "Cuba Semula"}
                  </button>
                ) : null}
              </>
            ) : (
              <>
                {!examSubmitted ? (
                  <button
                    type="button"
                    onClick={() => void handleSubmitExam()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-800"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {isEnglish
                      ? `Submit Exam (${answeredCount}/${filteredQuestions.length})`
                      : `Hantar Peperiksaan (${answeredCount}/${filteredQuestions.length})`}
                  </button>
                ) : !isChecked ? (
                  <button
                    type="button"
                    disabled={checkingId === activeQid}
                    onClick={() => void runCheck(activeItem, false)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {checkingId === activeQid ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : null}
                    {isEnglish ? "Check Answer" : "Semak Jawapan"}
                  </button>
                ) : null}

                {safeIndex < filteredQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => switchQuestion(safeIndex + 1)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100"
                  >
                    {isEnglish ? "Next" : "Soalan Seterusnya"}
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}

                <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  {isEnglish
                    ? "AI Tutor disabled in Exam Mode"
                    : "Tutor AI dimatikan dalam Mod Peperiksaan"}
                </span>
              </>
            )}
          </div>

          {/* Returned Answer Scheme */}
          {isChecked && activeCheckResult ? (
            <LpmAnswerSchemeView
              deterministic={activeCheckResult.deterministic}
              answerScheme={activeCheckResult.answerScheme}
              aiGrading={activeCheckResult.aiGrading}
              tokenUsage={activeCheckResult.tokenUsage}
              initialNovelCode={selectedNovelsById[activeQid] ?? "a"}
              language={activeItem.paper_meta.language}
            />
          ) : null}
        </main>
      )}

      {activeItem && studyMode === "practice" ? (
        <HintDrawer
          key={activeItem.question_id}
          isOpen={isHintOpen}
          onClose={() => setIsHintOpen(false)}
          questionId={activeItem.question_id}
          language={activeItem.paper_meta.language}
          subQuestionLabels={getSubQuestionLabels()}
          initialAttempt={getAttemptSummary()}
        />
      ) : null}
    </div>
  );
}
