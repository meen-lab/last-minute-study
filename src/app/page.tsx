import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getAllSubjectSummaries } from "@/lib/questions";
import { ResourceShowcase } from "@/components/ResourceShowcase";
import { SubjectCard } from "@/components/SubjectCard";

export default async function HomePage() {
  const summaries = await getAllSubjectSummaries();
  const totalQuestions = summaries.reduce(
    (sum, item) => sum + item.questionCount,
    0,
  );

  return (
    <main className="min-h-screen">
      {/* Vibrant Gradient Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-r from-sky-500 via-blue-600 to-violet-600 text-white">
        {/* Soft background glow accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-fuchsia-400/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-6 sm:px-8 sm:pb-16 sm:pt-8">
          {/* Top Hero Utility Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20 text-white backdrop-blur">
                <GraduationCap className="h-4 w-4" />
              </span>
              <span className="text-sm font-bold tracking-tight text-white">
                SPM Study Lab
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-200" />
                Akses Terbuka · Tanpa Log Masuk
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-yellow-200" />
                Format KSSM 2021 – 2024
              </span>
            </div>
          </div>

          {/* Hero Two-Column Main Area */}
          <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <div className="space-y-6">
              <div className="space-y-3">
                <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
                  Semua Keperluan{" "}
                  <span className="text-yellow-300">Ulang Kaji SPM</span>
                </h1>
                <p className="max-w-xl text-sm leading-relaxed text-sky-50 sm:text-base">
                  Kertas soalan tahun lepas format KSSM (2021 – 2024), kertas
                  sebenar LPM 2024 Bahasa Melayu &amp; Bahasa Inggeris, semakan
                  skema 0-token, dan petunjuk AI ILMU berperingkat.
                </p>
              </div>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#subjects"
                  className="inline-flex items-center gap-2 rounded-full bg-yellow-300 px-6 py-3 text-sm font-bold text-slate-950 shadow-md transition hover:bg-yellow-200"
                >
                  <span>Mula Berlatih Sekarang</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/practice/bahasa-melayu?year=2024"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/25"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Kertas LPM 2024</span>
                </Link>
              </div>

              {/* Key Metric Counters */}
              <div className="grid max-w-md grid-cols-3 gap-4 border-t border-white/20 pt-5">
                <div>
                  <p className="text-2xl font-extrabold text-white sm:text-3xl">
                    {summaries.length}
                  </p>
                  <p className="text-xs font-medium text-sky-100">
                    Subjek Teras SPM
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-white sm:text-3xl">
                    {totalQuestions}+
                  </p>
                  <p className="text-xs font-medium text-sky-100">
                    Soalan &amp; Tugasan
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-white sm:text-3xl">
                    2021–24
                  </p>
                  <p className="text-xs font-medium text-sky-100">
                    Format KSSM Sahaja
                  </p>
                </div>
              </div>
            </div>

            {/* Right: 3 Fanned Pure-CSS Paper Preview Cards */}
            <div className="relative mx-auto hidden h-[300px] w-full max-w-[460px] lg:block">
              {/* Left Tilted Sheet: Sejarah */}
              <div className="absolute left-0 top-6 w-52 -rotate-6 rounded-2xl border border-white/60 bg-white/95 p-3.5 text-slate-900 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-[11px] font-bold text-slate-800">
                    Sejarah 1249/2
                  </span>
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                    2024
                  </span>
                </div>
                <p className="mt-2 text-[11px] font-semibold text-slate-700">
                  Semakan Kata Kunci Skema
                </p>
                <div className="mt-2 space-y-1.5 text-[10px] text-slate-600">
                  <div className="flex items-center gap-1.5 rounded bg-emerald-50 px-2 py-1 text-emerald-800">
                    <CheckCircle2 className="h-3 w-3 shrink-0" />
                    <span>Majlis Raja-raja ✓</span>
                  </div>
                  <div className="flex items-center gap-1.5 rounded bg-emerald-50 px-2 py-1 text-emerald-800">
                    <CheckCircle2 className="h-3 w-3 shrink-0" />
                    <span>Kedaulatan Undang-undang ✓</span>
                  </div>
                  <div className="rounded bg-slate-100 px-2 py-1 text-slate-600">
                    0 Token AI digunakan
                  </div>
                </div>
              </div>

              {/* Right Tilted Sheet: BI / BM LPM 2024 */}
              <div className="absolute right-0 top-7 w-52 rotate-6 rounded-2xl border border-white/60 bg-white/95 p-3.5 text-slate-900 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-[11px] font-bold text-slate-800">
                    BI 1119/2 · Essay
                  </span>
                  <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800">
                    LPM 2024
                  </span>
                </div>
                <p className="mt-2 text-[11px] font-semibold text-slate-700">
                  Part 1: Email to Ben (80 words)
                </p>
                <div className="mt-2 space-y-1.5 rounded-lg bg-slate-50 p-2 text-[10px] text-slate-600">
                  <p>To: ben@email.com</p>
                  <p>Subject: A new watch</p>
                  <div className="h-1.5 w-full rounded bg-slate-200" />
                  <div className="h-1.5 w-4/5 rounded bg-slate-200" />
                </div>
                <p className="mt-2 text-[10px] font-semibold text-blue-600">
                  Skema &amp; Kiraan Kata Aktif
                </p>
              </div>

              {/* Center Prominent Sheet: Matematik / Sains */}
              <div className="relative z-10 mx-auto w-64 rounded-2xl border border-white bg-white p-4 text-slate-900 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      Matematik 1449/2
                    </p>
                    <p className="text-[10px] text-slate-500">
                      KSSM · Kertas 2 (KBAT)
                    </p>
                  </div>
                  <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    4 Markah
                  </span>
                </div>

                <div className="mt-3 space-y-2.5">
                  <p className="text-xs leading-snug text-slate-700">
                    Selesaikan persamaan kuadratik berikut dan cari punca-punca
                    sebenar:
                  </p>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center font-mono text-xs font-semibold text-slate-900">
                    2x² − 5x − 3 = 0
                  </div>
                  <div className="rounded-xl border border-violet-200 bg-violet-50/80 p-2.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-violet-700">
                      <Sparkles className="h-3 w-3" />
                      <span>Petunjuk AI Tahap 1 / 3</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-violet-950">
                      Faktorkan kepada bentuk (2x + a)(x − b) = 0 dahulu sebelum
                      menyamakan setiap faktor dengan sifar.
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-1 text-[10px] font-semibold text-slate-500">
                    <span>Semakan Skema: Aktif</span>
                    <span className="text-emerald-600">✓ Sedia Dicuba</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto max-w-6xl space-y-14 px-5 py-10 sm:px-8 sm:py-14">
        {/* Interactive Feature Showcase */}
        <ResourceShowcase />

        {/* Subject Grid Section */}
        <section id="subjects" className="scroll-mt-8 space-y-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Pilih Subjek &amp; Kertas Soalan
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Tapis tahun peperiksaan KSSM (2021 – 2024) serta Kertas 1 atau
                Kertas 2 sebelum memulakan latihan.
              </p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
              {summaries.length} Subjek · {totalQuestions} Soalan
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {summaries.map((subject) => (
              <SubjectCard key={subject.slug} subject={subject} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
