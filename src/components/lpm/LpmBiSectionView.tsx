"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import type {
  LpmBiSectionGroup,
  LpmDeterministicCheck,
} from "@/lib/lpm-types";

interface LpmBiSectionViewProps {
  group?: LpmBiSectionGroup;
  part1Question?: {
    nombor: number;
    soalan: string;
    pilihan: Record<string, string>;
  };
  singleAnswer: string;
  subAnswers: Record<string, string>;
  objectiveScore?: LpmDeterministicCheck["objectiveScore"];
  onSelectSingle: (val: string) => void;
  onChangeSub: (key: string, val: string) => void;
}

function renderPassageWithHighlights(
  paragraph: string,
  penandaBaris?: Record<string, string>
) {
  if (!penandaBaris) {
    return paragraph;
  }
  const phrases = Object.values(penandaBaris);
  for (const phrase of phrases) {
    const idx = paragraph.indexOf(phrase);
    if (idx !== -1) {
      return (
        <>
          {paragraph.slice(0, idx)}
          <span className="rounded bg-amber-100 px-1 font-medium underline decoration-indigo-600 decoration-2 underline-offset-4">
            {phrase}
          </span>
          {paragraph.slice(idx + phrase.length)}
        </>
      );
    }
  }
  return paragraph;
}

