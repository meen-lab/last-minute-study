import fs from "fs";
import path from "path";
import { SUBJECTS, getSubjectBySlug } from "./subjects";
import type {
  LpmBiSectionGroup,
  LpmBilingualText,
  LpmMathOptionValue,
  LpmPaperDocument,
  LpmPracticeQuestion,
  LpmRawSection,
} from "./lpm-types";
import type { Question, SubjectConfig, SubjectSummary } from "./types";

const QUESTIONS_DIR = path.join(process.cwd(), "data", "questions");

export type SubjectPracticeData =
  | {
      kind: "standard";
      subject: SubjectConfig;
      questions: Question[];
    }
  | {
      kind: "lpm";
      subject: SubjectConfig;
      questions: LpmPracticeQuestion[];
    };

function isLpmPaperArray(data: unknown): data is LpmPaperDocument[] {
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    typeof data[0] === "object" &&
    data[0] !== null &&
    "kod_kertas" in data[0] &&
    ("bahagian" in data[0] || "soalan" in data[0])
  );
}

function parsePaperNumber(paper: LpmPaperDocument): number {
  const codeSuffix = paper.kod_kertas.split("/")[1];
  const parsedFromCode = Number(codeSuffix);
  if (parsedFromCode === 1 || parsedFromCode === 2) {
    return parsedFromCode;
  }
  const match = paper.kertas.match(/\d+/);
  return match ? Number(match[0]) : 1;
}

function toPlainString(val?: LpmBilingualText): string {
  if (!val) {
    return "";
  }
  return typeof val === "string" ? val : val.en || val.bm;
}

function toPlainOptions(
  pilihan?: Record<string, LpmMathOptionValue>
): Record<string, string> {
  if (!pilihan) {
    return {};
  }
  const result: Record<string, string> = {};
  for (const [key, val] of Object.entries(pilihan)) {
    if (typeof val === "string") {
      result[key] = val;
    } else if (val && typeof val === "object" && "en" in val && "bm" in val) {
      const bi = val as { bm: string; en: string };
      result[key] = bi.en || bi.bm;
    }
  }
  return result;
}

function buildBiSectionGroup(
  section: LpmRawSection
): LpmBiSectionGroup | null {
  if (section.contoh && section.petikan && section.soalan) {
    return {
      kind: "cloze_mcq",
      tajuk_petikan: section.tajuk_petikan,
      petikan: section.petikan,
      contoh: section.contoh,
      soalan: section.soalan.map((q) => ({
        nombor: q.nombor,
        pilihan: toPlainOptions(q.pilihan),
      })),
    };
  }

  if (section.petikan && section.soalan && !section.contoh) {
    return {
      kind: "reading_mcq",
      petikan: section.petikan,
      penanda_baris: section.penanda_baris,
      soalan: section.soalan.map((q) => ({
        nombor: q.nombor,
        soalan: toPlainString(q.soalan),
        pilihan: toPlainOptions(q.pilihan),
      })),
    };
  }

  if (section.petikan && section.pilihan_ayat && section.nombor_soalan) {
    return {
      kind: "gapped_text",
      tajuk_petikan: section.tajuk_petikan,
      petikan: section.petikan,
      pilihan_ayat: section.pilihan_ayat,
      nombor_soalan: section.nombor_soalan,
    };
  }

  if (section.teks && section.kumpulan_soalan) {
    return {
      kind: "matching_and_summary",
      tajuk_teks: section.tajuk_teks,
      teks: section.teks,
      kumpulan_soalan: section.kumpulan_soalan,
    };
  }

  return null;
}

