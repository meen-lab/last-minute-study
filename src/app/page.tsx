import { GraduationCap, Sparkles } from "lucide-react";
import { SubjectCard } from "@/components/SubjectCard";
import { getAllSubjectSummaries } from "@/lib/questions";

export default function HomePage() {
  const subjects = getAllSubjectSummaries();
  const totalQuestions = subjects.reduce(
    (sum, item) => sum + item.questionCount,
    0
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Hero Section */}
      <header className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-3 py-1 text-xs font-bold text-white">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            SPM Past-Year Study Platform
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-900">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Petunjuk AI Berperingkat (Hint 1 → 2 → 3)
          </span>
        </div>

        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          Ulang Kaji Soalan SPM (2020 – 2024) dengan Skema Pemarkahan &amp; Tutor AI
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
          Pilih salah satu daripada 5 subjek teras di bawah untuk berlatih
          Kertas 1 (Objektif) dan Kertas 2 (Struktur) dalam Mod Latihan atau
          Mod Peperiksaan, lengkap dengan notasi KaTeX dan skema pemarkahan
          rasmi (K1/N1/F/H/C).
        </p>

        <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold text-slate-700">
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            {subjects.length} Subjek Teras SPM
          </span>
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            Tahun 2020 – 2024 ({totalQuestions} Soalan)
          </span>
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            Kertas 1 &amp; Kertas 2
          </span>
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            Akses Terus Tanpa Akaun
          </span>
        </div>
      </header>

      {/* Subject Grid */}
      <section aria-label="Senarai Subjek Teras SPM" className="mt-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <SubjectCard key={subject.slug} subject={subject} />
          ))}
        </div>
      </section>
    </div>
  );
}
