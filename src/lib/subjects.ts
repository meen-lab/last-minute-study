import type { SubjectConfig } from "./types";

export const SUBJECTS: SubjectConfig[] = [
  {
    slug: "matematik",
    fileName: "matematik.json",
    name: "Matematik",
    code: "1449",
    language: "ms",
    description: "Fungsi kuadratik, garis lurus, algebra & pengiraan berpandukan skema K1/N1.",
    accent: "indigo",
  },
  {
    slug: "sains",
    fileName: "sains.json",
    name: "Sains",
    code: "1511",
    language: "ms",
    description: "Nutrisi, daya dan gerakan, serta konsep eksperimen teras SPM.",
    accent: "emerald",
  },
  {
    slug: "sejarah",
    fileName: "sejarah.json",
    name: "Sejarah",
    code: "1249",
    language: "ms",
    description: "Perlembagaan 1957, Pembentukan Malaysia & teknik jawapan fakta-huraian.",
    accent: "amber",
  },
  {
    slug: "bahasa-melayu",
    fileName: "bahasa_melayu.json",
    name: "Bahasa Melayu",
    code: "1103",
    language: "ms",
    description: "Tatabahasa, morfologi, pemahaman petikan & soalan KBAT.",
    accent: "rose",
  },
  {
    slug: "bahasa-inggeris",
    fileName: "bahasa_inggeris.json",
    name: "Bahasa Inggeris",
    code: "1119",
    language: "en",
    description: "Grammar, reading comprehension, inference & structured responses.",
    accent: "sky",
  },
];

export function getSubjectBySlug(slug: string): SubjectConfig | undefined {
  const normalized = slug.toLowerCase();
  return SUBJECTS.find(
    (subject) =>
      subject.slug === normalized ||
      subject.slug.replace(/-/g, "_") === normalized
  );
}