function flattenLpmPapers(
  papers: LpmPaperDocument[],
  language: "ms" | "en"
): LpmPracticeQuestion[] {
  const items: LpmPracticeQuestion[] = [];
  const sortedPapers = [...papers].sort((a, b) => {
    if (b.tahun !== a.tahun) {
      return b.tahun - a.tahun;
    }
    return parsePaperNumber(a) - parsePaperNumber(b);
  });

  for (const paper of sortedPapers) {
    const paperNumber = parsePaperNumber(paper);
    const safeCode = paper.kod_kertas.replace(/\//g, "-");
    const sections =
      paper.bahagian && paper.bahagian.length > 0
        ? paper.bahagian
        : paper.soalan
        ? [
            {
              bahagian: "Objektif",
              markah: paper.bilangan_soalan ?? paper.soalan.length,
              arahan: paper.arahan,
              bilangan_soalan: paper.bilangan_soalan ?? paper.soalan.length,
              soalan: paper.soalan,
            },
          ]
        : [];

    const isBilingual = sections.some((sec) =>
      (sec.soalan ?? []).some(
        (q) =>
          (typeof q.soalan === "object" && q.soalan !== null) ||
          (typeof q.konteks === "object" && q.konteks !== null)
      )
    );

    for (const section of sections) {
      const sectionMeta = {
        bahagian: section.bahagian,
        tajuk: section.tajuk,
        markah: section.markah,
        arahan: section.arahan,
        bilangan_soalan: section.bilangan_soalan,
        soalan_wajib_dijawab: section.soalan_wajib_dijawab,
        had_perkataan: section.had_perkataan,
        arahan_panjang: section.arahan_panjang,
      };
      const paperMeta = {
        peperiksaan: paper.peperiksaan,
        tahun: paper.tahun,
        sesi: paper.sesi,
        mata_pelajaran: paper.mata_pelajaran,
        kod_kertas: paper.kod_kertas,
        kertas: paper.kertas,
        paper_number: paperNumber,
        masa: paper.masa,
        hak_cipta: paper.hak_cipta,
        arahan_am: paper.arahan_am ?? [],
        language,
        isBilingual,
      };

      const biGroup = buildBiSectionGroup(section);
      if (biGroup) {
        const partSlug = section.bahagian.replace(/\s+/g, "-");
        const firstNum =
          biGroup.kind === "cloze_mcq" || biGroup.kind === "reading_mcq"
            ? biGroup.soalan[0]?.nombor ?? 1
            : biGroup.kind === "gapped_text"
            ? biGroup.nombor_soalan[0] ?? 1
            : 33;

        items.push({
          question_id: `${paper.tahun}_${safeCode}_${partSlug}_GROUP`,
          paper_meta: paperMeta,
          section_meta: sectionMeta,
          question: {
            nombor: firstNum,
            markah: section.markah,
            arahan: section.arahan,
          },
          section_group: biGroup,
        });
        continue;
      }

      for (const q of section.soalan ?? []) {
        const partSlug = section.bahagian.replace(/\s+/g, "-");
        const questionId = `${paper.tahun}_${safeCode}_${partSlug}_Q${q.nombor}`;
        items.push({
          question_id: questionId,
          paper_meta: paperMeta,
          section_meta: sectionMeta,
          question: q,
        });
      }
    }
  }

  return items;
}

export function loadRawFile(fileName: string): unknown {
  const filePath = path.join(QUESTIONS_DIR, fileName);
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw) as unknown;
}

export function loadQuestionsForFile(fileName: string): Question[] {
  const parsed = loadRawFile(fileName);
  if (isLpmPaperArray(parsed)) {
    return [];
  }
  return parsed as Question[];
}

export function getSubjectPracticeData(slug: string): SubjectPracticeData | null {
  const subject = getSubjectBySlug(slug);
  if (!subject) {
    return null;
  }
  const parsed = loadRawFile(subject.fileName);

  if (isLpmPaperArray(parsed)) {
    return {
      kind: "lpm",
      subject,
      questions: flattenLpmPapers(parsed, subject.language),
    };
  }

  const questions = (parsed as Question[]).sort((a, b) => {
    if (b.metadata.year !== a.metadata.year) {
      return b.metadata.year - a.metadata.year;
    }
    return a.metadata.paper - b.metadata.paper;
  });

  return {
    kind: "standard",
    subject,
    questions,
  };
}

export function getAllSubjectSummaries(): SubjectSummary[] {
  return SUBJECTS.map((subject) => {
    const parsed = loadRawFile(subject.fileName);

    if (isLpmPaperArray(parsed)) {
      const flattened = flattenLpmPapers(parsed, subject.language);
      const years = Array.from(
        new Set(flattened.map((item) => item.paper_meta.tahun))
      ).sort((a, b) => a - b);
      const papers = Array.from(
        new Set(flattened.map((item) => item.paper_meta.paper_number))
      ).sort((a, b) => a - b);
      const paper1Count = flattened.filter(
        (item) => item.paper_meta.paper_number === 1
      ).length;
      const paper2Count = flattened.filter(
        (item) => item.paper_meta.paper_number === 2
      ).length;

      return {
        ...subject,
        questionCount: flattened.length,
        paper1Count,
        paper2Count,
        years,
        papers,
        questionIndex: flattened.map((item) => ({
          year: item.paper_meta.tahun,
          paper: item.paper_meta.paper_number,
        })),
      };
    }

    const questions = parsed as Question[];
    const years = Array.from(
      new Set(questions.map((q) => q.metadata.year))
    ).sort((a, b) => a - b);
    const papers = Array.from(
      new Set(questions.map((q) => q.metadata.paper))
    ).sort((a, b) => a - b);
    const paper1Count = questions.filter((q) => q.metadata.paper === 1).length;
    const paper2Count = questions.filter((q) => q.metadata.paper === 2).length;

    return {
      ...subject,
      questionCount: questions.length,
      paper1Count,
      paper2Count,
      years,
      papers,
      questionIndex: questions.map((q) => ({
        year: q.metadata.year,
        paper: q.metadata.paper,
      })),
    };
  });
}

export function findQuestionById(questionId: string): Question | null {
  for (const subject of SUBJECTS) {
    const parsed = loadRawFile(subject.fileName);
    if (isLpmPaperArray(parsed)) {
      continue;
    }
    const questions = parsed as Question[];
    const match = questions.find((q) => q.question_id === questionId);
    if (match) {
      return match;
    }
  }
  return null;
}

export function findLpmQuestionById(
  questionId: string
): LpmPracticeQuestion | null {
  for (const subject of SUBJECTS) {
    const parsed = loadRawFile(subject.fileName);
    if (!isLpmPaperArray(parsed)) {
      continue;
    }
    const items = flattenLpmPapers(parsed, subject.language);
    const match = items.find((item) => item.question_id === questionId);
    if (match) {
      return match;
    }
  }
  return null;
}
