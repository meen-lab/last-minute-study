export interface MediaAsset {
  type?: string;
  url?: string;
  caption?: string;
  alt?: string;
  [key: string]: unknown;
}

export interface PassageStimulus {
  type: "passage";
  title?: string;
  text: string;
  source?: string;
}

export interface TableStimulus {
  type: "table";
  title?: string;
  headers?: string[];
  rows?: string[][];
  html?: string;
  caption?: string;
}

export type QuestionStimulus = PassageStimulus | TableStimulus;

export interface QuestionOption {
  label: string;
  text: string;
}

export interface MarkingStep {
  step: number;
  mark_type: string;
  description: string;
  expression: string;
}

export interface SubQuestion {
  label: string;
  text: string;
  marks: number;
  media_assets?: MediaAsset[];
  marking_scheme?: MarkingStep[];
}

export interface QuestionMetadata {
  year: number;
  subject: string;
  subject_code: string;
  paper: number;
  section?: string;
  question_number: number;
  topic: string;
  subtopic: string;
  difficulty: string;
  language: "ms" | "en" | string;
}

export interface QuestionContent {
  question_type: "MCQ" | "STRUCTURED";
  stimulus?: QuestionStimulus;
  stem_text: string;
  media_assets: MediaAsset[];
  options: QuestionOption[];
  sub_questions: SubQuestion[];
}

export interface QuestionSolution {
  correct_option: string | null;
  total_marks: number;
  marking_scheme: MarkingStep[];
  ai_hint_context: {
    key_concept: string;
    common_mistake: string;
  };
}

export interface Question {
  question_id: string;
  metadata: QuestionMetadata;
  content: QuestionContent;
  solution: QuestionSolution;
}

export type SubjectAccent = "indigo" | "emerald" | "amber" | "rose" | "sky";

export interface SubjectConfig {
  slug: string;
  fileName: string;
  name: string;
  code: string;
  language: "ms" | "en";
  description: string;
  accent: SubjectAccent;
}

export interface QuestionIndexItem {
  year: number;
  paper: number;
}

export interface SubjectSummary extends SubjectConfig {
  questionCount: number;
  paper1Count: number;
  paper2Count: number;
  years: number[];
  papers: number[];
  questionIndex: QuestionIndexItem[];
}

export interface HintMessage {
  role: "user" | "assistant";
  content: string;
}

export interface RateLimitStatus {
  limit: number;
  used: number;
  remaining: number;
  resetAt: number;
}

export interface TokenUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}
