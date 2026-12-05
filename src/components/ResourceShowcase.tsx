"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookCheck,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Sparkles,
} from "lucide-react";

interface ResourceItem {
  id: string;
  tabTitle: string;
  tabSubtitle: string;
  cardTitle: string;
  previewHeader: string;
  previewCode: string;
  bullets: string[];
  ctaLabel: string;
  ctaHref: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  pills: string[];
  previewBody: {
    badge: string;
    promptTitle: string;
    lines: string[];
    highlightLabel: string;
    highlightText: string;
  };
}

const RESOURCES: ResourceItem[] = [
  {
    id: "lpm-2024",
    tabTitle: "Kertas Sebenar LPM 2024",
    tabSubtitle: "BM 1103 & BI 1119 Lengkap",
    cardTitle: "Kertas Sebenar LPM 2024",
    previewHeader: "Bahasa Melayu & Bahasa Inggeris",
    previewCode: "1103 & 1119 · SPM 2024",
    bullets: [
      "Soalan autentik Kertas 1 & Kertas 2 SPM 2024",
      "Lengkap dengan petikan, grafik & bahan rangsangan",
      "Paparan stimulus & skema pemarkahan rasmi LPM",
      "Liputan format KSSM 2021 – 2024 yang terkini",
    ],
    ctaLabel: "Terokai Kertas 2024",
    ctaHref: "/practice/bahasa-melayu?year=2024",
    icon: FileText,
    iconBg: "bg-sky-100",
    iconColor: "text-sky-600",
    pills: [
      "BM 1103/1",
      "BM 1103/2",
      "BI 1119/1",
      "BI 1119/2",
      "Sejarah K1",
      "Sains K2",
    ],
    previewBody: {
      badge: "Kertas 1 · Bahagian A (30 Markah)",
      promptTitle: "Karangan Bahan Rangsangan — Pengangkutan Awam",
      lines: [
        "Huraikan usaha-usaha menggalakkan masyarakat menggunakan pengangkutan awam (150 – 200 patah perkataan).",
        "Isi cadangan: Tambah kekerapan tren, bas pengantara & tambang bersepadu.",
      ],
      highlightLabel: "Skema LPM Tersedia",
      highlightText: "Idea relevan, huraian matang & pengiraan kata automatik.",
    },
  },
  {
    id: "skema-automatik",
    tabTitle: "Skema & Semakan 0-Token",
    tabSubtitle: "Semakan Kata Kunci & MCQ",
    cardTitle: "Skema & Semakan 0-Token",
    previewHeader: "Padanan Skema & Kata Kunci",
    previewCode: "0 Token AI · Semerta",
    bullets: [
      "Semakan automatik serta-merta tanpa guna token AI",
      "Tanda tepat, hampir tepat & kata kunci tertinggal",
      "Kiraan patah perkataan automatik untuk soalan karangan",
      "Skema pemarkahan & rubrik dipaparkan selepas semak",
    ],
    ctaLabel: "Cuba Semakan Skema",
    ctaHref: "/practice/sejarah",
    icon: BookCheck,
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    pills: [
      "Sejarah K1",
      "Sejarah K2",
      "Sains K1",
      "Sains K2",
      "BI Part 1–5",
      "BM K2",
    ],
    previewBody: {
      badge: "Semakan Skema Tempatan",
      promptTitle: "Padanan Jawapan vs Skema Rasmi (Sejarah 1249/2)",
      lines: [
        "✓ Dikesan: Persekutuan Tanah Melayu 1948, Raja-raja Melayu",
        "△ Perlu ditambah: hak kerakyatan & kedudukan istimewa",
      ],
      highlightLabel: "Analisis Kata Kunci",
      highlightText: "3/4 fakta utama sepadan · Anggaran 3/4 markah (0 token).",
    },
  },
  {
    id: "tutor-ilmu",
    tabTitle: "Tutor AI ILMU Berperingkat",
    tabSubtitle: "Petunjuk 3 Tahap & Semak AI",
    cardTitle: "Tutor AI ILMU Berperingkat",
    previewHeader: "Petunjuk & Semakan Mendalam",
    previewCode: "ILMU API · 3 Tahap",
    bullets: [
      "3 tahap petunjuk progresif tanpa terus bocor jawapan",
      "Semakan AI berdasarkan draf jawapan & rubrik peperiksaan",
      "Bahasa Melayu & English selaras keperluan kertas SPM",
      "Penjejakan penggunaan token & had sesi terbina dalam",
    ],
    ctaLabel: "Cuba Tutor AI ILMU",
    ctaHref: "/practice/sains",
    icon: Sparkles,
    iconBg: "bg-violet-100",
    iconColor: "text-violet-600",
    pills: [
      "Tahap 1: Konsep",
      "Tahap 2: Rangka",
      "Tahap 3: Semak",
      "Semak AI",
      "BM 1103",
      "BI 1119",
    ],
    previewBody: {
      badge: "Petunjuk Tahap 2 / 3",
      promptTitle: "Langkah Membina Jawapan KBAT Sains",
      lines: [
        "1. Kenal pasti pemboleh ubah dimanipulasi daripada graf.",
        "2. Kaitkan kadar tindak balas dengan luas permukaan terdedah.",
      ],
      highlightLabel: "Maklum Balas AI",
      highlightText: "Jawapan jelas, nyatakan perbandingan kuantitatif untuk markah penuh.",
    },
  },
  {
    id: "katex-stimulus",
    tabTitle: "Notasi KaTeX & Stimulus",
    tabSubtitle: "Rumus Matematik, Jadual & Grafik",
    cardTitle: "Notasi KaTeX & Stimulus",
    previewHeader: "Matematik & Sains KSSM",
    previewCode: "1449 & 1511 · KSSM",
    bullets: [
      "Paparan rumus algebra, indeks & kebarangkalian dengan KaTeX",
      "Soalan dwibahasa & penyampaian stimulus tersusun kemas",
      "Tapisan pantas mengikut tahun (2021–2024) dan Kertas 1 / 2",
      "Fokus latihan pantas tanpa log masuk atau gangguan",
    ],
    ctaLabel: "Latih Matematik SPM",
    ctaHref: "/practice/matematik",
    icon: Calculator,
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    pills: [
      "Matematik K1",
      "Matematik K2",
      "Sains K1",
      "Sains K2",
      "2021 – 2024",
      "KSSM",
    ],
    previewBody: {
      badge: "Matematik 1449/2 · KSSM",
      promptTitle: "Kecerunan & Persamaan Garis Lurus",
      lines: [
        "Diberi garis lurus melalui titik P(2, 5) dengan kecerunan m = -3.",
        "Tentukan pintasan-y bagi garis lurus tersebut menggunakan y = mx + c.",
      ],
      highlightLabel: "Langkah Penyelesaian",
      highlightText: "5 = (-3)(2) + c  ->  c = 11  ->  y = -3x + 11",
    },
  },
];

