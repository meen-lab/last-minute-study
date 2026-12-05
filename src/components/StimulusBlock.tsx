"use client";

import { BookOpenText, Table2 } from "lucide-react";
import { MathText } from "./MathText";
import type { QuestionStimulus } from "@/lib/types";

interface StimulusBlockProps {
  stimulus: QuestionStimulus;
}

export function StimulusBlock({ stimulus }: StimulusBlockProps) {
  if (stimulus.type === "passage") {
    return (
      <section
        aria-label={stimulus.title || "Petikan Stimulus"}
        className="mt-5 rounded-xl border-2 border-amber-200 bg-amber-50/60 p-4 sm:p-5"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-900">
          <BookOpenText className="h-4 w-4 text-amber-700" aria-hidden="true" />
          <span>{stimulus.title || "Bahan Rangsangan / Petikan"}</span>
        </div>

        <blockquote className="mt-2.5 border-l-4 border-amber-400 pl-4 text-sm leading-relaxed text-slate-900 sm:text-base">
          <MathText text={stimulus.text} />
        </blockquote>

        {stimulus.source ? (
          <p className="mt-2.5 text-right text-xs font-medium italic text-slate-600">
            — {stimulus.source}
          </p>
        ) : null}
      </section>
    );
  }

  return (
    <section
      aria-label={stimulus.title || "Jadual Data"}
      className="mt-5 rounded-xl border-2 border-sky-200 bg-sky-50/50 p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-sky-900">
        <Table2 className="h-4 w-4 text-sky-700" aria-hidden="true" />
        <span>{stimulus.title || "Jadual Data"}</span>
      </div>

      {stimulus.headers && stimulus.rows ? (
        <div className="mt-3 overflow-x-auto rounded-lg border border-slate-300 bg-white">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead className="bg-slate-900 text-white">
              <tr>
                {stimulus.headers.map((header, idx) => (
                  <th
                    key={idx}
                    scope="col"
                    className="border-b border-slate-700 px-3.5 py-2.5 font-bold"
                  >
                    <MathText text={header} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {stimulus.rows.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  className={rowIdx % 2 === 1 ? "bg-slate-50" : "bg-white"}
                >
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      className="px-3.5 py-2.5 font-medium text-slate-900"
                    >
                      <MathText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : stimulus.html ? (
        <div
          className="mt-3 overflow-x-auto rounded-lg border border-slate-300 bg-white p-3 text-sm [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-slate-200 [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-slate-700 [&_th]:bg-slate-900 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-white"
          dangerouslySetInnerHTML={{ __html: stimulus.html }}
        />
      ) : null}

      {stimulus.caption ? (
        <p className="mt-2 text-xs font-medium text-slate-600">
          <MathText text={stimulus.caption} />
        </p>
      ) : null}
    </section>
  );
}
