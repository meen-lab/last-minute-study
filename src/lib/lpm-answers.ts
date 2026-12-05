import fs from "fs";
import path from "path";
import type {
  LpmAnswerDocument,
  LpmBiObjectiveAnswer,
  LpmBiWritingAnswer,
  LpmEssayAnswer,
  LpmK2QuestionAnswer,
  LpmMatchedAnswer,
  LpmPracticeQuestion,
} from "./lpm-types";

const ANSWERS_DIR = path.join(process.cwd(), "data", "answers");

function loadAllAnswerDocuments(): LpmAnswerDocument[] {
  if (!fs.existsSync(ANSWERS_DIR)) {
    return [];
  }
  const files = fs
    .readdirSync(ANSWERS_DIR)
    .filter((f) => f.endsWith(".json"));
  return files.map((file) => {
    const raw = fs.readFileSync(path.join(ANSWERS_DIR, file), "utf8");
    return JSON.parse(raw) as LpmAnswerDocument;
  });
}

function isBiObjectiveAnswer(obj: unknown): obj is LpmBiObjectiveAnswer {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "jawapan" in obj &&
    typeof (obj as LpmBiObjectiveAnswer).jawapan === "string"
  );
}

function isBiWritingAnswer(obj: unknown): obj is LpmBiWritingAnswer {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "jenis_penulisan" in obj
  );
}

export function findLpmAnswerForPracticeQuestion(
  item: LpmPracticeQuestion
): LpmMatchedAnswer | null {
  const docs = loadAllAnswerDocuments();
  const { tahun, kod_kertas, mata_pelajaran } = item.paper_meta;
  const bahagian = item.section_meta.bahagian;
  const nombor = item.question.nombor;

  for (const doc of docs) {
    if (
      doc.tahun !== tahun ||
      doc.mata_pelajaran.toLowerCase() !== mata_pelajaran.toLowerCase()
    ) {
      continue;
    }

    if (doc.kertas_1 && doc.kertas_1.kod_kertas === kod_kertas) {
      const sec = doc.kertas_1.bahagian.find((b) => b.bahagian === bahagian);
      if (!sec) {
        continue;
      }

      // BI Paper 1 Parts 2-5 grouped sections
      if (item.section_group && sec.soalan) {
        const answers = sec.soalan.filter(isBiObjectiveAnswer);
        return {
          kind: "bi_p1_group",
          bahagian,
          answers,
        };
      }

      if (sec.soalan && sec.soalan.length > 0) {
        const match = sec.soalan.find((s) => s.nombor === nombor);
        if (match) {
          if (isBiObjectiveAnswer(match)) {
            return { kind: "bi_p1_item", scheme: match };
          }
          return { kind: "k1_essay", scheme: match as LpmEssayAnswer };
        }
      } else if (sec.arahan_cadangan && sec.isi_isi_penting) {
        return {
          kind: "k1_essay",
          scheme: {
            nombor,
            halaman: sec.halaman,
            arahan_cadangan: sec.arahan_cadangan,
            pendahuluan: sec.pendahuluan ?? [],
            isi_isi_penting: sec.isi_isi_penting,
            kesimpulan: sec.kesimpulan ?? [],
          },
        };
      }
    }

    if (doc.kertas_2 && doc.kertas_2.kod_kertas === kod_kertas) {
      const sec = doc.kertas_2.bahagian.find((b) => b.bahagian === bahagian);
      if (!sec) {
        continue;
      }
      const match = sec.soalan.find((s) => s.nombor === nombor);
      if (match) {
        if (isBiWritingAnswer(match)) {
          return { kind: "bi_p2_writing", bahagian, scheme: match };
        }
        return {
          kind: "k2_question",
          bahagian,
          scheme: match as LpmK2QuestionAnswer,
        };
      }
    }
  }

  return null;
}