export function ResourceShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = RESOURCES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + RESOURCES.length) % RESOURCES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % RESOURCES.length);
  };

  return (
    <section className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Sumber Ulang Kaji SPM Anda
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Kertas Tahun Lepas KSSM (2021 – 2024), Semakan Skema &amp; Tutor AI ILMU
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Left Interactive Preview Card */}
        <div className="rounded-3xl border border-sky-100 bg-gradient-to-br from-sky-50/90 via-white to-indigo-50/80 p-5 shadow-sm sm:p-7">
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            {/* Mock Sheet + Subject Pill Column */}
            <div className="space-y-3">
              <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_128px]">
                <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <span className="text-xs font-bold text-slate-900">
                      {active.previewHeader}
                    </span>
                    <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                      {active.previewCode}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                      {active.previewBody.badge}
                    </span>
                    <p className="text-xs font-semibold text-slate-900">
                      {active.previewBody.promptTitle}
                    </p>
                    <div className="space-y-1.5 rounded-xl bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-600">
                      {active.previewBody.lines.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                        {active.previewBody.highlightLabel}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-emerald-950">
                        {active.previewBody.highlightText}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Vertical Module Badges */}
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-1">
                  {active.pills.map((pill, idx) => (
                    <div
                      key={pill}
                      className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                        idx === 0
                          ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                          : "border-slate-200 bg-white text-slate-700"
                      }`}
                    >
                      {pill}
                    </div>
                  ))}
                </div>
              </div>

              {/* Preview pagination bar */}
              <div className="flex items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Paparan sebelum"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:bg-slate-50 hover:text-slate-900"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-0.5 text-xs font-medium text-slate-600">
                  Paparan {activeIndex + 1} / {RESOURCES.length}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Paparan seterusnya"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:bg-slate-50 hover:text-slate-900"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Feature Description & CTA */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-slate-900">
                {active.cardTitle}
              </h3>

              <ul className="space-y-2.5">
                {active.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2.5 text-sm text-slate-700"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-1">
                <Link
                  href={active.ctaHref}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <span>{active.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Right Feature Selector Stack */}
        <div className="relative pt-2 lg:pt-0">
          {/* Playful graduation mascot badge echoing the reference layout */}
          <div
            aria-hidden="true"
            className="mx-auto mb-2 hidden h-11 w-11 items-center justify-center rounded-2xl bg-amber-100/90 shadow-xs lg:flex"
          >
            <svg viewBox="0 0 40 40" className="h-8 w-8">
              <polygon points="20,6 36,13 20,20 4,13" fill="#1e293b" />
              <rect x="13" y="16" width="14" height="5" rx="2" fill="#334155" />
              <circle cx="20" cy="27" r="7.5" fill="#fde047" />
              <circle cx="17.5" cy="26" r="1.2" fill="#0f172a" />
              <circle cx="22.5" cy="26" r="1.2" fill="#0f172a" />
              <path
                d="M17.5 29.5 Q20 31.5 22.5 29.5"
                stroke="#0f172a"
                strokeWidth="1.3"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm">
            {RESOURCES.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? "border-sky-200 bg-sky-50/90 shadow-xs"
                      : "border-transparent bg-white hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.iconBg} ${item.iconColor}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-900">
                      {item.tabTitle}
                    </span>
                    <span className="block truncate text-xs text-slate-500">
                      {item.tabSubtitle}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
