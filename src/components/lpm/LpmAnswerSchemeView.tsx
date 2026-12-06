"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Cpu,
  MinusCircle,
  Sparkles,
  XCircle,
} from "lucide-react";
import type {
  LpmAiGradingResult,
  LpmDeterministicCheck,
  LpmIsiPoint,
  LpmMatchedAnswer,
  LpmMorfologiItem,
  LpmPeribahasaItem,
  LpmSejarahK2SubAnswer,
  LpmSintaksisItem,
} from "@/lib/lpm-types";
import type { TokenUsage } from "@/lib/types";
import { MathText } from "@/components/MathText";
import { LpmMathK2AnswerView, LpmMathP1AnswerView } from "./LpmMathAnswerView";
import type { LangMode } from "./LpmMathMaterialView";

interface LpmAnswerSchemeViewProps {
  deterministic?: LpmDeterministicCheck;
  answerScheme: LpmMatchedAnswer | null;
  aiGrading?: LpmAiGradingResult | null;
  tokenUsage?: TokenUsage | null;
  initialNovelCode?: string;
  language?: string;
  langMode?: LangMode;
}

function StatusBadge({
  status,
  isEnglish = false,
}: {
  status: "betul" | "separa" | "belum" | "salah";
  isEnglish?: boolean;
}) {
  if (status === "betul") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-900">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        {isEnglish ? "Correct" : "Betul"}
      </span>
    );
  }
  if (status === "separa") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
        <MinusCircle className="h-3 w-3" aria-hidden="true" />
        {isEnglish ? "Partial" : "Separa Betul"}
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-900">
      <XCircle className="h-3 w-3" aria-hidden="true" />
      {status === "belum"
        ? isEnglish
          ? "Not Detected"
          : "Belum Dikesan"
        : isEnglish
        ? "Incorrect"
        : "Kurang Tepat"}
    </span>
  );
}

function renderSejarahIsiList(items: LpmIsiPoint[]) {
  return (
    <ul className="mt-2 space-y-1.5 text-xs text-slate-900">
      {items.map((pt) => (
        <li
          key={`${pt.kod}-${pt.jawapan}`}
          className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
        >
          <span>
            <strong className="mr-1.5 text-indigo-900">{pt.kod}:</strong>
            {pt.jawapan}
          </span>
          <span className="shrink-0 font-bold text-emerald-800">
            [{pt.markah}m]
          </span>
        </li>
      ))}
    </ul>
  );
}

function renderSejarahSubScheme(sub: LpmSejarahK2SubAnswer) {
  return (
    <div
      key={sub.subnombor}
      className="rounded-xl border border-slate-200 bg-white p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
            {sub.subnombor}
          </span>
          {sub.rujukan ? (
            <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
              {sub.rujukan}
            </span>
          ) : null}
          {sub.arahan_pemarkahan ? (
            <span className="rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-900">
              {sub.arahan_pemarkahan}
            </span>
          ) : null}
        </div>
        {sub.markah_maksimum !== undefined ? (
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900">
            [{sub.markah_maksimum} Markah]
          </span>
        ) : null}
      </div>

      {sub.ulasan ? (
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          {sub.ulasan}
        </p>
      ) : null}

      {sub.isi && sub.isi.length > 0 ? renderSejarahIsiList(sub.isi) : null}

      {sub.kumpulan_isi && sub.kumpulan_isi.length > 0 ? (
        <div className="mt-3 space-y-3">
          {sub.kumpulan_isi.map((grp) => (
            <div
              key={grp.tajuk}
              className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"
            >
              <p className="text-xs font-extrabold uppercase text-indigo-950">
                {grp.tajuk}
              </p>
              {renderSejarahIsiList(grp.isi)}
            </div>
          ))}
        </div>
      ) : null}

      {sub.pecahan_kecil && sub.pecahan_kecil.length > 0 ? (
        <div className="mt-3 space-y-3 border-l-2 border-indigo-200 pl-3">
          {sub.pecahan_kecil.map((child) => renderSejarahSubScheme(child))}
        </div>
      ) : null}
    </div>
  );
}

