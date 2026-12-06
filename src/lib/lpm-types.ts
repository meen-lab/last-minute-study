export interface LpmHadPerkataan {
  minimum?: number;
  maksimum?: number;
  anggaran?: number;
}

export interface LpmGraphicElement {
  posisi?: string;
  jenis: string;
  teks?: string[];
  penerangan: string;
}

export interface LpmBahanRangsanganGrafik {
  jenis: "grafik";
  elemen: LpmGraphicElement[];
}

export interface LpmBiStimulus {
  jenis:
    | "ulasan_produk"
    | "pengumuman"
    | "teks_pendek"
    | "dialog_monolog"
    | "berita"
    | "petikan_pendapat"
    | "emel"
    | "notis"
    | "keratan_akhbar"
    | "poster_gambar"
    | "kolaj_poster"
    | "petikan"
    | string;
  tajuk?: string;
  tajuk_utama?: string;
  teks?: string | string[];
  ringkasan?: string;
  penerangan?: LpmBilingualText;
  teks_dalam_gambar?: string[];
  sumber?: string;
  watak?: string;
  pengulas?: string;
  jumlah_ulasan?: number;
  penarafan_bintang?: string;
  produk?: string;
  saiz?: string;
  pengirim?: string;
  soalan_panduan?: string[];
}

export type LpmAnyStimulus = LpmBahanRangsanganGrafik | LpmBiStimulus;

export interface LpmResumeButiran {
  nombor: number;
  tajuk: string;
  teks: string | string[];
}

export interface LpmDialogLine {
  watak: string;
  teks: string;
}

export interface LpmPosterKandungan {
  soalan_promosi?: string[];
  syarat_kelayakan?: string[];
  kelebihan?: string;
  seruan?: string[];
  maklumat_hubungan?: {
    pegawai?: string;
    nombor_telefon?: string;
    laman_sesawang?: string;
  };
}

export interface LpmBahan {
  label?: string;
  halaman?: number;
  markah?: number;
  jenis:
    | "petikan"
    | "grafik"
    | "resume"
    | "drama"
    | "sajak"
    | "poster"
    | "dialog"
    | string;
  tajuk?: string;
  teks?: string | string[];
  sumber?: string;
  kandungan?:
    | {
        pemohon?: { nama: string; alamat: string };
        butiran?: LpmResumeButiran[];
      }
    | LpmPosterKandungan;
  elemen_teks?: string[];
  penerangan_visual?: string;
  korus?: string[];
  latar_dan_arahan?: string[];
  dialog?: LpmDialogLine[];
  rangkap?: string[][];
  pengarang?: string;
  lokasi?: string;
}

export interface LpmNovelOption {
  kod: string;
  judul: string;
  pengarang: string;
}

export type LpmBilingualText = string | { bm: string; en: string };

export interface LpmPernyataanItem {
  label: string;
  bm: string;
  en: string;
}

export type LpmMathOptionValue =
  | LpmBilingualText
  | { w: number[]; p: number[] }
  | { kecerunan: string; pintasan_y: string }
  | { skim_pinjaman: string; penjimatan: string }
  | Record<string, unknown>;

export interface LpmMathRajah {
  label?: string;
  jenis: string;
  penerangan?: LpmBilingualText;
  elemen?: string[];
  pernyataan?: LpmBilingualText;
  paksi_x?: string;
  paksi_y?: string;
  siri?: Array<{ nama: string; penerangan: string }>;
  titik?: Array<[number, number]>;
  bucu?: string[];
  sisi?: Array<{
    dari: string;
    ke: string;
    jarak_km?: number;
    pemberat?: number;
  }>;
  data?: Array<Array<string | number>>;
  skim?: Array<{
    nama_bm: string;
    nama_en: string;
    butiran: Array<{ bm: string; en: string }>;
  }>;
  koordinat?: Record<string, [number, number]>;
  laluan?: unknown;
  bar?: Array<{ titik_tengah: number; kekerapan: number }>;
  set_semesta?: string;
  bilangan_elemen?: Record<string, number>;
  catatan?: string;
  tajuk?: string;
  cabang?: string[];
}

export interface LpmPecahanKecil {
  subnombor: string;
  markah?: number;
  soalan: LpmBilingualText;
}

export interface LpmPecahanSoalan {
  subnombor: string;
  halaman?: number | number[];
  markah: number;
  arahan?: LpmBilingualText;
  arahan_pecahan?: LpmBilingualText;
  teks_pengenalan?: string;
  konteks?: LpmBilingualText;
  bahan_rangsangan?: LpmAnyStimulus;
  petikan?: string | string[];
  sumber?: string;
  senarai_novel?: LpmNovelOption[];
  jadual?: unknown;
  jadual_jawapan?: unknown;
  medan_jawapan?: string[];
  bilangan_jawapan?: number;
  rajah?: LpmMathRajah;
  pecahan_kecil?: LpmPecahanKecil[];
  soalan?: LpmBilingualText;
}

