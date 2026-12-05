"use client";

import { useEffect, useState } from "react";
import { Cpu, Loader2, Send, Sparkles, X } from "lucide-react";
import { MathText } from "./MathText";
import type { HintMessage, RateLimitStatus, TokenUsage } from "@/lib/types";

interface HintDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  questionId: string;
  language: string;
  subQuestionLabels?: string[];
  initialAttempt: string;
}

interface HintApiResponse {
  hint?: string;
  hintLevel?: 1 | 2 | 3;
  mock?: boolean;
  tokenUsage?: TokenUsage | null;
  rateLimit?: RateLimitStatus;
  error?: string;
}

const HINT_STEPS: Array<{
  level: 1 | 2 | 3;
  msLabel: string;
  enLabel: string;
}> = [
  { level: 1, msLabel: "1. Konsep", enLabel: "1. Concept" },
  { level: 2, msLabel: "2. Elak Silap", enLabel: "2. Pitfall" },
  { level: 3, msLabel: "3. Langkah Awal", enLabel: "3. First Step" },
];

export function HintDrawer({
  isOpen,
  onClose,
  questionId,
  language,
  subQuestionLabels = [],
  initialAttempt,
}: HintDrawerProps) {
  const isEnglish = language === "en";

  const [hintLevel, setHintLevel] = useState<1 | 2 | 3>(1);
  const [selectedSubLabel, setSelectedSubLabel] = useState<string>(
    subQuestionLabels[0] ?? ""
  );
  const [studentAttempt, setStudentAttempt] = useState<string>(initialAttempt);
  const [messages, setMessages] = useState<HintMessage[]>([]);
  const [inputText, setInputText] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [rateLimit, setRateLimit] = useState<RateLimitStatus | null>(null);
  const [tokenUsage, setTokenUsage] = useState<TokenUsage | null>(null);
  const [isMockMode, setIsMockMode] = useState<boolean | null>(null);

  useEffect(() => {
    if (isOpen && initialAttempt.trim()) {
      setStudentAttempt((prev) => (prev.trim() ? prev : initialAttempt));
    }
  }, [isOpen, initialAttempt]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  async function requestHint(
    targetLevel: 1 | 2 | 3,
    userFollowUp?: string
  ) {
    if (loading) {
      return;
    }
    setError(null);
    setLoading(true);

    const nextMessages: HintMessage[] = userFollowUp?.trim()
      ? [...messages, { role: "user", content: userFollowUp.trim() }]
      : [...messages];

    if (userFollowUp?.trim()) {
      setMessages(nextMessages);
      setInputText("");
    }

    try {
      const res = await fetch("/api/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId,
          subQuestionLabel: selectedSubLabel || undefined,
          hintLevel: targetLevel,
          studentAttempt: studentAttempt.trim() || undefined,
          messages: nextMessages,
        }),
      });

      const data = (await res.json()) as HintApiResponse;

      if (data.rateLimit) {
        setRateLimit(data.rateLimit);
        window.dispatchEvent(
          new CustomEvent("spm-hint-status-updated", { detail: data.rateLimit })
        );
      }

      if (!res.ok || !data.hint) {
        setError(
          data.error ||
            (isEnglish
              ? "Unable to fetch hint right now."
              : "Tidak dapat mendapatkan petunjuk buat masa ini.")
        );
        return;
      }

      setIsMockMode(Boolean(data.mock));
      setTokenUsage(data.tokenUsage ?? null);
      setHintLevel(targetLevel);
      setMessages([
        ...nextMessages,
        { role: "assistant", content: data.hint },
      ]);
    } catch {
      setError(
        isEnglish
          ? "Network error while contacting AI Tutor."
          : "Ralat rangkaian semasa menghubungi Tutor AI."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleNextHint() {
    const nextLevel: 1 | 2 | 3 =
      messages.length === 0
        ? hintLevel
        : hintLevel === 1
        ? 2
        : hintLevel === 2
        ? 3
        : 3;
    const promptText = isEnglish
      ? `Give me Hint ${nextLevel}.`
      : `Berikan saya Petunjuk ${nextLevel}.`;
    void requestHint(nextLevel, promptText);
  }

  function handleSubmitChat(e: React.FormEvent) {
    e.preventDefault();
    if (!inputText.trim() || loading) {
      return;
    }
    void requestHint(hintLevel, inputText);
  }

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isEnglish ? "Ask AI Hint" : "Minta Petunjuk AI"}
    >
      <aside
        className="mt-auto flex h-[88vh] w-full flex-col rounded-t-2xl bg-white shadow-2xl sm:mt-0 sm:h-full sm:max-w-md sm:rounded-l-2xl sm:rounded-tr-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-950">
                {isEnglish ? "Ask AI Hint" : "Minta Petunjuk AI"}
              </h2>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span>
                {isMockMode === true
                  ? isEnglish
                    ? "Fallback Mock Tutor"
                    : "Mod Simulasi (Mock)"
                  : isMockMode === false
                  ? "ILMU AI Tutor"
                  : isEnglish
                  ? "Progressive Socratic Tutor"
                  : "Tutor Sokratik Berperingkat"}
              </span>
              {rateLimit ? (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                  {rateLimit.remaining}/{rateLimit.limit}{" "}
                  {isEnglish ? "left" : "baki"}
                </span>
              ) : null}
              {tokenUsage ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-800">
                  <Cpu className="h-3 w-3" aria-hidden="true" />
                  {tokenUsage.prompt_tokens}+{tokenUsage.completion_tokens}=
                  {tokenUsage.total_tokens} tok
                </span>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEnglish ? "Close drawer" : "Tutup panel"}
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
          <div className="grid grid-cols-3 gap-2">
            {HINT_STEPS.map((step) => {
              const isActive = hintLevel === step.level;
              const isCompleted = hintLevel > step.level;
              return (
                <button
                  key={step.level}
                  type="button"
                  onClick={() => setHintLevel(step.level)}
                  className={`rounded-lg border px-2 py-1.5 text-center text-xs font-bold transition-colors ${
                    isActive
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : isCompleted
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {isEnglish ? step.enLabel : step.msLabel}
                </button>
              );
            })}
          </div>

          {subQuestionLabels.length > 0 ? (
            <div className="mt-2.5 flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600">
                {isEnglish ? "Sub-question:" : "Bahagian:"}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {subQuestionLabels.map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setSelectedSubLabel(label)}
                    className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                      selectedSubLabel === label
                        ? "bg-slate-900 text-white"
                        : "border border-slate-300 bg-white text-slate-700"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="border-b border-slate-200 px-5 py-3">
          <label
            htmlFor="hint-student-attempt"
            className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700"
          >
            {isEnglish ? "Your Current Attempt" : "Percubaan Anda"}
          </label>
          <textarea
            id="hint-student-attempt"
            rows={2}
            value={studentAttempt}
            onChange={(e) => setStudentAttempt(e.target.value)}
            placeholder={
              isEnglish
                ? "Type your current working or selected option..."
                : "Masukkan langkah kerja atau draf jawapan anda..."
            }
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-950 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {messages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-sm text-slate-600">
              <p className="font-semibold text-slate-800">
                {isEnglish
                  ? "Stuck on this question?"
                  : "Perlukan bantuan untuk soalan ini?"}
              </p>
              <p className="mt-1 text-xs leading-relaxed">
                {isEnglish
                  ? "Click the button below to get progressive hints without spoiling the final answer."
                  : "Klik butang di bawah untuk mendapatkan petunjuk berperingkat tanpa membocorkan jawapan akhir."}
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "border border-slate-200 bg-slate-100 text-slate-900"
                  }`}
                >
                  <MathText text={msg.content} />
                </div>
              </div>
            ))
          )}

          {loading ? (
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
              <span>
                {isEnglish ? "Generating hint..." : "Menjana petunjuk..."}
              </span>
            </div>
          ) : null}

          {error ? (
            <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-900">
              {error}
            </div>
          ) : null}
        </div>

        <div className="border-t border-slate-200 bg-white px-5 py-3.5">
          <button
            type="button"
            disabled={loading}
            onClick={handleNextHint}
            className="mb-2.5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {messages.length === 0
              ? isEnglish
                ? `Get Hint ${hintLevel}`
                : `Dapatkan Petunjuk ${hintLevel}`
              : hintLevel < 3
              ? isEnglish
                ? `Next Hint (Hint ${hintLevel + 1})`
                : `Petunjuk Seterusnya (Hint ${hintLevel + 1})`
              : isEnglish
              ? "Ask Again (Hint 3)"
              : "Ulang Petunjuk 3"}
          </button>

          <form onSubmit={handleSubmitChat} className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isEnglish
                  ? "Ask a follow-up question..."
                  : "Tanya soalan susulan..."
              }
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-950 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              aria-label={isEnglish ? "Send message" : "Hantar mesej"}
              className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-3.5 py-2 text-white hover:bg-slate-800 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
