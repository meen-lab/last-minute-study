"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Filter,
  ImageIcon,
  Lock,
  RotateCcw,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import { MathText } from "./MathText";
import { StimulusBlock } from "./StimulusBlock";
import { McqOptions } from "./McqOptions";
import { StructuredAnswer } from "./StructuredAnswer";
import { MarkingScheme } from "./MarkingScheme";
import { HintDrawer } from "./HintDrawer";
import type { Question, SubjectConfig } from "@/lib/types";

interface PracticeClientProps {
  subject: SubjectConfig;
  questions: Question[];
}

type YearFilter = "all" | 2024 | 2023 | 2022 | 2021 | 2020;
type PaperFilter = "all" | 1 | 2;
type StudyMode = "practice" | "exam";

const YEAR_OPTIONS: Array<{ value: YearFilter; label: string }> = [
  { value: "all", label: "Semua Tahun (2020 – 2024)" },
  { value: 2024, label: "SPM 2024" },
  { value: 2023, label: "SPM 2023" },
  { value: 2022, label: "SPM 2022" },
  { value: 2021, label: "SPM 2021" },
  { value: 2020, label: "SPM 2020" },
];

const PAPER_OPTIONS: Array<{ value: PaperFilter; label: string }> = [
  { value: "all", label: "Semua Kertas" },
  { value: 1, label: "Kertas 1 (Objektif)" },
  { value: 2, label: "Kertas 2 (Struktur)" },
];

function parseYearFilter(raw: string | null): YearFilter {
  if (raw === "2024") return 2024;
  if (raw === "2023") return 2023;
  if (raw === "2022") return 2022;
  if (raw === "2021") return 2021;
  if (raw === "2020") return 2020;
  return "all";
}

function parsePaperFilter(raw: string | null): PaperFilter {
  if (raw === "1") return 1;
  if (raw === "2") return 2;
  return "all";
}