export interface LpmRawQuestion {
  nombor: number;
  halaman?: number | number[];
  markah?: number;
  arahan?: LpmBilingualText;
  arahan_pecahan?: LpmBilingualText;
  teks_pengenalan?: string;
  tugasan?: string;
  arahan_panjang?: string;
  bahan_rangsangan?: LpmAnyStimulus;
  maklumat?: string | string[] | Record<string, string>;
  petikan?: string | string[];
  cakap_ajuk_bergaris?: string[];
  sumber?: string;
  bahan?: LpmBahan[];
  pecahan_soalan?: LpmPecahanSoalan[];
  // BI, Matematik & Sejarah fields
  soalan?: LpmBilingualText;
  pilihan?: Record<string, LpmMathOptionValue>;
  pernyataan?: LpmPernyataanItem[] | Record<string, string>;
  rajah?: LpmMathRajah;
  jadual?: unknown;
  jadual_konteks?: unknown;
  jadual_jawapan?: unknown;
  catatan?: string;
  jenis_penulisan?: string;
  pengenalan?: string;
  format_jawapan?: Record<string, string>;
  konteks?: LpmBilingualText;
  arahan_isi?: string;
  nota_isi?: string[];
  arahan_pembuka?: string;
  ayat_pembuka?: string;
}

export interface LpmBiPart5Text {
  label: string;
  penulis: string;
  teks: string;
}

export interface LpmBiPart5Group {
  jenis: "padanan_perenggan" | "lengkapkan_ringkasan" | string;
  halaman?: number;
  arahan: string;
  soalan?: Array<{ nombor: number; pernyataan: string }>;
  tajuk_ringkasan?: string;
  teks_ringkasan?: string;
  nombor_soalan?: number[];
}

export interface LpmRawSection {
  bahagian: string;
  tajuk?: string;
  halaman?: string | number;
  markah: number;
  arahan?: string;
  bilangan_soalan?: number;
  soalan_wajib_dijawab?: number;
  had_perkataan?: LpmHadPerkataan;
  arahan_panjang?: string;
  soalan?: LpmRawQuestion[];
  // BI Paper 1 Parts 2-5 section-level fields
  tajuk_petikan?: string;
  petikan?: string[];
  contoh?: {
    nombor: number;
    jawapan: string;
    pilihan: Record<string, string>;
  };
  penanda_baris?: Record<string, string>;
  pilihan_ayat?: Record<string, string>;
  nombor_soalan?: number[];
  tajuk_teks?: string;
  teks?: LpmBiPart5Text[];
  kumpulan_soalan?: LpmBiPart5Group[];
}

export interface LpmPaperDocument {
  peperiksaan: string;
  tahun: number;
  sesi?: string;
  mata_pelajaran: string;
  kod_kertas: string;
  kertas: string;
  masa?: string;
  halaman?: string;
  halaman_sumber?: string;
  pihak_berkuasa?: string;
  hak_cipta?: string;
  jumlah_halaman_bercetak?: number;
  jumlah_halaman_tidak_bercetak?: number;
  nota_penerbit?: string;
  arahan_am?: string[];
  arahan?: string;
  bilangan_soalan?: number;
  bahagian?: LpmRawSection[];
  soalan?: LpmRawQuestion[];
}

export type LpmBiSectionGroup =
  | {
      kind: "cloze_mcq";
      tajuk_petikan?: string;
      petikan: string[];
      contoh?: {
        nombor: number;
        jawapan: string;
        pilihan: Record<string, string>;
      };
      soalan: Array<{ nombor: number; pilihan: Record<string, string> }>;
    }
  | {
      kind: "reading_mcq";
      petikan: string[];
      penanda_baris?: Record<string, string>;
      soalan: Array<{
        nombor: number;
        soalan: string;
        pilihan: Record<string, string>;
      }>;
    }
  | {
      kind: "gapped_text";
      tajuk_petikan?: string;
      petikan: string[];
      pilihan_ayat: Record<string, string>;
      nombor_soalan: number[];
    }
  | {
      kind: "matching_and_summary";
      tajuk_teks?: string;
      teks: LpmBiPart5Text[];
      kumpulan_soalan: LpmBiPart5Group[];
    };

export interface LpmPracticeQuestion {
  question_id: string;
  paper_meta: {
    peperiksaan: string;
    tahun: number;
    sesi?: string;
    mata_pelajaran: string;
    kod_kertas: string;
    kertas: string;
    paper_number: number;
    masa?: string;
    hak_cipta?: string;
    arahan_am: string[];
    language: "ms" | "en";
    isBilingual?: boolean;
  };
  section_meta: {
    bahagian: string;
    tajuk?: string;
    markah: number;
    arahan?: string;
    bilangan_soalan?: number;
    soalan_wajib_dijawab?: number;
    had_perkataan?: LpmHadPerkataan;
    arahan_panjang?: string;
  };
  question: LpmRawQuestion;
  section_group?: LpmBiSectionGroup;
}

