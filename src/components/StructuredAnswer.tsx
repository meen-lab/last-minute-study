"use client";

import { MathText } from "./MathText";
import { MarkingScheme } from "./MarkingScheme";
import type { SubQuestion } from "@/lib/types";

interface StructuredAnswerProps {
  subQuestions: SubQuestion[];
  answers: Record<string, string>;
  isChecked: boolean;
  language: string;
  onChange: (label: string, value: string) => void;
}

export function StructuredAnswer({
  subQuestions,
  answers,
  isChecked,
  language,
  onChange,
}: StructuredAnswerProps) {
  const isEnglish = language === "en";

  return (
    <div className="space-y-5">
      {subQuestions.map((sub) => {
        const value = answers[sub.label] ?? "";
        return (
          <div
            key={sub.label}
            className="rounded-xl border-2 border-slate-200 bg-white p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 text-base font-medium text-slate-950">
                <span className="inline-flex shrink-0 rounded-md bg-slate-900 px-2 py-0.5 text-sm font-bold text-white">
                  {sub.label}
                </span>
                <div className="leading-relaxed">
                  <MathText text={sub.text} />
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                [{sub.marks} {isEnglish ? (sub.marks === 1 ? "mark" : "marks") : "markah"}]
              </span>
            </div>

            <div className="mt-3">
              <label
                htmlFor={`sub-${sub.label}`}
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                {isEnglish ? "Your Answer" : "Jawapan Anda"}
              </label>
              <textarea
                id={`sub-${sub.label}`}
                rows={3}
                value={value}
                onChange={(e) => onChange(sub.label, e.target.value)}
                placeholder={
                  isEnglish
                    ? "Write your working or explanation here..."
                    : "Tulis langkah pengiraan atau huraian jawapan anda di sini..."
                }
                className="w-full rounded-lg border-2 border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {isChecked && sub.marking_scheme && sub.marking_scheme.length > 0 ? (
              <div className="mt-4 border-t border-slate-200 pt-3">
                <MarkingScheme
                  steps={sub.marking_scheme}
                  totalMarks={sub.marks}
                  language={language}
                  compact
                />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
