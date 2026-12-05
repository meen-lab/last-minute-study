"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BookOpen, Calendar, FileText } from "lucide-react";
import type { SubjectAccent, SubjectSummary } from "@/lib/types";

const ACCENT_STYLES: Record<
  SubjectAccent,
  {
    border: string;
    badge: string;
    iconBg: string;
    button: string;
    focus: string;
  }
> = {
  indigo: {
    border: "border-indigo-200 hover:border-indigo-400",
    badge: "bg-indigo-100 text-indigo-900",
    iconBg: "bg-indigo-600 text-white",
    button: "bg-indigo-600 hover:bg-indigo-700 text-white",
    focus: "focus:border-indigo-600 focus:ring-indigo-200",
  },
  emerald: {
    border: "border-emerald-200 hover:border-emerald-400",
    badge: "bg-emerald-100 text-emerald-900",
    iconBg: "bg-emerald-600 text-white",
    button: "bg-emerald-600 hover:bg-emerald-700 text-white",
    focus: "focus:border-emerald-600 focus:ring-emerald-200",
  },
  amber: {
    border: "border-amber-200 hover:border-amber-400",
    badge: "bg-amber-100 text-amber-900",
    iconBg: "bg-amber-600 text-white",
    button: "bg-amber-600 hover:bg-amber-700 text-white",
    focus: "focus:border-amber-600 focus:ring-amber-200",
  },
  rose: {
    border: "border-rose-200 hover:border-rose-400",
    badge: "bg-rose-100 text-rose-900",
    iconBg: "bg-rose-600 text-white",
    button: "bg-rose-600 hover:bg-rose-700 text-white",
    focus: "focus:border-rose-600 focus:ring-rose-200",
  },
  sky: {
    border: "border-sky-200 hover:border-sky-400",
    badge: "bg-sky-100 text-sky-900",
    iconBg: "bg-sky-600 text-white",
    button: "bg-sky-600 hover:bg-sky-700 text-white",
    focus: "focus:border-sky-600 focus:ring-sky-200",
  },
};

function formatYearRange(years: number[]): string {
  if (years.length === 0) {
    return "2021 – 2024";
  }
  const min = Math.min(...years);
  const max = Math.max(...years);
  return min === max ? `SPM ${min}` : `${min} – ${max}`;
}

function formatPaperTypes(papers: number[]): string {
  if (papers.length === 0) {
    return "Kertas 1 & Kertas 2";
  }
  if (papers.includes(1) && papers.includes(2)) {
    return "Kertas 1 & Kertas 2";
  }
  return papers.map((p) => `Kertas ${p}`).join(" & ");
}

export function SubjectCard({ subject }: { subject: SubjectSummary }) {
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedPaper, setSelectedPaper] = useState<string>("all");

  const styles = ACCENT_STYLES[subject.accent];
  const isEnglish = subject.language === "en";
  const yearRange = formatYearRange(subject.years);
  const paperLabel = formatPaperTypes(subject.papers);
  const sortedYears = [...subject.years].sort((a, b) => b - a);
  const matchingCount = subject.questionIndex.filter((item) => {
    const yearOk =
      selectedYear === "all" || item.year === Number(selectedYear);
    const paperOk =
      selectedPaper === "all" || item.paper === Number(selectedPaper);
    return yearOk && paperOk;
  }).length;

  const queryParams = new URLSearchParams();
  if (selectedYear !== "all") {
    queryParams.set("year", selectedYear);
  }
  if (selectedPaper !== "all") {
    queryParams.set("paper", selectedPaper);
  }
  const queryString = queryParams.toString();
  const practiceHref = queryString
    ? `/practice/${subject.slug}?${queryString}`
    : `/practice/${subject.slug}`;

  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border-2 bg-white p-6 shadow-sm transition-all hover:shadow-md ${styles.border}`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <span
            className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${styles.iconBg}`}
          >
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-bold tracking-wide ${styles.badge}`}
            >
              Kod {subject.code}
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">
              {isEnglish ? "EN" : "BM"}
            </span>
          </div>
        </div>

        <h2 className="mt-5 text-xl font-bold text-slate-950">
          {subject.name}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {subject.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800">
            <Calendar className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            {yearRange}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800">
            <FileText className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            {paperLabel}
          </span>
        </div>

        {/* Year & Paper Dropdown Filters */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div>
            <label
              htmlFor={`year-${subject.slug}`}
              className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-600"
            >
              {isEnglish ? "Year" : "Tahun"}
            </label>
            <select
              id={`year-${subject.slug}`}
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className={`w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 ${styles.focus}`}
            >
              <option value="all">
                {isEnglish ? "All Years" : "Semua Tahun"}
              </option>
              {sortedYears.map((yr) => (
                <option key={yr} value={String(yr)}>
                  SPM {yr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`paper-${subject.slug}`}
              className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-600"
            >
              {isEnglish ? "Paper" : "Kertas"}
            </label>
            <select
              id={`paper-${subject.slug}`}
              value={selectedPaper}
              onChange={(e) => setSelectedPaper(e.target.value)}
              className={`w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 ${styles.focus}`}
            >
              <option value="all">
                {isEnglish ? "All Papers" : "Semua Kertas"}
              </option>
              <option value="1">
                {subject.slug === "bahasa-melayu"
                  ? "Kertas 1 (Karangan)"
                  : subject.slug === "bahasa-inggeris"
                  ? "Paper 1 (Reading & Use)"
                  : "Kertas 1 (Objektif)"}
              </option>
              <option value="2">
                {subject.slug === "bahasa-melayu"
                  ? "Kertas 2 (Pemahaman)"
                  : subject.slug === "bahasa-inggeris"
                  ? "Paper 2 (Writing)"
                  : "Kertas 2 (Struktur)"}
              </option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div className="text-xs font-semibold text-slate-600">
          <span>
            {matchingCount}{" "}
            {isEnglish ? "Questions" : "Soalan"}
          </span>
          {selectedYear === "all" && selectedPaper === "all" ? (
            <span className="ml-1.5 text-slate-500">
              ({subject.paper1Count} {isEnglish ? "P1" : "K1"} ·{" "}
              {subject.paper2Count} {isEnglish ? "P2" : "K2"})
            </span>
          ) : null}
        </div>
        <Link
          href={practiceHref}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors focus:outline-none focus:ring-4 focus:ring-slate-300 ${styles.button}`}
        >
          {isEnglish ? "Practice" : "Mula Latihan"}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
