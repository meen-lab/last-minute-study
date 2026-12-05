"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { MathText } from "./MathText";
import type { QuestionOption } from "@/lib/types";

interface McqOptionsProps {
  options: QuestionOption[];
  selectedOption: string | null;
  correctOption: string | null;
  isChecked: boolean;
  onSelect: (label: string) => void;
}

export function McqOptions({
  options,
  selectedOption,
  correctOption,
  isChecked,
  onSelect,
}: McqOptionsProps) {
  return (
    <div className="space-y-3" role="radiogroup" aria-label="Pilihan jawapan">
      {options.map((option) => {
        const isSelected = selectedOption === option.label;
        const isCorrect = isChecked && correctOption === option.label;
        const isWrongPick =
          isChecked && isSelected && correctOption !== option.label;

        let containerClass =
          "border-slate-300 bg-white hover:border-slate-500 hover:bg-slate-50 text-slate-900";
        let badgeClass = "bg-slate-100 text-slate-900 border-slate-300";

        if (isCorrect) {
          containerClass =
            "border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200";
          badgeClass = "bg-emerald-600 text-white border-emerald-600";
        } else if (isWrongPick) {
          containerClass =
            "border-rose-600 bg-rose-50 text-rose-950 ring-2 ring-rose-200";
          badgeClass = "bg-rose-600 text-white border-rose-600";
        } else if (isSelected) {
          containerClass =
            "border-indigo-600 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-200";
          badgeClass = "bg-indigo-600 text-white border-indigo-600";
        }

        return (
          <button
            key={option.label}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={isChecked}
            onClick={() => onSelect(option.label)}
            className={`flex w-full items-center justify-between gap-4 rounded-xl border-2 px-4 py-3.5 text-left transition-all focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-default ${containerClass}`}
          >
            <div className="flex items-center gap-3.5">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-sm font-bold ${badgeClass}`}
              >
                {option.label}
              </span>
              <span className="text-base font-medium leading-snug">
                <MathText text={option.text} />
              </span>
            </div>

            {isCorrect ? (
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-emerald-700"
                aria-label="Jawapan tepat"
              />
            ) : null}
            {isWrongPick ? (
              <XCircle
                className="h-5 w-5 shrink-0 text-rose-700"
                aria-label="Jawapan kurang tepat"
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
