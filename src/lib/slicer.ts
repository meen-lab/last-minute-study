import type {
  LpmBiSectionGroup,
  LpmHadPerkataan,
  LpmMatchedAnswer,
  LpmPracticeQuestion,
  LpmRawQuestion,
} from "./lpm-types";
import type {
  MarkingStep,
  MediaAsset,
  Question,
  QuestionOption,
  QuestionStimulus,
} from "./types";

export type SlicedMediaAsset = Omit<MediaAsset, "url">;

export interface SlicedSubQuestion {
  label: string;
  text: string;
  marks: number;
  media_assets?: SlicedMediaAsset[];
  marking_scheme?: MarkingStep[];
}

export interface AIQuestionContext {
  metadata: {
    subject: string;
    paper: number;
    section?: string;
    question_number: number;
    topic: string;
    subtopic: string;
    difficulty: string;
    language: string;
  };
  content: {
    question_type: "MCQ" | "STRUCTURED";
    stimulus?: QuestionStimulus;
    stem_text: string;
    media_assets: SlicedMediaAsset[];
    options: QuestionOption[];
    sub_questions: SlicedSubQuestion[];
  };
  solution: {
    total_marks: number;
    marking_scheme: MarkingStep[];
    ai_hint_context: {
      key_concept: string;
      common_mistake: string;
    };
  };
}

export interface LpmAIQuestionContext {
  metadata: {
    subject: string;
    paper_name: string;
    bahagian: string;
    tajuk?: string;
    markah: number;
    had_perkataan?: LpmHadPerkataan;
    language: string;
  };
  question: LpmRawQuestion;
  section_group?: LpmBiSectionGroup;
  guidance: {
    arahan_cadangan?: string;
    fokus?: string;
    isi_dalam_petikan?: string[];
    isi_headings?: string[];
    sub_question_guides?: Array<{
      subnombor: string;
      tajuk?: string;
      isi_cukup?: string;
      catatan?: string;
    }>;
    error_count_targets?: Array<{
      label: string;
      markah_maksimum: number;
      error_words_to_spot: string[];
    }>;
    rumusan_fokus_titles?: string[];
    writing_notes?: string[];
    math_first_steps?: string[];
    sejarah_guides?: Array<{
      subnombor: string;
      rujukan?: string;
      arahan_pemarkahan?: string;
      topic_titles?: string[];
    }>;
  };
}

function stripMediaAssetUrls(assets?: MediaAsset[]): SlicedMediaAsset[] {
  if (!assets || assets.length === 0) {
    return [];
  }
  return assets.map((asset) => {
    const copy: MediaAsset = { ...asset };
    delete copy.url;
    return copy;
  });
}

/**
 * Strips sensitive/identifying fields (`correct_option`, `year`, `subject_code`,
 * `question_id`, and `media_assets` URLs) before passing question context to an AI model.
 */
export function sliceQuestionForAI(question: Question): AIQuestionContext {
  return {
    metadata: {
      subject: question.metadata.subject,
      paper: question.metadata.paper,
      ...(question.metadata.section
        ? { section: question.metadata.section }
        : {}),
      question_number: question.metadata.question_number,
      topic: question.metadata.topic,
      subtopic: question.metadata.subtopic,
      difficulty: question.metadata.difficulty,
      language: question.metadata.language,
    },
    content: {
      question_type: question.content.question_type,
      ...(question.content.stimulus
        ? { stimulus: structuredClone(question.content.stimulus) }
        : {}),
      stem_text: question.content.stem_text,
      media_assets: stripMediaAssetUrls(question.content.media_assets),
      options: question.content.options.map((opt) => ({ ...opt })),
      sub_questions: question.content.sub_questions.map((sub) => ({
        label: sub.label,
        text: sub.text,
        marks: sub.marks,
        ...(sub.media_assets
          ? { media_assets: stripMediaAssetUrls(sub.media_assets) }
          : {}),
        ...(sub.marking_scheme
          ? { marking_scheme: sub.marking_scheme.map((step) => ({ ...step })) }
          : {}),
      })),
    },
    solution: {
      total_marks: question.solution.total_marks,
      marking_scheme: question.solution.marking_scheme.map((step) => ({
        ...step,
      })),
      ai_hint_context: {
        key_concept: question.solution.ai_hint_context.key_concept,
        common_mistake: question.solution.ai_hint_context.common_mistake,
      },
    },
  };
}

/**
 * Slices an LPM paper question + optional answer scheme for AI hints:
 * removes `tahun`, `kod_kertas`, `question_id`, and full copy-paste answers
 * (`pendahuluan`, `kesimpulan`, `huraian`, corrected words, and sample sentences).
 */