export function LpmBiSectionView({
  group,
  part1Question,
  singleAnswer,
  subAnswers,
  objectiveScore,
  onSelectSingle,
  onChangeSub,
}: LpmBiSectionViewProps) {
  // Part 1: Single MCQ (A/B/C)
  if (part1Question) {
    const itemResult = objectiveScore?.perItem[part1Question.nombor];
    const entries = Object.entries(part1Question.pilihan);

    return (
      <div className="mt-5 space-y-4">
        <p className="text-base font-bold text-slate-950">
          {part1Question.nombor}. {part1Question.soalan}
        </p>
        <div className="space-y-2.5" role="radiogroup">
          {entries.map(([label, text]) => {
            const isSelected = singleAnswer === label;
            const isCorrect =
              Boolean(itemResult) && itemResult?.correctAnswer === label;
            const isWrongPick =
              Boolean(itemResult) && isSelected && !isCorrect;

            let cls =
              "border-slate-300 bg-white hover:border-slate-500 text-slate-900";
            let badgeCls = "border-slate-300 bg-slate-100 text-slate-900";

            if (isCorrect) {
              cls = "border-emerald-600 bg-emerald-50 text-emerald-950";
              badgeCls = "border-emerald-600 bg-emerald-600 text-white";
            } else if (isWrongPick) {
              cls = "border-rose-600 bg-rose-50 text-rose-950";
              badgeCls = "border-rose-600 bg-rose-600 text-white";
            } else if (isSelected) {
              cls = "border-indigo-600 bg-indigo-50 text-indigo-950";
              badgeCls = "border-indigo-600 bg-indigo-600 text-white";
            }

            return (
              <button
                key={label}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectSingle(label)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left transition-colors ${cls}`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${badgeCls}`}
                  >
                    {label}
                  </span>
                  <span className="text-sm font-medium">{text}</span>
                </div>
                {isCorrect ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                ) : null}
                {isWrongPick ? (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-700" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (!group) {
    return null;
  }

  // Part 2: Cloze MCQ (9-18)
  if (group.kind === "cloze_mcq") {
    return (
      <div className="mt-5 space-y-5">
        <section className="rounded-xl border-2 border-amber-200 bg-amber-50/50 p-4 sm:p-5">
          {group.tajuk_petikan ? (
            <h3 className="text-base font-extrabold text-slate-950">
              {group.tajuk_petikan}
            </h3>
          ) : null}
          <div className="mt-2.5 space-y-3 text-sm leading-relaxed text-slate-900 sm:text-base">
            {group.petikan.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          {group.contoh ? (
            <div className="mt-3 rounded-lg border border-amber-300 bg-white px-3.5 py-2 text-xs text-slate-700">
              <strong>Example (0):</strong>{" "}
              {Object.entries(group.contoh.pilihan)
                .map(([k, v]) => `${k}: ${v}`)
                .join(" · ")}{" "}
              →{" "}
              <span className="font-bold text-emerald-700">
                Answer: {group.contoh.jawapan} ({group.contoh.pilihan[group.contoh.jawapan]})
              </span>
            </div>
          ) : null}
        </section>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {group.soalan.map((q) => {
            const key = String(q.nombor);
            const selected = subAnswers[key] ?? "";
            const res = objectiveScore?.perItem[q.nombor];
            return (
              <div
                key={q.nombor}
                className="rounded-xl border-2 border-slate-200 bg-white p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-900">
                    Blank ({q.nombor})
                  </span>
                  {res ? (
                    <span
                      className={`text-xs font-bold ${
                        res.isCorrect ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {res.isCorrect
                        ? "Correct"
                        : `Ans: ${res.correctAnswer}`}
                    </span>
                  ) : null}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {Object.entries(q.pilihan).map(([opt, word]) => {
                    const isSel = selected === opt;
                    const isCorr = Boolean(res) && res?.correctAnswer === opt;
                    const isWrong = Boolean(res) && isSel && !isCorr;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onChangeSub(key, opt)}
                        className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-semibold transition-colors ${
                          isCorr
                            ? "border-emerald-600 bg-emerald-50 text-emerald-950"
                            : isWrong
                            ? "border-rose-600 bg-rose-50 text-rose-950"
                            : isSel
                            ? "border-indigo-600 bg-indigo-50 text-indigo-950"
                            : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                        }`}
                      >
                        <strong>{opt}.</strong> {word}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Part 3: Reading Comprehension MCQ (19-26)
  if (group.kind === "reading_mcq") {
    return (
      <div className="mt-5 space-y-5">
        <section className="max-h-96 overflow-y-auto rounded-xl border-2 border-amber-200 bg-amber-50/40 p-4 sm:p-5">
          <div className="space-y-3 text-sm leading-relaxed text-slate-900">
            {group.petikan.map((para, i) => (
              <p key={i}>
                <span className="mr-1.5 text-[11px] font-bold text-slate-400">
                  [{i + 1}]
                </span>
                {renderPassageWithHighlights(para, group.penanda_baris)}
              </p>
            ))}
          </div>
        </section>

        <div className="space-y-4">
          {group.soalan.map((q) => {
            const key = String(q.nombor);
            const selected = subAnswers[key] ?? "";
            const res = objectiveScore?.perItem[q.nombor];
            return (
              <div
                key={q.nombor}
                className="rounded-xl border-2 border-slate-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-slate-950">
                    {q.nombor}. {q.soalan}
                  </p>
                  {res ? (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                        res.isCorrect
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-rose-100 text-rose-900"
                      }`}
                    >
                      {res.isCorrect ? "Correct" : `Ans: ${res.correctAnswer}`}
                    </span>
                  ) : null}
                </div>
                <div className="mt-2.5 space-y-1.5">
                  {Object.entries(q.pilihan).map(([opt, text]) => {
                    const isSel = selected === opt;
                    const isCorr = Boolean(res) && res?.correctAnswer === opt;
                    const isWrong = Boolean(res) && isSel && !isCorr;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onChangeSub(key, opt)}
                        className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors sm:text-sm ${
                          isCorr
                            ? "border-emerald-600 bg-emerald-50 text-emerald-950"
                            : isWrong
                            ? "border-rose-600 bg-rose-50 text-rose-950"
                            : isSel
                            ? "border-indigo-600 bg-indigo-50 text-indigo-950"
                            : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                        }`}
                      >
                        <span className="font-extrabold">{opt}.</span>
                        <span>{text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Part 4: Gapped Text (27-32)
  if (group.kind === "gapped_text") {
    const optionKeys = Object.keys(group.pilihan_ayat);
    return (
      <div className="mt-5 space-y-5">
        <section className="rounded-xl border-2 border-amber-200 bg-amber-50/40 p-4 sm:p-5">
          {group.tajuk_petikan ? (
            <h3 className="text-base font-extrabold text-slate-950">
              {group.tajuk_petikan}
            </h3>
          ) : null}
          <div className="mt-2.5 space-y-3 text-sm leading-relaxed text-slate-900">
            {group.petikan.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </section>

        <section className="rounded-xl border-2 border-slate-200 bg-slate-50 p-4">
          <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
            Removed Sentences (A–H)
          </h4>
          <div className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-900 sm:text-sm">
            {Object.entries(group.pilihan_ayat).map(([letter, sentence]) => (
              <p key={letter}>
                <strong className="text-indigo-900">{letter}.</strong>{" "}
                {sentence}
              </p>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {group.nombor_soalan.map((num) => {
            const key = String(num);
            const selected = subAnswers[key] ?? "";
            const res = objectiveScore?.perItem[num];
            return (
              <div
                key={num}
                className="rounded-xl border-2 border-slate-200 bg-white p-3"
              >
                <div className="flex items-center justify-between">
                  <label
                    htmlFor={`gap-${num}`}
                    className="text-xs font-extrabold text-slate-900"
                  >
                    Gap {num}
                  </label>
                  {res ? (
                    <span
                      className={`text-xs font-bold ${
                        res.isCorrect ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {res.isCorrect ? "OK" : `Ans: ${res.correctAnswer}`}
                    </span>
                  ) : null}
                </div>
                <select
                  id={`gap-${num}`}
                  value={selected}
                  onChange={(e) => onChangeSub(key, e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-900"
                >
                  <option value="">Select A–H</option>
                  {optionKeys.map((letter) => (
                    <option key={letter} value={letter}>
                      {letter}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Part 5: Matching (33-36) & Summary Completion (37-40)
  if (group.kind === "matching_and_summary") {
    const textLabels = group.teks.map((t) => t.label);
    return (
      <div className="mt-5 space-y-5">
        <section className="space-y-2.5">
          {group.tajuk_teks ? (
            <h3 className="text-base font-extrabold text-slate-950">
              {group.tajuk_teks}
            </h3>
          ) : null}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {group.teks.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-900"
              >
                <p className="font-extrabold text-indigo-900">
                  {item.label} — {item.penulis}
                </p>
                <p className="mt-1">{item.teks}</p>
              </div>
            ))}
          </div>
        </section>

        {group.kumpulan_soalan.map((subGroup, idx) => (
          <section
            key={idx}
            className="rounded-xl border-2 border-slate-200 bg-white p-4"
          >
            <p className="text-xs font-bold text-slate-700">
              {subGroup.arahan}
            </p>

            {subGroup.jenis === "padanan_perenggan" && subGroup.soalan ? (
              <div className="mt-3 space-y-2.5">
                {subGroup.soalan.map((q) => {
                  const key = String(q.nombor);
                  const res = objectiveScore?.perItem[q.nombor];
                  return (
                    <div
                      key={q.nombor}
                      className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span className="text-sm font-medium text-slate-900">
                        <strong>{q.nombor}.</strong> {q.pernyataan}
                      </span>
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Question ${q.nombor}`}
                          value={subAnswers[key] ?? ""}
                          onChange={(e) => onChangeSub(key, e.target.value)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900"
                        >
                          <option value="">A–F</option>
                          {textLabels.map((lbl) => (
                            <option key={lbl} value={lbl}>
                              {lbl}
                            </option>
                          ))}
                        </select>
                        {res ? (
                          <span
                            className={`text-xs font-bold ${
                              res.isCorrect
                                ? "text-emerald-700"
                                : "text-rose-700"
                            }`}
                          >
                            {res.isCorrect ? "OK" : `Ans: ${res.correctAnswer}`}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}

            {subGroup.jenis === "lengkapkan_ringkasan" ? (
              <div className="mt-3 space-y-3">
                {subGroup.tajuk_ringkasan ? (
                  <h4 className="text-sm font-extrabold text-slate-950">
                    {subGroup.tajuk_ringkasan}
                  </h4>
                ) : null}
                <p className="rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-900">
                  {subGroup.teks_ringkasan}
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {subGroup.nombor_soalan?.map((num) => {
                    const key = String(num);
                    const res = objectiveScore?.perItem[num];
                    return (
                      <div key={num}>
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor={`summary-${num}`}
                            className="text-xs font-bold text-slate-700"
                          >
                            ({num}) One word
                          </label>
                          {res ? (
                            <span
                              className={`text-[11px] font-bold ${
                                res.isCorrect
                                  ? "text-emerald-700"
                                  : "text-rose-700"
                              }`}
                            >
                              {res.isCorrect ? "OK" : res.correctAnswer}
                            </span>
                          ) : null}
                        </div>
                        <input
                          id={`summary-${num}`}
                          type="text"
                          value={subAnswers[key] ?? ""}
                          onChange={(e) => onChangeSub(key, e.target.value)}
                          placeholder="Type word..."
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </section>
        ))}
      </div>
    );
  }

  return null;
}