export function LpmAnswerSchemeView({
  deterministic,
  answerScheme,
  aiGrading,
  tokenUsage,
  initialNovelCode = "a",
  language = "ms",
  langMode = "both",
}: LpmAnswerSchemeViewProps) {
  const isEnglish = language === "en";
  const [selectedNovelCode, setSelectedNovelCode] =
    useState<string>(initialNovelCode);

  return (
    <div className="mt-6 space-y-4">
      {/* Zero-Token Deterministic Similarity & Grammar Check */}
      {deterministic ? (
        <div className="rounded-xl border-2 border-indigo-200 bg-indigo-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-indigo-950">
              <CheckCircle2
                className="h-4 w-4 text-indigo-700"
                aria-hidden="true"
              />
              <span>
                {isEnglish
                  ? "Automatic Check & Scheme Match (0 Tokens)"
                  : "Semakan Automatik & Padanan Skema (0 Token)"}
              </span>
            </div>
          </div>

          {deterministic.notes.length > 0 ? (
            <ul className="mt-2 space-y-1 text-sm font-medium text-indigo-950">
              {deterministic.notes.map((note, idx) => (
                <li key={idx}>• {note}</li>
              ))}
            </ul>
          ) : null}

          {deterministic.grammarFlags.length > 0 ? (
            <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
              <div className="flex items-center gap-1.5 font-extrabold uppercase text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Peringatan Bahasa / Ejaan</span>
              </div>
              <ul className="mt-1.5 space-y-1">
                {deterministic.grammarFlags.map((flag, idx) => (
                  <li key={idx}>• {flag}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {deterministic.pointEvaluations.length > 0 ? (
            <div className="mt-3 space-y-1.5">
              {deterministic.pointEvaluations.map((ev, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-100 bg-white px-3 py-2 text-xs"
                >
                  <div className="text-slate-900">
                    <span className="font-semibold">
                      <MathText text={ev.label} />
                    </span>
                    {ev.matchedTerms.length > 0 ? (
                      <span className="ml-1.5 text-[11px] text-slate-500">
                        (kata kunci: {ev.matchedTerms.slice(0, 4).join(", ")})
                      </span>
                    ) : null}
                  </div>
                  <StatusBadge status={ev.status} isEnglish={isEnglish} />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Structured AI Examiner Feedback + Token Usage */}
      {aiGrading ? (
        <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-emerald-950">
              <Sparkles
                className="h-4 w-4 text-emerald-700"
                aria-hidden="true"
              />
              <span>
                {isEnglish
                  ? "AI Examiner Feedback"
                  : "Maklum Balas Pemeriksa AI"}
              </span>
              <StatusBadge status={aiGrading.status} isEnglish={isEnglish} />
              {aiGrading.markah_anggaran ? (
                <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  Anggaran: {aiGrading.markah_anggaran}
                </span>
              ) : null}
            </div>

            {tokenUsage ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                <Cpu className="h-3 w-3 text-indigo-600" aria-hidden="true" />
                ILMU Tokens: {tokenUsage.prompt_tokens} in +{" "}
                {tokenUsage.completion_tokens} out ={" "}
                {tokenUsage.total_tokens}
              </span>
            ) : null}
          </div>

          <div className="mt-2.5 text-sm leading-relaxed text-emerald-950">
            <MathText text={aiGrading.ringkasan} />
          </div>

          {aiGrading.semakan_isi && aiGrading.semakan_isi.length > 0 ? (
            <div className="mt-3 space-y-2">
              {aiGrading.semakan_isi.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-950">
                      <MathText text={item.perkara} />
                    </span>
                    <StatusBadge status={item.status} isEnglish={isEnglish} />
                  </div>
                  <div className="mt-1 text-slate-700">
                    <MathText text={item.ulasan} />
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {aiGrading.pembetulan_bahasa &&
          aiGrading.pembetulan_bahasa.length > 0 ? (
            <div className="mt-3 rounded-lg border border-amber-200 bg-white p-3 text-xs">
              <p className="font-extrabold uppercase text-amber-900">
                Cadangan Pembetulan Bahasa
              </p>
              <ul className="mt-1.5 space-y-1 text-slate-800">
                {aiGrading.pembetulan_bahasa.map((fix, idx) => (
                  <li key={idx}>
                    <span className="font-semibold text-rose-700 line-through">
                      {fix.asal}
                    </span>{" "}
                    →{" "}
                    <span className="font-bold text-emerald-800">
                      {fix.cadangan}
                    </span>{" "}
                    <span className="text-slate-500">({fix.sebab})</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Official LPM Scheme */}
      {!answerScheme ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          {isEnglish
            ? "Answer scheme for this question is not available yet."
            : "Skema jawapan bagi soalan ini belum tersedia."}
        </div>
      ) : answerScheme.kind === "math_p1_item" ? (
        <LpmMathP1AnswerView
          scheme={answerScheme.scheme}
          langMode={langMode}
        />
      ) : answerScheme.kind === "math_k2_question" ? (
        <LpmMathK2AnswerView
          bahagian={answerScheme.bahagian}
          scheme={answerScheme.scheme}
          langMode={langMode}
        />
      ) : answerScheme.kind === "sejarah_p1_item" ||
        answerScheme.kind === "sains_p1_item" ? (
        <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-indigo-700" aria-hidden="true" />
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
                {answerScheme.kind === "sains_p1_item"
                  ? "Skema & Ulasan Rasmi Sains (1511/1)"
                  : "Skema & Ulasan Rasmi Sejarah (Kertas 1)"}
              </h3>
            </div>
            <span className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-extrabold text-white">
              Jawapan: {answerScheme.scheme.jawapan}
            </span>
          </div>
          <p className="mt-3 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-800">
            {answerScheme.scheme.ulasan}
          </p>
          {answerScheme.scheme.rujukan ? (
            <p className="mt-2 text-xs font-bold text-indigo-900">
              Rujukan: {answerScheme.scheme.rujukan}
            </p>
          ) : null}
        </div>
      ) : answerScheme.kind === "sejarah_k2_question" ||
        answerScheme.kind === "sains_k2_question" ? (
        <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-indigo-700" aria-hidden="true" />
            <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
              {answerScheme.kind === "sains_k2_question"
                ? `Skema Pemarkahan Sains SBP (1511/2 · Bahagian ${answerScheme.bahagian})`
                : `Skema Pemarkahan Sejarah LPM (Kertas 2 · Bahagian ${answerScheme.bahagian})`}
            </h3>
          </div>
          <div className="mt-4 space-y-3">
            {answerScheme.scheme.pecahan_soalan.map((sub) =>
              renderSejarahSubScheme(sub)
            )}
          </div>
        </div>
      ) : answerScheme.kind === "bi_p1_item" ? (
        <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-indigo-700" aria-hidden="true" />
            <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
              Official LPM Answer &amp; Explanation
            </h3>
          </div>
          <p className="mt-3 text-sm font-bold text-slate-950">
            Correct Option:{" "}
            <span className="rounded bg-emerald-600 px-2 py-0.5 text-white">
              {answerScheme.scheme.jawapan}
            </span>
          </p>
          {answerScheme.scheme.remark ? (
            <p className="mt-2 rounded-lg border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-800">
              {answerScheme.scheme.remark}
            </p>
          ) : null}
        </div>
      ) : answerScheme.kind === "bi_p1_group" ? (
        <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-indigo-700" aria-hidden="true" />
            <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
              Official LPM Answer Key ({answerScheme.bahagian})
            </h3>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {answerScheme.answers.map((ans) => (
              <div
                key={ans.nombor}
                className="rounded-lg border border-slate-200 bg-white p-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-900">
                    Question {ans.nombor}
                  </span>
                  <span className="rounded bg-emerald-100 px-2 py-0.5 font-extrabold text-emerald-900">
                    {ans.jawapan}
                  </span>
                </div>
                {ans.remark ? (
                  <p className="mt-1.5 leading-relaxed text-slate-600">
                    {ans.remark}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : answerScheme.kind === "bi_p2_writing" ? (
        <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-indigo-700" aria-hidden="true" />
            <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
              Model Answer — {answerScheme.scheme.jenis_penulisan.toUpperCase()}
            </h3>
          </div>

          <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-900 sm:p-5">
            {answerScheme.scheme.to ? (
              <p className="text-xs text-slate-600">
                <strong>To:</strong> {answerScheme.scheme.to}
              </p>
            ) : null}
            {answerScheme.scheme.subject ? (
              <p className="mb-3 text-xs text-slate-600">
                <strong>Subject:</strong> {answerScheme.scheme.subject}
              </p>
            ) : null}
            {answerScheme.scheme.tajuk || answerScheme.scheme.title ? (
              <h4 className="mb-3 text-base font-extrabold text-slate-950">
                {answerScheme.scheme.tajuk || answerScheme.scheme.title}
              </h4>
            ) : null}
            {answerScheme.scheme.salam_pembuka ? (
              <p className="mb-2 font-semibold">
                {answerScheme.scheme.salam_pembuka}
              </p>
            ) : null}
            {answerScheme.scheme.perenggan ? (
              <div className="space-y-3">
                {answerScheme.scheme.perenggan.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            ) : null}
            {answerScheme.scheme.bahagian_laporan ? (
              <div className="space-y-3">
                {answerScheme.scheme.bahagian_laporan.map((sec, i) => (
                  <div key={i}>
                    <p className="font-bold text-slate-950">{sec.subtajuk}</p>
                    <p className="mt-0.5">{sec.teks}</p>
                  </div>
                ))}
              </div>
            ) : null}
            {answerScheme.scheme.salam_penutup ? (
              <div className="mt-3">
                <p>{answerScheme.scheme.salam_penutup}</p>
                <p className="font-bold">{answerScheme.scheme.pengirim}</p>
              </div>
            ) : null}
            {answerScheme.scheme.disediakan_oleh ? (
              <div className="mt-4 text-xs text-slate-700">
                <p>{answerScheme.scheme.disediakan_oleh.penutup}</p>
                <p className="font-bold">
                  {answerScheme.scheme.disediakan_oleh.nama}
                </p>
                <p>{answerScheme.scheme.disediakan_oleh.jawatan}</p>
                <p>{answerScheme.scheme.disediakan_oleh.sekolah}</p>
              </div>
            ) : null}
          </div>
        </div>
      ) : answerScheme.kind === "k1_essay" ? (
        <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-indigo-700" aria-hidden="true" />
            <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
              Skema / Cadangan Jawapan LPM (Kertas 1)
            </h3>
          </div>

          <p className="mt-2.5 rounded-lg border border-indigo-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-indigo-950">
            {answerScheme.scheme.arahan_cadangan}
          </p>

          {answerScheme.scheme.isi_dalam_petikan &&
          answerScheme.scheme.isi_dalam_petikan.length > 0 ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-700">
                Isi wajib dalam petikan:
              </span>
              {answerScheme.scheme.isi_dalam_petikan.map((isi, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-950"
                >
                  {isi}
                </span>
              ))}
            </div>
          ) : null}

          <div className="mt-4 space-y-3">
            {answerScheme.scheme.isi_isi_penting.map((point) => (
              <div
                key={point.nombor}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <p className="text-sm font-extrabold text-slate-950">
                  Isi {point.nombor}: {point.isi}
                </p>
                <ul className="mt-2 space-y-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {point.huraian.map((line, idx) => (
                    <li key={idx}>• {line}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <details className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
            <summary className="cursor-pointer text-xs font-extrabold uppercase tracking-wide text-indigo-900">
              Lihat Contoh Pendahuluan &amp; Kesimpulan
            </summary>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-800">
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">
                  Contoh Pendahuluan
                </p>
                <p className="mt-1">
                  {answerScheme.scheme.pendahuluan.join(" ")}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">
                  Contoh Kesimpulan
                </p>
                <p className="mt-1">
                  {answerScheme.scheme.kesimpulan.join(" ")}
                </p>
              </div>
            </div>
          </details>
        </div>
      ) : (
        <div className="rounded-xl border-2 border-slate-200 bg-slate-50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-indigo-700" aria-hidden="true" />
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
                Skema Jawapan LPM — {answerScheme.scheme.fokus}
              </h3>
            </div>
            {answerScheme.scheme.markah_maksimum ? (
              <span className="rounded-full bg-slate-900 px-3 py-0.5 text-xs font-bold text-white">
                Maksimum: {answerScheme.scheme.markah_maksimum} markah
              </span>
            ) : null}
          </div>

          {/* K2 Q1 Morfologi */}
          {answerScheme.scheme.nombor === 1 &&
          Array.isArray(answerScheme.scheme.jawapan) ? (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(answerScheme.scheme.jawapan as LpmMorfologiItem[]).map(
                (item) => (
                  <div
                    key={item.perkataan}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-indigo-950">
                        {item.perkataan}
                      </span>
                      <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                        {item.markah_maksud + item.markah_ayat}m
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      <strong>Maksud:</strong> {item.maksud}
                    </p>
                    <p className="mt-1 text-xs text-slate-800">
                      <strong>Contoh ayat:</strong> {item.ayat_contoh}
                    </p>
                  </div>
                )
              )}
            </div>
          ) : null}

          {/* K2 Q2 Sintaksis */}
          {answerScheme.scheme.nombor === 2 &&
          Array.isArray(answerScheme.scheme.jawapan) ? (
            <ol className="mt-4 space-y-2.5">
              {(answerScheme.scheme.jawapan as LpmSintaksisItem[]).map(
                (item) => (
                  <li
                    key={item.bil}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900"
                  >
                    <span>
                      <strong>{item.bil}.</strong> {item.ayat}
                    </span>
                    <span className="shrink-0 rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-900">
                      {item.markah}m
                    </span>
                  </li>
                )
              )}
            </ol>
          ) : null}

          {/* K2 Q3 Penyuntingan */}
          {answerScheme.scheme.nombor === 3 && answerScheme.scheme.bahan ? (
            <div className="mt-4 space-y-4">
              {answerScheme.scheme.bahan.map((b) => (
                <div
                  key={b.label}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold uppercase text-slate-900">
                      {b.label}
                    </h4>
                    <span className="text-xs font-bold text-slate-600">
                      Maksimum {b.markah_maksimum}m
                    </span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {b.pembetulan.map((fix) => (
                      <div
                        key={fix.bil}
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-rose-700 line-through">
                            {fix.salah}
                          </span>
                          <span className="mx-1.5 text-slate-500">→</span>
                          <span className="font-bold text-emerald-800">
                            {fix.betul}
                          </span>
                        </div>
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-bold text-emerald-900">
                          {fix.markah}m
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {/* K2 Q4 BM Standard */}
          {answerScheme.scheme.nombor === 4 &&
          typeof answerScheme.scheme.jawapan === "string" ? (
            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-900">
              {answerScheme.scheme.jawapan}
            </div>
          ) : null}

          {/* K2 Q5 Peribahasa */}
          {answerScheme.scheme.nombor === 5 &&
          Array.isArray(answerScheme.scheme.jawapan) ? (
            <div className="mt-4 space-y-2.5">
              {(answerScheme.scheme.jawapan as LpmPeribahasaItem[]).map(
                (pair) => (
                  <div
                    key={pair.bil}
                    className="flex flex-col gap-1.5 rounded-xl border border-slate-200 bg-white p-3.5 text-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <span className="font-bold text-slate-950">
                        {pair.bil}. {pair.peribahasa}
                      </span>
                      <span className="mx-2 text-xs font-semibold text-slate-500">
                        ↔ berlawanan:
                      </span>
                      <span className="font-bold text-indigo-900">
                        {pair.peribahasa_berlawanan}
                      </span>
                    </div>
                    <span className="shrink-0 rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-900">
                      {pair.markah_peribahasa + pair.markah_berlawanan}m
                    </span>
                  </div>
                )
              )}
            </div>
          ) : null}

          {/* K2 Q6-Q8 Pecahan Soalan */}
          {answerScheme.scheme.pecahan_soalan ? (
            <div className="mt-4 space-y-4">
              {answerScheme.scheme.pecahan_soalan.map((sub) => (
                <div
                  key={sub.subnombor}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-slate-950">
                      {sub.subnombor} {sub.tajuk}
                    </p>
                    <div className="flex items-center gap-2">
                      {sub.isi_cukup ? (
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-950">
                          Isi cukup: {sub.isi_cukup}
                        </span>
                      ) : null}
                      <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                        {sub.markah_maksimum}m
                      </span>
                    </div>
                  </div>
                  {sub.catatan ? (
                    <p className="mt-1 text-xs italic text-rose-700">
                      Catatan: {sub.catatan}
                    </p>
                  ) : null}

                  {sub.isi ? (
                    <ul className="mt-2.5 space-y-1.5 text-xs text-slate-800 sm:text-sm">
                      {sub.isi.map((pt) => (
                        <li
                          key={pt.kod}
                          className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5"
                        >
                          <span>
                            <strong className="text-indigo-900">
                              {pt.kod}:
                            </strong>{" "}
                            {pt.jawapan}
                          </span>
                          <span className="shrink-0 font-bold text-emerald-800">
                            {pt.markah}m
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {sub.isi_mengikut_bahan ? (
                    <div className="mt-3 space-y-2.5">
                      {sub.isi_mengikut_bahan.map((group) => (
                        <div
                          key={group.bahan}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                        >
                          <p className="text-xs font-extrabold uppercase text-slate-700">
                            {group.bahan}
                          </p>
                          <ul className="mt-1.5 space-y-1 text-xs text-slate-800">
                            {group.isi.map((pt) => (
                              <li
                                key={pt.kod}
                                className="flex items-start justify-between gap-2"
                              >
                                <span>
                                  <strong className="text-indigo-900">
                                    {pt.kod}:
                                  </strong>{" "}
                                  {pt.jawapan}
                                  {pt.rujukan_puisi ? (
                                    <span className="ml-1 italic text-slate-500">
                                      ({pt.rujukan_puisi})
                                    </span>
                                  ) : null}
                                </span>
                                <span className="shrink-0 font-bold text-emerald-800">
                                  {pt.markah}m
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {sub.novel ? (
                    <div className="mt-3">
                      <div className="flex flex-wrap gap-1.5">
                        {sub.novel.map((n) => (
                          <button
                            key={n.kod}
                            type="button"
                            onClick={() => setSelectedNovelCode(n.kod)}
                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                              selectedNovelCode === n.kod
                                ? "bg-indigo-600 text-white"
                                : "border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            ({n.kod}) {n.judul}
                          </button>
                        ))}
                      </div>
                      {sub.novel
                        .filter((n) => n.kod === selectedNovelCode)
                        .map((n) => (
                          <div key={n.kod} className="mt-3 space-y-2">
                            {n.jawapan.map((ev, i) => (
                              <div
                                key={i}
                                className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="font-bold text-slate-950">
                                    Peristiwa {i + 1}: {ev.peristiwa}
                                  </p>
                                  <span className="shrink-0 rounded bg-emerald-100 px-1.5 py-0.5 font-bold text-emerald-900">
                                    {ev.markah}m
                                  </span>
                                </div>
                                <p className="mt-1 text-slate-700">
                                  <strong>Penyelesaian:</strong> {ev.huraian}
                                </p>
                              </div>
                            ))}
                          </div>
                        ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}

          {/* K2 Q9 Rumusan */}
          {answerScheme.scheme.nombor === 9 ? (
            <div className="mt-4 space-y-4">
              {answerScheme.scheme.pendahuluan ? (
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <h4 className="text-xs font-extrabold uppercase text-slate-700">
                    Pendahuluan
                  </h4>
                  <ul className="mt-2 space-y-1 text-xs text-slate-800">
                    {answerScheme.scheme.pendahuluan.map((p) => (
                      <li key={p.kod} className="flex justify-between gap-2">
                        <span>
                          <strong>{p.kod}:</strong> {p.teks}
                        </span>
                        <span className="shrink-0 font-bold text-emerald-800">
                          {p.markah}m
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {answerScheme.scheme.isi_isi_penting?.map((fokusBlock) => (
                <div
                  key={fokusBlock.fokus}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <h4 className="text-xs font-extrabold uppercase text-indigo-950">
                    {fokusBlock.fokus}
                  </h4>
                  <div className="mt-2.5 space-y-2.5">
                    {fokusBlock.bahan.map((b) => (
                      <div key={b.bahan} className="rounded-lg bg-slate-50 p-3">
                        <p className="text-xs font-bold text-slate-700">
                          {b.bahan}
                        </p>
                        <ul className="mt-1 space-y-1 text-xs text-slate-800">
                          {b.isi.map((line) => (
                            <li
                              key={line.kod}
                              className="flex justify-between gap-2"
                            >
                              <span>
                                <strong className="text-indigo-900">
                                  {line.kod}:
                                </strong>{" "}
                                {line.teks}
                              </span>
                              <span className="shrink-0 font-bold text-emerald-800">
                                {line.markah}m
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {answerScheme.scheme.kesimpulan ? (
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <h4 className="text-xs font-extrabold uppercase text-slate-700">
                    Kesimpulan
                  </h4>
                  <ul className="mt-2 space-y-1 text-xs text-slate-800">
                    {answerScheme.scheme.kesimpulan.map((k) => (
                      <li key={k.kod} className="flex justify-between gap-2">
                        <span>
                          <strong>{k.kod}:</strong> {k.teks}
                        </span>
                        <span className="shrink-0 font-bold text-emerald-800">
                          {k.markah}m
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