export function PracticeClient({ subject, questions }: PracticeClientProps) {
  const searchParams = useSearchParams();
  const [yearFilter, setYearFilter] = useState<YearFilter>(() =>
    parseYearFilter(searchParams.get("year"))
  );
  const [paperFilter, setPaperFilter] = useState<PaperFilter>(() =>
    parsePaperFilter(searchParams.get("paper"))
  );
  const [studyMode, setStudyMode] = useState<StudyMode>("practice");

  const [currentIndex, setCurrentIndex] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [structuredAnswersById, setStructuredAnswersById] = useState<
    Record<string, Record<string, string>>
  >({});
  const [checkedPracticeIds, setCheckedPracticeIds] = useState<
    Record<string, boolean>
  >({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [isHintOpen, setIsHintOpen] = useState(false);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const yearOk = yearFilter === "all" || q.metadata.year === yearFilter;
      const paperOk = paperFilter === "all" || q.metadata.paper === paperFilter;
      return yearOk && paperOk;
    });
  }, [questions, yearFilter, paperFilter]);

  const safeIndex =
    filteredQuestions.length > 0
      ? Math.min(currentIndex, filteredQuestions.length - 1)
      : 0;
  const activeQuestion = filteredQuestions[safeIndex] ?? null;

  const isSubjectEnglish = subject.language === "en";
  const isEnglish = activeQuestion
    ? activeQuestion.metadata.language === "en"
    : isSubjectEnglish;

  function handleFilterChange(nextYear: YearFilter, nextPaper: PaperFilter) {
    setYearFilter(nextYear);
    setPaperFilter(nextPaper);
    setCurrentIndex(0);
    setExamSubmitted(false);
    setIsHintOpen(false);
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
  }

  function handleResetActiveQuestion() {
    if (!activeQuestion) {
      return;
    }
    const qid = activeQuestion.question_id;
    setMcqAnswers((prev) => {
      const copy = { ...prev };
      delete copy[qid];
      return copy;
    });
    setStructuredAnswersById((prev) => {
      const copy = { ...prev };
      delete copy[qid];
      return copy;
    });
    setCheckedPracticeIds((prev) => {
      const copy = { ...prev };
      delete copy[qid];
      return copy;
    });
  }

  function handleRetakeExam() {
    const filteredIds = new Set(filteredQuestions.map((q) => q.question_id));
    setMcqAnswers((prev) => {
      const copy = { ...prev };
      for (const id of filteredIds) {
        delete copy[id];
      }
      return copy;
    });
    setStructuredAnswersById((prev) => {
      const copy = { ...prev };
      for (const id of filteredIds) {
        delete copy[id];
      }
      return copy;
    });
    setExamSubmitted(false);
    setCurrentIndex(0);
  }

  function isQuestionAnswered(q: Question): boolean {
    if (q.content.question_type === "MCQ") {
      return Boolean(mcqAnswers[q.question_id]);
    }
    const subMap = structuredAnswersById[q.question_id];
    return Boolean(
      subMap && Object.values(subMap).some((text) => text.trim().length > 0)
    );
  }

  const answeredCount = filteredQuestions.filter(isQuestionAnswered).length;
  const mcqQuestions = filteredQuestions.filter(
    (q) => q.content.question_type === "MCQ"
  );
  const mcqScore = mcqQuestions.filter(
    (q) => mcqAnswers[q.question_id] === q.solution.correct_option
  ).length;

  const activeQid = activeQuestion?.question_id ?? "";
  const selectedOption = activeQid ? mcqAnswers[activeQid] ?? null : null;
  const structuredAnswers = activeQid
    ? structuredAnswersById[activeQid] ?? {}
    : {};

  const isChecked = activeQuestion
    ? studyMode === "practice"
      ? Boolean(checkedPracticeIds[activeQid])
      : examSubmitted
    : false;

  const isMcq = activeQuestion?.content.question_type === "MCQ";
  const isMcqCorrect =
    Boolean(activeQuestion) &&
    isMcq &&
    isChecked &&
    selectedOption === activeQuestion?.solution.correct_option;

  const canCheckPractice = activeQuestion
    ? isMcq
      ? selectedOption !== null
      : Object.values(structuredAnswers).some((val) => val.trim().length > 0) ||
        isChecked
    : false;

  function getAttemptSummary(): string {
    if (!activeQuestion) {
      return "";
    }
    if (isMcq) {
      return selectedOption
        ? `${isEnglish ? "Selected option" : "Pilihan"}: ${selectedOption}`
        : "";
    }
    return Object.entries(structuredAnswers)
      .filter(([, text]) => text.trim().length > 0)
      .map(([label, text]) => `${label} ${text.trim()}`)
      .join(" | ");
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
                  ? `Question ${safeIndex + 1} of ${filteredQuestions.length}`
                  : `Soalan ${safeIndex + 1} daripada ${filteredQuestions.length}`
                : isEnglish
                ? "0 matching questions"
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
              aria-label={isEnglish ? "Previous question" : "Soalan sebelumnya"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex flex-wrap items-center gap-1.5">
              {filteredQuestions.map((q, idx) => {
                const answered = isQuestionAnswered(q);
                return (
                  <button
                    key={q.question_id}
                    type="button"
                    onClick={() => switchQuestion(idx)}
                    className={`relative h-9 rounded-lg px-3 text-xs font-bold transition-colors ${
                      idx === safeIndex
                        ? "bg-slate-950 text-white"
                        : answered
                        ? "border-2 border-indigo-400 bg-indigo-50 text-indigo-950 hover:bg-indigo-100"
                        : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {isEnglish ? `Q${idx + 1}` : `S${idx + 1}`}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={safeIndex === filteredQuestions.length - 1}
              onClick={() => switchQuestion(safeIndex + 1)}
              aria-label={isEnglish ? "Next question" : "Soalan seterusnya"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </header>

      {/* Filter Bar & Mode Toggle */}
      <section
        aria-label="Penapis Soalan dan Mod Belajar"
        className="mt-5 space-y-3 rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-2.5">
            <label
              htmlFor="practice-year-filter"
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              Tahun:
            </label>
            <select
              id="practice-year-filter"
              value={String(yearFilter)}
              onChange={(e) =>
                handleFilterChange(parseYearFilter(e.target.value), paperFilter)
              }
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              {YEAR_OPTIONS.map((opt) => (
                <option key={String(opt.value)} value={String(opt.value)}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="practice-paper-filter"
              className="shrink-0 text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              Kertas:
            </label>
            <select
              id="practice-paper-filter"
              value={String(paperFilter)}
              onChange={(e) =>
                handleFilterChange(yearFilter, parsePaperFilter(e.target.value))
              }
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              {PAPER_OPTIONS.map((opt) => (
                <option key={String(opt.value)} value={String(opt.value)}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Mod Latihan atau Peperiksaan"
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
              Mod Latihan (Tutor AI Aktif)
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
              Mod Peperiksaan (Semak Selepas Hantar)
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
                ? "Exam Submitted — Review Your Answers & Marking Schemes"
                : "Peperiksaan Dihantar — Semak Jawapan & Skema Pemarkahan"}
            </p>
            <p className="mt-0.5 text-xs font-medium text-emerald-900">
              {mcqQuestions.length > 0
                ? isEnglish
                  ? `Objective (Paper 1) Score: ${mcqScore}/${mcqQuestions.length} · `
                  : `Skor Objektif (Kertas 1): ${mcqScore}/${mcqQuestions.length} · `
                : ""}
              {isEnglish
                ? `Completed ${answeredCount}/${filteredQuestions.length} questions`
                : `${answeredCount}/${filteredQuestions.length} soalan dijawab`}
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
      {!activeQuestion ? (
        <div className="mt-6 rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-bold text-slate-900">
            Tiada soalan ditemui untuk penapis ini.
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Sila tukar pilihan tahun atau kertas untuk melihat soalan yang ada.
          </p>
          <button
            type="button"
            onClick={() => handleFilterChange("all", "all")}
            className="mt-4 rounded-xl bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
          >
            Reset Penapis
          </button>
        </div>
      ) : (
        <main className="mt-6 rounded-2xl border-2 border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          {/* Official SPM Metadata Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-lg bg-slate-950 px-3 py-1 text-xs font-extrabold tracking-wide text-white">
              SPM {activeQuestion.metadata.year} • Kertas{" "}
              {activeQuestion.metadata.paper}
              {activeQuestion.metadata.section
                ? ` • ${activeQuestion.metadata.section}`
                : ""}{" "}
              • [{activeQuestion.solution.total_marks}{" "}
              {isEnglish
                ? activeQuestion.solution.total_marks === 1
                  ? "Mark"
                  : "Marks"
                : "Markah"}
              ]
            </span>
            <span className="rounded-md bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-900">
              {activeQuestion.content.question_type}
            </span>
            <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">
              {activeQuestion.metadata.topic}
            </span>
            <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600">
              {activeQuestion.metadata.difficulty}
            </span>
          </div>

          {/* Optional Stimulus (Passage or Table) above stem_text */}
          {activeQuestion.content.stimulus ? (
            <StimulusBlock stimulus={activeQuestion.content.stimulus} />
          ) : null}

          {/* Question Stem */}
          <div className="mt-5 text-base leading-relaxed text-slate-950 sm:text-lg">
            <MathText text={activeQuestion.content.stem_text} />
          </div>

          {/* Media Assets Note */}
          {activeQuestion.content.media_assets.length > 0 ? (
            <div className="mt-4 space-y-2">
              {activeQuestion.content.media_assets.map((asset, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-700"
                >
                  <ImageIcon
                    className="h-4 w-4 shrink-0 text-slate-500"
                    aria-hidden="true"
                  />
                  <span>
                    {asset.caption ||
                      asset.alt ||
                      (isEnglish ? "Reference diagram" : "Rajah rujukan")}
                  </span>
                </div>
              ))}
            </div>
          ) : null}

          {/* Interactive Answer Area */}
          <div className="mt-6">
            {isMcq ? (
              <McqOptions
                options={activeQuestion.content.options}
                selectedOption={selectedOption}
                correctOption={activeQuestion.solution.correct_option}
                isChecked={isChecked}
                onSelect={(label) =>
                  setMcqAnswers((prev) => ({ ...prev, [activeQid]: label }))
                }
              />
            ) : (
              <StructuredAnswer
                subQuestions={activeQuestion.content.sub_questions}
                answers={structuredAnswers}
                isChecked={isChecked}
                language={activeQuestion.metadata.language}
                onChange={(label, value) =>
                  setStructuredAnswersById((prev) => ({
                    ...prev,
                    [activeQid]: {
                      ...(prev[activeQid] ?? {}),
                      [label]: value,
                    },
                  }))
                }
              />
            )}
          </div>

          {/* Action Bar */}
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
            {studyMode === "practice" ? (
              <>
                <button
                  type="button"
                  disabled={isMcq && !canCheckPractice}
                  onClick={() =>
                    setCheckedPracticeIds((prev) => ({
                      ...prev,
                      [activeQid]: true,
                    }))
                  }
                  className="inline-flex items-center justify-center rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isEnglish ? "Check Answer" : "Semak Jawapan"}
                </button>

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

                {isChecked ? (
                  <button
                    type="button"
                    onClick={handleResetActiveQuestion}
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
                    onClick={() => setExamSubmitted(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-800"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {isEnglish
                      ? `Submit Exam (${answeredCount}/${filteredQuestions.length})`
                      : `Hantar Peperiksaan (${answeredCount}/${filteredQuestions.length})`}
                  </button>
                ) : null}

                {safeIndex < filteredQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => switchQuestion(safeIndex + 1)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100"
                  >
                    {isEnglish ? "Next Question" : "Soalan Seterusnya"}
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

          {/* Feedback & Marking Scheme */}
          {isChecked ? (
            <div className="mt-6 space-y-4">
              {isMcq ? (
                <div
                  className={`flex items-start gap-3 rounded-xl border-2 p-4 ${
                    isMcqCorrect
                      ? "border-emerald-500 bg-emerald-50 text-emerald-950"
                      : "border-rose-500 bg-rose-50 text-rose-950"
                  }`}
                >
                  {isMcqCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
                  )}
                  <div className="text-sm">
                    <p className="font-bold">
                      {isMcqCorrect
                        ? isEnglish
                          ? "Correct! Well done."
                          : "Tahniah! Jawapan anda tepat."
                        : isEnglish
                        ? `Not quite. The correct answer is ${activeQuestion.solution.correct_option}.`
                        : `Kurang tepat. Jawapan yang betul ialah ${activeQuestion.solution.correct_option}.`}
                    </p>
                    <p className="mt-0.5 text-xs opacity-90">
                      {isEnglish
                        ? "Review the SPM marking steps below."
                        : "Semak langkah pemarkahan SPM di bawah."}
                    </p>
                  </div>
                </div>
              ) : null}

              <MarkingScheme
                steps={activeQuestion.solution.marking_scheme}
                totalMarks={activeQuestion.solution.total_marks}
                language={activeQuestion.metadata.language}
              />
            </div>
          ) : null}
        </main>
      )}

      {activeQuestion && studyMode === "practice" ? (
        <HintDrawer
          key={activeQuestion.question_id}
          isOpen={isHintOpen}
          onClose={() => setIsHintOpen(false)}
          questionId={activeQuestion.question_id}
          language={activeQuestion.metadata.language}
          subQuestionLabels={activeQuestion.content.sub_questions.map(
            (s) => s.label
          )}
          initialAttempt={getAttemptSummary()}
        />
      ) : null}
    </div>
  );
}
