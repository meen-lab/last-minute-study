"use client";

import { Award } from "lucide-react";
import { MathText } from "@/components/MathText";
import type {
  LpmMathK2QuestionAnswer,
  LpmMathK2SubAnswer,
  LpmMathP1Answer,
  LpmMathRajah,
  LpmMathStep,
} from "@/lib/lpm-types";
import { BilingualMathBlock, type LangMode } from "./LpmMathMaterialView";

function renderMathSteps(langkah: LpmMathStep[]) {
  return (
    <div className="space-y-2">
      {langkah.map((step, idx) => (
        <div
          key={idx}
          className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
        >
          <div className="min-w-0 flex-1 leading-relaxed">
            <MathText text={step.teks} />
            {step.rajah ? <MathAnswerRajah rajah={step.rajah} /> : null}
          </div>
          {step.markah !== undefined ? (
            <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900">
              [{step.markah}m]
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function MathAnswerRajah({ rajah }: { rajah: LpmMathRajah }) {
  if (rajah.jenis === "histogram" && rajah.bar) {
    const maxFreq = Math.max(...rajah.bar.map((b) => b.kekerapan), 1);
    return (
      <div className="mt-2 rounded-xl border border-slate-200 bg-white p-3">
        <p className="text-xs font-bold text-slate-700">
          Histogram Skema ({rajah.paksi_y} vs {rajah.paksi_x})
        </p>
        <div className="mt-3 flex h-36 items-end gap-1 border-b border-l border-slate-400 px-2 pt-2">
          {rajah.bar.map((b) => (
            <div
              key={b.titik_tengah}
              className="flex flex-1 flex-col items-center justify-end"
            >
              <span className="mb-1 text-[10px] font-bold text-slate-700">
                {b.kekerapan}
              </span>
              <div
                style={{ height: `${Math.round((b.kekerapan / maxFreq) * 96)}px` }}
                className="w-full rounded-t bg-indigo-500/85"
              />
              <span className="mt-1 text-[10px] font-semibold text-slate-600">
                {b.titik_tengah}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-2 rounded-lg border border-sky-200 bg-sky-50/70 p-3 text-xs text-slate-800">
      <p className="font-bold uppercase text-sky-900">
        {rajah.jenis.replace(/_/g, " ")}
      </p>
      {rajah.bilangan_elemen ? (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {Object.entries(rajah.bilangan_elemen).map(([k, v]) => (
            <span
              key={k}
              className="rounded bg-white px-2 py-0.5 font-semibold text-slate-900 ring-1 ring-sky-200"
            >
              {k.replace(/_/g, " ")}: {v}
            </span>
          ))}
        </div>
      ) : null}
      {Array.isArray(rajah.laluan) ? (
        <p className="mt-1 font-mono font-bold">
          {(rajah.laluan as string[]).join(" → ")}
        </p>
      ) : rajah.laluan && typeof rajah.laluan === "object" ? (
        <div className="mt-1.5 space-y-1">
          {Object.entries(rajah.laluan as Record<string, unknown>).map(([k, v]) => (
            <p key={k} className="font-mono">
              <strong>{k}:</strong> {JSON.stringify(v)}
            </p>
          ))}
        </div>
      ) : null}
      {rajah.sisi ? (
        <p className="mt-1 font-mono">
          {rajah.sisi
            .map((e) => `${e.dari}→${e.ke} (${e.pemberat ?? e.jarak_km} km)`)
            .join(", ")}
        </p>
      ) : null}
      {rajah.catatan ? (
        <p className="mt-1 italic text-slate-600">{rajah.catatan}</p>
      ) : null}
    </div>
  );
}

function MathK2SubBlock({
  sub,
  langMode,
}: {
  sub: LpmMathK2SubAnswer;
  langMode: LangMode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
          {sub.subnombor}
        </span>
        {sub.markah !== undefined ? (
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900">
            [{sub.markah} Markah]
          </span>
        ) : null}
      </div>

      {sub.jawapan ? (
        <div className="mt-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-sm font-semibold text-emerald-950">
          <BilingualMathBlock value={sub.jawapan} langMode={langMode} />
        </div>
      ) : null}

      {sub.langkah && sub.langkah.length > 0 ? (
        <div className="mt-2.5">{renderMathSteps(sub.langkah)}</div>
      ) : null}

      {sub.jadual ? (
        <div className="mt-2.5">
          {Array.isArray(sub.jadual) ? (
            <div className="space-y-1.5">
              {(
                sub.jadual as Array<{
                  huruf: string;
                  bm: string;
                  en: string;
                  markah?: number;
                }>
              ).map((row) => (
                <div
                  key={row.huruf}
                  className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs"
                >
                  <div className="flex items-start gap-2">
                    <span className="rounded bg-indigo-700 px-2 py-0.5 font-extrabold text-white">
                      {row.huruf}
                    </span>
                    <BilingualMathBlock
                      value={{ bm: row.bm, en: row.en }}
                      langMode={langMode}
                    />
                  </div>
                  {row.markah !== undefined ? (
                    <span className="font-bold text-emerald-800">
                      [{row.markah}m]
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          ) : typeof sub.jadual === "object" && "nilai" in sub.jadual ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs font-semibold text-slate-900">
              {(sub.jadual as { lajur?: string; nilai: number[] }).lajur}:{" "}
              {(sub.jadual as { nilai: number[] }).nilai.join(", ")}
            </div>
          ) : null}
        </div>
      ) : null}

      {sub.kesimpulan ? (
        <div className="mt-2.5 flex items-start justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-xs">
          <BilingualMathBlock value={sub.kesimpulan} langMode={langMode} />
          {sub.kesimpulan.markah !== undefined ? (
            <span className="shrink-0 font-bold text-emerald-900">
              [{sub.kesimpulan.markah}m]
            </span>
          ) : null}
        </div>
      ) : null}

      {sub.rajah ? <MathAnswerRajah rajah={sub.rajah} /> : null}

      {sub.pecahan_kecil && sub.pecahan_kecil.length > 0 ? (
        <div className="mt-3 space-y-3 border-l-2 border-indigo-200 pl-3">
          {sub.pecahan_kecil.map((child) => (
            <MathK2SubBlock
              key={child.subnombor}
              sub={child}
              langMode={langMode}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function LpmMathP1AnswerView({
  scheme,
  langMode,
}: {
  scheme: LpmMathP1Answer;
  langMode: LangMode;
}) {
  return (
    <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-indigo-700" aria-hidden="true" />
          <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
            Skema &amp; Jalan Kerja LPM (Kertas 1)
          </h3>
        </div>
        <span className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-extrabold text-white">
          Jawapan: {scheme.jawapan}
        </span>
      </div>

      {scheme.jalan_kerja && scheme.jalan_kerja.length > 0 ? (
        <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-900">
          {scheme.jalan_kerja.map((line, idx) => (
            <div key={idx}>
              <MathText text={line} />
            </div>
          ))}
        </div>
      ) : null}

      {scheme.ungkapan ? (
        <div className="mt-3 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-bold text-indigo-950">
          <MathText text={scheme.ungkapan} />
        </div>
      ) : null}

      {scheme.huraian ? (
        <div className="mt-4 space-y-2">
          {Array.isArray(scheme.huraian) ? (
            (scheme.huraian as Array<{ bm: string; en: string }>).map(
              (item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-white p-3 text-xs"
                >
                  <BilingualMathBlock value={item} langMode={langMode} />
                </div>
              )
            )
          ) : typeof scheme.huraian === "object" &&
            "bm" in scheme.huraian &&
            "en" in scheme.huraian ? (
            <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
              <BilingualMathBlock
                value={scheme.huraian as { bm: string; en: string }}
                langMode={langMode}
              />
            </div>
          ) : typeof scheme.huraian === "object" ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {Object.entries(scheme.huraian as Record<string, unknown>).map(
                ([k, v]) => (
                  <div
                    key={k}
                    className={`rounded-lg border p-3 text-xs ${
                      k === scheme.jawapan
                        ? "border-emerald-300 bg-emerald-50/70"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <p className="font-extrabold text-slate-900">Pilihan {k}</p>
                    <div className="mt-1">
                      {typeof v === "string" ? (
                        <MathText text={v} />
                      ) : (
                        <BilingualMathBlock
                          value={v as { bm: string; en: string }}
                          langMode={langMode}
                        />
                      )}
                    </div>
                  </div>
                )
              )}
            </div>
          ) : null}
        </div>
      ) : null}

      {scheme.rajah && typeof scheme.rajah === "object" ? (
        <div className="mt-3 rounded-lg border border-sky-200 bg-white p-3 text-xs text-slate-800">
          {Object.entries(scheme.rajah).map(([k, v]) => (
            <span key={k} className="mr-3 inline-block">
              <strong>{k.replace(/_/g, " ")}:</strong> {String(v)}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function LpmMathK2AnswerView({
  bahagian,
  scheme,
  langMode,
}: {
  bahagian: string;
  scheme: LpmMathK2QuestionAnswer;
  langMode: LangMode;
}) {
  return (
    <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-indigo-700" aria-hidden="true" />
          <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
            Skema Pemarkahan LPM (Kertas 2 · Bahagian {bahagian})
          </h3>
        </div>
        {scheme.markah_maksimum !== undefined ? (
          <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-extrabold text-white">
            Markah Penuh: {scheme.markah_maksimum}
          </span>
        ) : null}
      </div>

      {scheme.kaedah ? (
        <div className="mt-4 space-y-4">
          {scheme.kaedah.map((method) => (
            <div key={method.label} className="space-y-2">
              <h4 className="text-xs font-extrabold uppercase text-indigo-950">
                {method.label}
              </h4>
              {renderMathSteps(method.langkah)}
            </div>
          ))}
        </div>
      ) : null}

      {scheme.langkah ? (
        <div className="mt-4">{renderMathSteps(scheme.langkah)}</div>
      ) : null}

      {scheme.pecahan_soalan ? (
        <div className="mt-4 space-y-3">
          {scheme.pecahan_soalan.map((sub) => (
            <MathK2SubBlock
              key={sub.subnombor}
              sub={sub}
              langMode={langMode}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
