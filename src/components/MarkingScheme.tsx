"use client";

import { Award } from "lucide-react";
import { MathText } from "./MathText";
import type { MarkingStep } from "@/lib/types";

interface MarkingSchemeProps {
  steps: MarkingStep[];
  totalMarks: number;
  language: string;
  compact?: boolean;
}

function getMarkBadgeClass(markType: string): string {
  const prefix = markType.trim().toUpperCase().charAt(0);
  switch (prefix) {
    case "K":
      return "border-blue-300 bg-blue-100 text-blue-900";
    case "N":
      return "border-emerald-300 bg-emerald-100 text-emerald-900";
    case "F":
      return "border-amber-300 bg-amber-100 text-amber-900";
    case "H":
      return "border-purple-300 bg-purple-100 text-purple-900";
    case "C":
      return "border-pink-300 bg-pink-100 text-pink-900";
    default:
      return "border-slate-300 bg-slate-100 text-slate-900";
  }
}

export function MarkingScheme({
  steps,
  totalMarks,
  language,
  compact = false,
}: MarkingSchemeProps) {
  const isEnglish = language === "en";

  return (
    <div
      className={`rounded-xl border-2 border-slate-200 bg-slate-50 ${
        compact ? "p-3.5" : "p-5"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-indigo-700" aria-hidden="true" />
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-900">
            {isEnglish ? "SPM Marking Scheme" : "Skema Pemarkahan SPM"}
          </h3>
        </div>
        <span className="rounded-full bg-slate-900 px-3 py-0.5 text-xs font-bold text-white">
          {isEnglish
            ? `Total: ${totalMarks} ${totalMarks === 1 ? "mark" : "marks"}`
            : `Jumlah: ${totalMarks} markah`}
        </span>
      </div>

      <ol className="mt-3 space-y-2.5">
        {steps.map((step) => (
          <li
            key={`${step.step}-${step.mark_type}-${step.description}`}
            className="flex flex-col gap-1.5 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <span
                className={`mt-0.5 inline-flex shrink-0 rounded-md border px-2 py-0.5 text-xs font-extrabold ${getMarkBadgeClass(
                  step.mark_type
                )}`}
              >
                {step.mark_type}
              </span>
              <div className="text-sm leading-relaxed text-slate-900">
                <MathText text={step.description} />
              </div>
            </div>

            {step.expression ? (
              <div className="shrink-0 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 sm:ml-4">
                <MathText text={step.expression} />
              </div>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