// --- Answer Scheme Types ---

export interface LpmEssayIsiPoint {
  nombor: number;
  isi: string;
  huraian: string[];
}

export interface LpmEssayAnswer {
  nombor?: number;
  halaman?: string;
  arahan_cadangan: string;
  isi_dalam_petikan?: string[];
  isi_tambahan?: string[];
  pendahuluan: string[];
  isi_isi_penting: LpmEssayIsiPoint[];
  kesimpulan: string[];
}

export interface LpmMorfologiItem {
  perkataan: string;
  maksud: string;
  markah_maksud: number;
  ayat_contoh: string;
  markah_ayat: number;
}

export interface LpmSintaksisItem {
  bil: number;
  ayat: string;
  markah: number;
}

export interface LpmPenyuntinganFix {
  bil: number;
  salah: string;
  betul: string;
  markah: number;
}

export interface LpmPenyuntinganBahan {
  label: string;
  halaman?: string;
  markah_maksimum: number;
  pembetulan: LpmPenyuntinganFix[];
}

export interface LpmPeribahasaItem {
  bil: number;
  peribahasa: string;
  markah_peribahasa: number;
  peribahasa_berlawanan: string;
  markah_berlawanan: number;
}

export interface LpmIsiPoint {
  kod: string;
  jawapan: string;
  rujukan_puisi?: string;
  markah: number;
}

export interface LpmNovelEventAnswer {
  peristiwa: string;
  huraian: string;
  markah: number;
}

export interface LpmNovelAnswer {
  kod: string;
  judul: string;
  pengarang: string;
  jawapan: LpmNovelEventAnswer[];
}

export interface LpmPecahanAnswer {
  subnombor: string;
  halaman?: string;
  tajuk?: string;
  isi_cukup?: string;
  catatan?: string;
  markah_maksimum: number;
  isi?: LpmIsiPoint[];
  isi_mengikut_bahan?: Array<{
    bahan: string;
    isi: LpmIsiPoint[];
  }>;
  novel?: LpmNovelAnswer[];
}

export interface LpmRumusanLine {
  kod: string;
  teks: string;
  markah: number;
}

export interface LpmRumusanFokus {
  fokus: string;
  bahan: Array<{
    bahan: string;
    isi: LpmRumusanLine[];
  }>;
}

export interface LpmK2QuestionAnswer {
  nombor: number;
  fokus?: string;
  halaman?: string;
  markah_maksimum?: number;
  jawapan?:
    | LpmMorfologiItem[]
    | LpmSintaksisItem[]
    | LpmPeribahasaItem[]
    | string;
  bahan?: LpmPenyuntinganBahan[];
  pecahan_soalan?: LpmPecahanAnswer[];
  pendahuluan?: LpmRumusanLine[];
  isi_isi_penting?: LpmRumusanFokus[];
  kesimpulan?: LpmRumusanLine[];
}

export interface LpmBiObjectiveAnswer {
  nombor: number;
  halaman?: string;
  jawapan: string;
  remark?: string;
}

export interface LpmBiWritingAnswer {
  nombor: number;
  halaman?: string;
  jenis_penulisan: string;
  to?: string;
  subject?: string;
  salam_pembuka?: string;
  salam_penutup?: string;
  pengirim?: string;
  tajuk?: string;
  title?: string;
  perenggan?: string[];
  bahagian_laporan?: Array<{ subtajuk: string; teks: string }>;
  disediakan_oleh?: {
    penutup: string;
    nama: string;
    jawatan: string;
    sekolah: string;
  };
}

export interface LpmMathStep {
  teks: string;
  markah?: number;
  rajah?: LpmMathRajah;
}

export interface LpmMathP1Answer {
  nombor: number;
  halaman?: string | string[];
  jawapan: string;
  jalan_kerja?: string[];
  huraian?: unknown;
  ungkapan?: string;
  rajah?: LpmMathRajah;
}

export interface LpmMathK2SubAnswer {
  subnombor: string;
  markah?: number;
  jawapan?: LpmBilingualText;
  langkah?: LpmMathStep[];
  pecahan_kecil?: LpmMathK2SubAnswer[];
  jadual?: unknown;
  rajah?: LpmMathRajah;
  kesimpulan?: {
    bm: string;
    en: string;
    markah?: number;
  };
}