export function sliceLpmQuestionForAI(
  item: LpmPracticeQuestion,
  matchedAnswer: LpmMatchedAnswer | null
): LpmAIQuestionContext {
  const guidance: LpmAIQuestionContext["guidance"] = {};

  if (matchedAnswer?.kind === "k1_essay") {
    guidance.arahan_cadangan = matchedAnswer.scheme.arahan_cadangan;
    if (matchedAnswer.scheme.isi_dalam_petikan) {
      guidance.isi_dalam_petikan = [...matchedAnswer.scheme.isi_dalam_petikan];
    }
    guidance.isi_headings = matchedAnswer.scheme.isi_isi_penting.map(
      (p) => p.isi
    );
  } else if (matchedAnswer?.kind === "k2_question") {
    guidance.fokus = matchedAnswer.scheme.fokus;
    if (matchedAnswer.scheme.pecahan_soalan) {
      guidance.sub_question_guides = matchedAnswer.scheme.pecahan_soalan.map(
        (sub) => ({
          subnombor: sub.subnombor,
          tajuk: sub.tajuk,
          isi_cukup: sub.isi_cukup,
          catatan: sub.catatan,
        })
      );
    }
    if (matchedAnswer.scheme.bahan) {
      guidance.error_count_targets = matchedAnswer.scheme.bahan.map((b) => ({
        label: b.label,
        markah_maksimum: b.markah_maksimum,
        error_words_to_spot: b.pembetulan.map((fix) => fix.salah),
      }));
    }
    if (matchedAnswer.scheme.isi_isi_penting) {
      guidance.rumusan_fokus_titles = matchedAnswer.scheme.isi_isi_penting.map(
        (f) => f.fokus
      );
    }
  } else if (matchedAnswer?.kind === "bi_p2_writing") {
    if (item.question.nota_isi) {
      guidance.writing_notes = [...item.question.nota_isi];
    } else if (
      item.question.bahan_rangsangan &&
      "soalan_panduan" in item.question.bahan_rangsangan &&
      item.question.bahan_rangsangan.soalan_panduan
    ) {
      guidance.writing_notes = [
        ...item.question.bahan_rangsangan.soalan_panduan,
      ];
    }
  } else if (matchedAnswer?.kind === "math_p1_item") {
    if (
      matchedAnswer.scheme.jalan_kerja &&
      matchedAnswer.scheme.jalan_kerja.length > 0
    ) {
      guidance.math_first_steps = matchedAnswer.scheme.jalan_kerja.slice(0, 1);
    }
  } else if (matchedAnswer?.kind === "math_k2_question") {
    const openingSteps: string[] = [];
    if (matchedAnswer.scheme.kaedah?.[0]?.langkah?.[0]) {
      openingSteps.push(matchedAnswer.scheme.kaedah[0].langkah[0].teks);
    } else if (matchedAnswer.scheme.langkah?.[0]) {
      openingSteps.push(matchedAnswer.scheme.langkah[0].teks);
    }
    if (matchedAnswer.scheme.pecahan_soalan) {
      for (const sub of matchedAnswer.scheme.pecahan_soalan) {
        if (sub.langkah?.[0]) {
          openingSteps.push(`${sub.subnombor}: ${sub.langkah[0].teks}`);
        }
        if (sub.pecahan_kecil) {
          for (const child of sub.pecahan_kecil) {
            if (child.langkah?.[0]) {
              openingSteps.push(
                `${sub.subnombor}${child.subnombor}: ${child.langkah[0].teks}`
              );
            }
          }
        }
      }
    }
    if (openingSteps.length > 0) {
      guidance.math_first_steps = openingSteps;
    }
  } else if (
    matchedAnswer?.kind === "sejarah_k2_question" ||
    matchedAnswer?.kind === "sains_k2_question"
  ) {
    guidance.sejarah_guides = matchedAnswer.scheme.pecahan_soalan.map((sub) => ({
      subnombor: sub.subnombor,
      rujukan: sub.rujukan,
      arahan_pemarkahan: sub.arahan_pemarkahan,
      topic_titles: sub.kumpulan_isi?.map((g) => g.tajuk),
    }));
  }

  return {
    metadata: {
      subject: item.paper_meta.mata_pelajaran,
      paper_name: item.paper_meta.kertas,
      bahagian: item.section_meta.bahagian,
      tajuk: item.section_meta.tajuk,
      markah: item.question.markah ?? item.section_meta.markah,
      had_perkataan: item.section_meta.had_perkataan,
      language: item.paper_meta.language,
    },
    question: structuredClone(item.question),
    ...(item.section_group
      ? { section_group: structuredClone(item.section_group) }
      : {}),
    guidance,
  };
}