export interface LpmMathK2QuestionAnswer {
  nombor: number;
  halaman?: string | string[];
  markah_maksimum?: number;
  kaedah?: Array<{
    label: string;
    langkah: LpmMathStep[];
  }>;
  langkah?: LpmMathStep[];
  pecahan_soalan?: LpmMathK2SubAnswer[];
}

export interface LpmSejarahP1Answer {
  nombor: number;
  halaman?: string | string[];
  jawapan: string;
  ulasan: string;
  rujukan?: string;
}

export interface LpmSejarahK2SubAnswer {
  subnombor: string;
  halaman?: string | string[];
  rujukan?: string;
  markah_maksimum?: number;
  arahan_pemarkahan?: string;
  ulasan?: string;
  isi?: LpmIsiPoint[];
  kumpulan_isi?: Array<{
    tajuk: string;
    isi: LpmIsiPoint[];
  }>;
  pecahan_kecil?: LpmSejarahK2SubAnswer[];
}

export interface LpmSejarahK2QuestionAnswer {
  nombor: number;
  halaman?: string | string[];
  pecahan_soalan: LpmSejarahK2SubAnswer[];
}

export interface LpmAnswerDocument {
  peperiksaan: string;
  tahun: number;
  sesi?: string;
  mata_pelajaran: string;
  kod_mata_pelajaran: string;
  jenis_dokumen: string;
  penerbit?: string;
  halaman_sumber?: string;
  nota_sumber?: string;
  kertas_1?: {
    kod_kertas: string;
    kertas: string;
    halaman?: string;
    bahagian?: Array<{
      bahagian: string;
      halaman?: string;
      arahan_cadangan?: string;
      pendahuluan?: string[];
      isi_isi_penting?: LpmEssayIsiPoint[];
      kesimpulan?: string[];
      soalan?: Array<LpmEssayAnswer | LpmBiObjectiveAnswer>;
    }>;
    soalan?: Array<LpmMathP1Answer | LpmSejarahP1Answer>;
  };
  kertas_2?: {
    kod_kertas: string;
    kertas: string;
    halaman?: string;
    bahagian: Array<{
      bahagian: string;
      tajuk?: string;
      halaman?: string;
      soalan: Array<
        | LpmK2QuestionAnswer
        | LpmBiWritingAnswer
        | LpmMathK2QuestionAnswer
        | LpmSejarahK2QuestionAnswer
      >;
    }>;
  };
}

export type LpmMatchedAnswer =
  | {
      kind: "k1_essay";
      scheme: LpmEssayAnswer;
    }
  | {
      kind: "k2_question";
      bahagian: string;
      scheme: LpmK2QuestionAnswer;
    }
  | {
      kind: "bi_p1_item";
      scheme: LpmBiObjectiveAnswer;
    }
  | {
      kind: "bi_p1_group";
      bahagian: string;
      answers: LpmBiObjectiveAnswer[];
    }
  | {
      kind: "bi_p2_writing";
      bahagian: string;
      scheme: LpmBiWritingAnswer;
    }
  | {
      kind: "math_p1_item";
      scheme: LpmMathP1Answer;
    }
  | {
      kind: "math_k2_question";
      bahagian: string;
      scheme: LpmMathK2QuestionAnswer;
    }
  | {
      kind: "sejarah_p1_item";
      scheme: LpmSejarahP1Answer;
    }
  | {
      kind: "sejarah_k2_question";
      bahagian: string;
      scheme: LpmSejarahK2QuestionAnswer;
    }
  | {
      kind: "sains_p1_item";
      scheme: LpmSejarahP1Answer;
    }
  | {
      kind: "sains_k2_question";
      bahagian: string;
      scheme: LpmSejarahK2QuestionAnswer;
    };

export type MatchStatus = "betul" | "separa" | "belum";

export interface LpmPointEvaluation {
  label: string;
  status: MatchStatus;
  matchedTerms: string[];
  note?: string;
}

export interface LpmDeterministicCheck {
  wordCount?: number;
  wordLimit?: {
    minimum?: number;
    maksimum?: number;
    anggaran?: number;
    status: "ok" | "under" | "over";
  };
  objectiveScore?: {
    correct: number;
    total: number;
    perItem: Record<
      number,
      {
        userAnswer: string;
        correctAnswer: string;
        isCorrect: boolean;
        remark?: string;
      }
    >;
  };
  matchedKeywords?: string[];
  pointEvaluations: LpmPointEvaluation[];
  grammarFlags: string[];
  notes: string[];
}

export interface LpmAiGradingResult {
  status: "betul" | "separa" | "salah";
  markah_anggaran?: string;
  ringkasan: string;
  semakan_isi?: Array<{
    perkara: string;
    status: "betul" | "separa" | "salah";
    ulasan: string;
  }>;
  pembetulan_bahasa?: Array<{
    asal: string;
    cadangan: string;
    sebab: string;
  }>;
}
