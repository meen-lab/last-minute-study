import type {
  LpmBilingualText,
  LpmDeterministicCheck,
  LpmMatchedAnswer,
  LpmMathK2SubAnswer,
  LpmMathStep,
  LpmMorfologiItem,
  LpmPeribahasaItem,
  LpmPointEvaluation,
  LpmPracticeQuestion,
  LpmSejarahK2SubAnswer,
  LpmSintaksisItem,
  MatchStatus,
} from "./lpm-types";

const MALAY_STOPWORDS = new Set([
  "yang",
  "dan",
  "untuk",
  "dengan",
  "adalah",
  "ialah",
  "di",
  "ke",
  "dari",
  "daripada",
  "pada",
  "dalam",
  "oleh",
  "atau",
  "ini",
  "itu",
  "bagi",
  "agar",
  "supaya",
  "kerana",
  "maka",
  "serta",
  "sebagai",
  "antara",
  "akan",
  "telah",
  "sudah",
  "masih",
  "lebih",
  "amat",
  "sangat",
  "sekali",
  "dapat",
  "boleh",
  "harus",
  "perlu",
  "mesti",
  "juga",
  "turut",
  "tidak",
  "bukan",
  "ada",
  "seorang",
  "satu",
  "dua",
  "tiga",
  "empat",
  "para",
  "semua",
  "setiap",
  "sesuatu",
  "seperti",
  "bahawa",
  "jika",
  "apabila",
  "ketika",
  "tentang",
  "terhadap",
  "kepada",
  "melalui",
  "secara",
  "pihak",
  "orang",
  "ramai",
  "masyarakat",
  "negara",
  "malaysia",
  "kita",
  "kami",
  "saya",
  "anda",
  "mereka",
  "nya",
]);

const ENGLISH_STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "that",
  "this",
  "with",
  "you",
  "your",
  "are",
  "was",
  "were",
  "have",
  "has",
  "had",
  "from",
  "not",
  "but",
  "they",
  "their",
  "about",
  "what",
  "which",
  "when",
  "why",
  "how",
  "who",
  "did",
  "does",
  "will",
  "would",
  "should",
  "could",
  "into",
  "than",
  "then",
  "there",
  "also",
  "been",
  "more",
  "very",
  "much",
  "some",
  "such",
  "only",
  "over",
  "most",
  "here",
  "just",
  "like",
  "make",
  "explain",
  "describe",
  "tell",
  "say",
  "include",
  "give",
  "ideas",
]);

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
}

function getTextString(val?: LpmBilingualText): string {
  if (!val) return "";
  return typeof val === "string" ? val : `${val.bm} / ${val.en}`;
}

function normalizeMathComparable(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2")
    .replace(/\\rightarrow|\\Rightarrow/g, "->")
    .replace(/\\neq/g, "!=")
    .replace(/\\leqslant/g, "<=")
    .replace(/\\geqslant/g, ">=")
    .replace(/\\[,;]/g, "")
    .replace(/[$^{}\\]/g, "")
    .replace(/,(?=\d{3}\b)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractMathTargets(text: string): string[] {
  const cleaned = normalizeMathComparable(text);
  const nums = cleaned.match(/-?\d+(?:\.\d+)?(?:\/\d+)?/g) ?? [];
  const unique = Array.from(new Set(nums.filter((n) => n.length >= 1)));
  return unique.slice(0, 6);
}

function evaluateMathStepsOrAnswer(
  studentText: string,
  label: string,
  jawapan?: LpmBilingualText,
  langkah?: LpmMathStep[]
): LpmPointEvaluation {
  const normStudent = normalizeMathComparable(studentText);
  if (!normStudent) {
    return { label, status: "belum", matchedTerms: [] };
  }

  const targetText = jawapan
    ? getTextString(jawapan)
    : langkah && langkah.length > 0
    ? langkah[langkah.length - 1].teks
    : "";

  const exactNorm = normalizeMathComparable(targetText);
  const targets = extractMathTargets(targetText);

  const hitTargets = targets.filter((t) => normStudent.includes(t));
  if (exactNorm && normStudent.includes(exactNorm)) {
    return { label, status: "betul", matchedTerms: [exactNorm] };
  }
  if (targets.length > 0 && hitTargets.length >= targets.length) {
    return { label, status: "betul", matchedTerms: hitTargets };
  }
  if (hitTargets.length > 0) {
    return { label, status: "separa", matchedTerms: hitTargets };
  }
  if (langkah && langkah.length > 1) {
    const intermediateHits = langkah
      .slice(0, -1)
      .flatMap((st) => extractMathTargets(st.teks))
      .filter((t) => normStudent.includes(t));
    if (intermediateHits.length > 0) {
      return {
        label,
        status: "separa",
        matchedTerms: Array.from(new Set(intermediateHits)).slice(0, 3),
      };
    }
  }
  return { label, status: "belum", matchedTerms: [] };
}

function evaluateMathSubRecursive(
  sub: LpmMathK2SubAnswer,
  parentKey: string,
  subAnswers: Record<string, string>,
  fallbackText: string
): LpmPointEvaluation[] {
  const results: LpmPointEvaluation[] = [];
  const fullKey = parentKey ? `${parentKey}${sub.subnombor}` : sub.subnombor;
  const subText =
    subAnswers[fullKey] ?? subAnswers[sub.subnombor] ?? fallbackText;

  if (sub.pecahan_kecil && sub.pecahan_kecil.length > 0) {
    for (const child of sub.pecahan_kecil) {
      results.push(
        ...evaluateMathSubRecursive(child, sub.subnombor, subAnswers, fallbackText)
      );
    }
    return results;
  }

  if (sub.jawapan || (sub.langkah && sub.langkah.length > 0)) {
    results.push(
      evaluateMathStepsOrAnswer(
        subText,
        `Bahagian ${fullKey} (${sub.markah ?? 1}m)`,
        sub.jawapan,
        sub.langkah
      )
    );
  } else if (Array.isArray(sub.jadual)) {
    const items = sub.jadual as Array<{
      huruf?: string;
      bm?: string;
      en?: string;
    }>;
    const summaryText = items
      .map((i) => `${i.huruf ?? ""} ${i.bm ?? ""} ${i.en ?? ""}`)
      .join(" ");
    results.push(
      evaluateMathStepsOrAnswer(
        subText,
        `Jadual ${fullKey} (${sub.markah ?? 1}m)`,
        summaryText
      )
    );
  } else if (sub.jadual && typeof sub.jadual === "object" && "nilai" in sub.jadual) {
    const nilai = (sub.jadual as { nilai: number[] }).nilai;
    results.push(
      evaluateMathStepsOrAnswer(
        subText,
        `Jadual ${fullKey} (${sub.markah ?? 1}m)`,
        nilai.join(" ")
      )
    );
  } else if (sub.rajah) {
    results.push({
      label: `${fullKey}: Semak rajah / graf pada skema rasmi`,
      status: subText.trim() ? "separa" : "belum",
      matchedTerms: [],
    });
  }

  return results;
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractKeywords(text: string, isEnglish = false): string[] {
  const stopwords = isEnglish ? ENGLISH_STOPWORDS : MALAY_STOPWORDS;
  const tokens = normalizeText(text).split(" ");
  const seen = new Set<string>();
  for (const raw of tokens) {
    const token = raw.replace(/^-+|-+$/g, "");
    if (token.length >= 3 && !stopwords.has(token)) {
      seen.add(token);
    }
  }
  return Array.from(seen);
}

function evaluatePhraseMatch(
  candidateText: string,
  targetText: string,
  extraContextText = "",
  isEnglish = false
): { status: MatchStatus; matchedTerms: string[] } {
  const normCandidate = normalizeText(candidateText);
  if (!normCandidate) {
    return { status: "belum", matchedTerms: [] };
  }

  const candidateTokens = new Set(extractKeywords(candidateText, isEnglish));
  const primaryKeywords = extractKeywords(targetText, isEnglish);
  const extraKeywords = extractKeywords(extraContextText, isEnglish).filter(
    (k) => !primaryKeywords.includes(k)
  );

  const matchedPrimary = primaryKeywords.filter(
    (kw) => candidateTokens.has(kw) || normCandidate.includes(kw)
  );
  const matchedExtra = extraKeywords.filter(
    (kw) => candidateTokens.has(kw) || normCandidate.includes(kw)
  );

  const matchedTerms = Array.from(new Set([...matchedPrimary, ...matchedExtra]));
  if (primaryKeywords.length === 0) {
    return { status: "belum", matchedTerms };
  }

  const ratio = matchedPrimary.length / primaryKeywords.length;
  if (ratio >= 0.55 || (primaryKeywords.length <= 2 && matchedPrimary.length >= 1 && matchedTerms.length >= 2)) {
    return { status: "betul", matchedTerms };
  }
  if (matchedPrimary.length >= 1 || matchedExtra.length >= 2) {
    return { status: "separa", matchedTerms };
  }
  return { status: "belum", matchedTerms: [] };
}

function detectMalayGrammarFlags(rawText: string): string[] {
  const flags: string[] = [];
  if (!rawText.trim()) {
    return flags;
  }

  const antaraRedundant = rawText.match(
    /\bantara\s+([a-z]+)-\1\b/i
  );
  if (antaraRedundant) {
    flags.push(
      `Kelewahan kata: "${antaraRedundant[0]}" — selepas "antara", gunakan kata tunggal "${antaraRedundant[1]}" sahaja.`
    );
  }

  if (/\bdemi untuk\b/i.test(rawText)) {
    flags.push(
      `Kelewahan kata: "demi untuk" — gunakan "demi" atau "untuk" sahaja.`
    );
  }
  if (/\bselain daripada itu\b/i.test(rawText)) {
    flags.push(
      `Kelewahan kata: "selain daripada itu" — bentuk baku ialah "selain itu".`
    );
  }
  if (/\boleh kerana\b/i.test(rawText)) {
    flags.push(
      `Kesalahan kata sendi: "oleh kerana" — bentuk baku ialah "oleh sebab".`
    );
  }
  if (/\bmalaysia\b/.test(rawText) && !/\bMalaysia\b/.test(rawText)) {
    flags.push(
      `Kesalahan huruf besar: Kata nama khas "malaysia" perlu ditulis "Malaysia".`
    );
  }

  return flags;
}

function detectEnglishGrammarFlags(
  rawText: string,
  requiredOpening?: string
): string[] {
  const flags: string[] = [];
  if (!rawText.trim()) {
    return flags;
  }

  if (/\bi\b/.test(rawText)) {
    flags.push(
      `Capitalisation: The pronoun "i" should always be capitalised as "I".`
    );
  }

  if (requiredOpening) {
    const normStart = normalizeText(rawText).slice(0, 40);
    const normOpening = normalizeText(requiredOpening).slice(0, 28);
    if (!normStart.startsWith(normOpening)) {
      flags.push(
        `Required opening: Your story must begin with "${requiredOpening}".`
      );
    }
  }

  return flags;
}

export function evaluateLpmDraftDeterministically(
  item: LpmPracticeQuestion,
  matched: LpmMatchedAnswer | null,
  answerText: string,
  subAnswers: Record<string, string>,
  selectedNovelCode?: string
): LpmDeterministicCheck {
  const isEnglish = item.paper_meta.language === "en";
  const notes: string[] = [];
  const matchedKeywords: string[] = [];
  const pointEvaluations: LpmPointEvaluation[] = [];
  const allTexts = [answerText, ...Object.values(subAnswers)].join("\n");
  const grammarFlags = isEnglish
    ? detectEnglishGrammarFlags(allTexts, item.question.ayat_pembuka)
    : detectMalayGrammarFlags(allTexts);

  let wordCount: number | undefined;
  let wordLimit: LpmDeterministicCheck["wordLimit"];
  let objectiveScore: LpmDeterministicCheck["objectiveScore"];

  if (item.section_meta.had_perkataan) {
    wordCount = countWords(answerText);
    const { minimum, maksimum, anggaran } = item.section_meta.had_perkataan;
    let status: "ok" | "under" | "over" = "ok";

    if (anggaran !== undefined) {
      const minApprox = Math.round(anggaran * 0.75);
      const maxApprox = Math.round(anggaran * 1.35);
      if (wordCount < minApprox) {
        status = "under";
        notes.push(
          `Word count (${wordCount}) is below the target (~${anggaran} words).`
        );
      } else if (wordCount > maxApprox) {
        status = "over";
        notes.push(
          `Word count (${wordCount}) is noticeably above the target (~${anggaran} words).`
        );
      } else {
        notes.push(
          `Word count (${wordCount}) is on target (~${anggaran} words).`
        );
      }
    } else if (minimum !== undefined && wordCount < minimum) {
      status = "under";
      notes.push(
        isEnglish
          ? `Word count (${wordCount}) is below the minimum of ${minimum} words.`
          : `Bilangan perkataan (${wordCount}) masih kurang daripada had minimum ${minimum} patah perkataan.`
      );
    } else if (maksimum !== undefined && wordCount > maksimum) {
      status = "over";
      notes.push(
        isEnglish
          ? `Word count (${wordCount}) exceeds the maximum of ${maksimum} words.`
          : `Bilangan perkataan (${wordCount}) melebihi had maksimum ${maksimum} patah perkataan.`
      );
    } else {
      notes.push(
        isEnglish
          ? `Word count (${wordCount}) meets the SPM word limit.`
          : `Bilangan perkataan (${wordCount}) menepati had arahan LPM.`
      );
    }
    wordLimit = { minimum, maksimum, anggaran, status };
  }

  if (
    matched?.kind === "bi_p1_item" ||
    matched?.kind === "math_p1_item" ||
    matched?.kind === "sejarah_p1_item" ||
    matched?.kind === "sains_p1_item"
  ) {
    const isMath = matched.kind === "math_p1_item";
    const isSejarah = matched.kind === "sejarah_p1_item";
    const isSains = matched.kind === "sains_p1_item";
    const userAns = answerText.trim().toUpperCase();
    const correctAns = matched.scheme.jawapan.trim().toUpperCase();
    const isCorrect = userAns === correctAns;
    const remark =
      "remark" in matched.scheme
        ? matched.scheme.remark
        : "ulasan" in matched.scheme
        ? matched.scheme.ulasan
        : undefined;
    objectiveScore = {
      correct: isCorrect ? 1 : 0,
      total: 1,
      perItem: {
        [matched.scheme.nombor]: {
          userAnswer: userAns || "-",
          correctAnswer: correctAns,
          isCorrect,
          remark,
        },
      },
    };
    notes.push(
      isMath || isSejarah || isSains
        ? isCorrect
          ? `Betul! Jawapan ialah ${correctAns}.`
          : `Kurang tepat. Pilihan anda: ${userAns || "-"}; jawapan betul ialah ${correctAns}.`
        : isCorrect
        ? `Correct! Answer is ${correctAns}.`
        : `Incorrect. You chose ${userAns || "nothing"}; the correct answer is ${correctAns}.`
    );
  } else if (
    matched?.kind === "sejarah_k2_question" ||
    matched?.kind === "sains_k2_question"
  ) {
    const subjectLabel =
      matched.kind === "sains_k2_question" ? "Sains" : "Sejarah";
    const evaluateRubricSub = (
      sub: LpmSejarahK2SubAnswer,
      parentKey: string
    ) => {
      const fullKey = parentKey ? `${parentKey}${sub.subnombor}` : sub.subnombor;
      const subText =
        subAnswers[fullKey] ?? subAnswers[sub.subnombor] ?? allTexts;

      if (sub.pecahan_kecil && sub.pecahan_kecil.length > 0) {
        for (const child of sub.pecahan_kecil) {
          evaluateRubricSub(child, sub.subnombor);
        }
        return;
      }

      if (sub.isi) {
        for (const pt of sub.isi) {
          const res = evaluatePhraseMatch(subText, pt.jawapan);
          pointEvaluations.push({
            label: `${fullKey} ${pt.kod}: ${pt.jawapan}`,
            status: res.status,
            matchedTerms: res.matchedTerms,
          });
        }
      }
      if (sub.kumpulan_isi) {
        for (const grp of sub.kumpulan_isi) {
          for (const pt of grp.isi) {
            const res = evaluatePhraseMatch(subText, pt.jawapan);
            pointEvaluations.push({
              label: `${fullKey} [${grp.tajuk}] ${pt.kod}: ${pt.jawapan}`,
              status: res.status,
              matchedTerms: res.matchedTerms,
            });
          }
        }
      }
    };

    for (const sub of matched.scheme.pecahan_soalan) {
      evaluateRubricSub(sub, "");
    }
    const hitCount = pointEvaluations.filter((p) => p.status !== "belum").length;
    notes.push(
      `Padanan fakta/isi ${subjectLabel} (0 Token): ${hitCount}/${pointEvaluations.length} isi skema dikesan dalam jawapan anda.`
    );
  } else if (matched?.kind === "math_k2_question") {
    const scheme = matched.scheme;
    if (scheme.kaedah && scheme.kaedah.length > 0) {
      const evalA = evaluateMathStepsOrAnswer(
        allTexts,
        `${scheme.kaedah[0].label} (Jawapan Akhir)`,
        undefined,
        scheme.kaedah[0].langkah
      );
      pointEvaluations.push(evalA);
    } else if (scheme.langkah && scheme.langkah.length > 0) {
      pointEvaluations.push(
        evaluateMathStepsOrAnswer(
          allTexts,
          `Soalan ${scheme.nombor} (${scheme.markah_maksimum ?? 0}m)`,
          undefined,
          scheme.langkah
        )
      );
    } else if (scheme.pecahan_soalan) {
      for (const sub of scheme.pecahan_soalan) {
        pointEvaluations.push(
          ...evaluateMathSubRecursive(sub, "", subAnswers, allTexts)
        );
      }
    }
    const hits = pointEvaluations.filter((p) => p.status !== "belum").length;
    notes.push(
      `Semakan kata kunci / nilai Matematik (0 Token): ${hits}/${pointEvaluations.length} bahagian menunjukkan nilai atau langkah sepadan.`
    );
  } else if (matched?.kind === "bi_p1_group") {
    const perItem: NonNullable<
      LpmDeterministicCheck["objectiveScore"]
    >["perItem"] = {};
    let correct = 0;
    for (const ans of matched.answers) {
      const rawUser = subAnswers[String(ans.nombor)] ?? "";
      const isSingleLetter = ans.jawapan.trim().length === 1;
      const normalizedUser = isSingleLetter
        ? rawUser.trim().toUpperCase()
        : rawUser.trim().toLowerCase();
      const normalizedKey = isSingleLetter
        ? ans.jawapan.trim().toUpperCase()
        : ans.jawapan.trim().toLowerCase();
      const isCorrect =
        normalizedUser.length > 0 && normalizedUser === normalizedKey;
      if (isCorrect) {
        correct += 1;
      }
      perItem[ans.nombor] = {
        userAnswer: rawUser.trim() || "-",
        correctAnswer: ans.jawapan,
        isCorrect,
        remark: ans.remark,
      };
      pointEvaluations.push({
        label: `Question ${ans.nombor} (Answer: ${ans.jawapan})`,
        status: isCorrect ? "betul" : "belum",
        matchedTerms: rawUser.trim() ? [rawUser.trim()] : [],
        note: ans.remark,
      });
    }
    objectiveScore = {
      correct,
      total: matched.answers.length,
      perItem,
    };
    notes.push(
      `Score for ${matched.bahagian}: ${correct}/${matched.answers.length} correct.`
    );
  } else if (matched?.kind === "bi_p2_writing") {
    const targets: string[] = [];
    if (item.question.nota_isi) {
      targets.push(...item.question.nota_isi);
    } else if (
      item.question.bahan_rangsangan &&
      "soalan_panduan" in item.question.bahan_rangsangan &&
      item.question.bahan_rangsangan.soalan_panduan
    ) {
      targets.push(...item.question.bahan_rangsangan.soalan_panduan);
    } else if (item.question.jenis_penulisan === "email") {
      targets.push(
        "why you decided to buy the watch",
        "how much you paid RM price",
        "online or from a shop and why"
      );
    }

    for (let i = 0; i < targets.length; i += 1) {
      const target = targets[i];
      const res = evaluatePhraseMatch(answerText, target, "", true);
      pointEvaluations.push({
        label: `Task Point ${i + 1}: ${target}`,
        status: res.status,
        matchedTerms: res.matchedTerms,
      });
    }
    const hits = pointEvaluations.filter((p) => p.status !== "belum").length;
    if (pointEvaluations.length > 0) {
      notes.push(
        `Task point coverage: ${hits}/${pointEvaluations.length} prompt requirements detected.`
      );
    }
  } else if (matched?.kind === "k1_essay") {
    for (const point of matched.scheme.isi_isi_penting) {
      const result = evaluatePhraseMatch(
        answerText,
        point.isi,
        point.huraian.slice(0, 2).join(" ")
      );
      pointEvaluations.push({
        label: `Isi ${point.nombor}: ${point.isi}`,
        status: result.status,
        matchedTerms: result.matchedTerms,
      });
    }
    const hitCount = pointEvaluations.filter((p) => p.status !== "belum").length;
    notes.push(
      `Padanan isi cadangan LPM: ${hitCount}/${pointEvaluations.length} isi dikesan dalam draf anda.`
    );
  } else if (matched?.kind === "k2_question") {
    const scheme = matched.scheme;

    if (scheme.nombor === 1 && Array.isArray(scheme.jawapan)) {
      const items = scheme.jawapan as LpmMorfologiItem[];
      const normAll = normalizeText(allTexts);
      for (const entry of items) {
        const found = new RegExp(`\\b${entry.perkataan}\\b`, "i").test(normAll);
        if (found) {
          matchedKeywords.push(entry.perkataan);
        }
        pointEvaluations.push({
          label: `Kata adjektif "${entry.perkataan}"`,
          status: found ? "betul" : "belum",
          matchedTerms: found ? [entry.perkataan] : [],
        });
      }
      notes.push(
        `Kata adjektif sasaran dikesan: ${matchedKeywords.length}/4 diperlukan.`
      );
    } else if (scheme.nombor === 2 && Array.isArray(scheme.jawapan)) {
      const items = scheme.jawapan as LpmSintaksisItem[];
      for (const entry of items) {
        const result = evaluatePhraseMatch(allTexts, entry.ayat);
        pointEvaluations.push({
          label: `Ayat Cakap Pindah ${entry.bil}`,
          status: result.status,
          matchedTerms: result.matchedTerms,
        });
      }
    } else if (scheme.nombor === 3 && scheme.bahan) {
      for (const b of scheme.bahan) {
        const subText = (subAnswers[b.label] ?? answerText).toLowerCase();
        let hits = 0;
        for (const fix of b.pembetulan) {
          const alternatives = fix.betul
            .split("/")
            .map((alt) => alt.trim().toLowerCase());
          const hasCorrect = alternatives.some(
            (alt) => alt && subText.includes(alt)
          );
          const hasWrongOnly =
            !hasCorrect && subText.includes(fix.salah.toLowerCase());

          if (hasCorrect) {
            hits += 1;
            matchedKeywords.push(`${b.label}: ${fix.betul}`);
          }

          pointEvaluations.push({
            label: `${b.label} (${fix.salah} → ${fix.betul})`,
            status: hasCorrect ? "betul" : hasWrongOnly ? "separa" : "belum",
            matchedTerms: hasCorrect
              ? [fix.betul]
              : hasWrongOnly
              ? [fix.salah]
              : [],
          });
        }
        notes.push(
          `${b.label}: ${hits}/${b.markah_maksimum} pembetulan sasaran dikesan.`
        );
      }
    } else if (scheme.nombor === 4 && typeof scheme.jawapan === "string") {
      const result = evaluatePhraseMatch(allTexts, scheme.jawapan);
      pointEvaluations.push({
        label: "Bahasa Melayu Standard (padanan isi teks klasik)",
        status: result.status,
        matchedTerms: result.matchedTerms,
      });
    } else if (scheme.nombor === 5 && Array.isArray(scheme.jawapan)) {
      const pairs = scheme.jawapan as LpmPeribahasaItem[];
      const lower = allTexts.toLowerCase();
      for (const pair of pairs) {
        const base = pair.peribahasa.toLowerCase();
        const opp = pair.peribahasa_berlawanan
          .replace(/\.$/, "")
          .toLowerCase();
        const hasBase = lower.includes(base);
        const hasOpp = lower.includes(opp);
        const matched: string[] = [];
        if (hasBase) matched.push(pair.peribahasa);
        if (hasOpp) matched.push(pair.peribahasa_berlawanan);
        matchedKeywords.push(...matched);

        pointEvaluations.push({
          label: `${pair.peribahasa} ↔ ${pair.peribahasa_berlawanan}`,
          status: hasBase && hasOpp ? "betul" : hasBase || hasOpp ? "separa" : "belum",
          matchedTerms: matched,
        });
      }
      notes.push(
        `Peribahasa / pasangan berlawanan dikesan: ${matchedKeywords.length}/8 item.`
      );
    } else if (scheme.pecahan_soalan) {
      for (const sub of scheme.pecahan_soalan) {
        const subText = subAnswers[sub.subnombor] ?? allTexts;

        if (sub.isi) {
          for (const pt of sub.isi) {
            const res = evaluatePhraseMatch(subText, pt.jawapan);
            pointEvaluations.push({
              label: `${sub.subnombor} ${pt.kod}: ${pt.jawapan}`,
              status: res.status,
              matchedTerms: res.matchedTerms,
            });
          }
        }
        if (sub.isi_mengikut_bahan) {
          for (const group of sub.isi_mengikut_bahan) {
            for (const pt of group.isi) {
              const res = evaluatePhraseMatch(subText, pt.jawapan);
              pointEvaluations.push({
                label: `${sub.subnombor} ${group.bahan} ${pt.kod}: ${pt.jawapan}`,
                status: res.status,
                matchedTerms: res.matchedTerms,
              });
            }
          }
        }
        if (sub.novel) {
          const chosenNovel =
            sub.novel.find((n) => n.kod === selectedNovelCode) ?? sub.novel[0];
          if (chosenNovel) {
            for (let i = 0; i < chosenNovel.jawapan.length; i += 1) {
              const ev = chosenNovel.jawapan[i];
              const res = evaluatePhraseMatch(
                subText,
                ev.peristiwa,
                ev.huraian
              );
              pointEvaluations.push({
                label: `${sub.subnombor} (${chosenNovel.judul}) Peristiwa ${i + 1}`,
                status: res.status,
                matchedTerms: res.matchedTerms,
              });
            }
          }
        }
      }
    } else if (scheme.nombor === 9) {
      if (scheme.pendahuluan?.[0]) {
        const pRes = evaluatePhraseMatch(
          answerText,
          scheme.pendahuluan[0].teks
        );
        pointEvaluations.push({
          label: "Pendahuluan Rumusan (Fokus 1 & Fokus 2)",
          status: pRes.status,
          matchedTerms: pRes.matchedTerms,
        });
      }
      if (scheme.isi_isi_penting) {
        for (const f of scheme.isi_isi_penting) {
          for (const b of f.bahan) {
            for (const line of b.isi) {
              const res = evaluatePhraseMatch(answerText, line.teks);
              pointEvaluations.push({
                label: `${line.kod} (${b.bahan}): ${line.teks}`,
                status: res.status,
                matchedTerms: res.matchedTerms,
              });
            }
          }
        }
      }
      if (scheme.kesimpulan?.[0]) {
        const kRes = evaluatePhraseMatch(answerText, scheme.kesimpulan[0].teks);
        pointEvaluations.push({
          label: "Kesimpulan Rumusan (cadangan + kesan)",
          status: kRes.status,
          matchedTerms: kRes.matchedTerms,
        });
      }
    }
  }

  return {
    ...(wordCount !== undefined ? { wordCount } : {}),
    ...(wordLimit ? { wordLimit } : {}),
    ...(objectiveScore ? { objectiveScore } : {}),
    ...(matchedKeywords.length > 0 ? { matchedKeywords } : {}),
    pointEvaluations,
    grammarFlags,
    notes,
  };
}

/**
 * Builds a token-compact grading summary of the question + LPM answer scheme
 * so ILMU API calls use minimal input tokens (~70% smaller than full JSON).
 */
export function buildCompactGradingPayload(
  item: LpmPracticeQuestion,
  matched: LpmMatchedAnswer | null,
  selectedNovelCode?: string
): Record<string, unknown> {
  const taskSummary =
    item.question.tugasan ||
    getTextString(item.question.arahan) ||
    getTextString(item.question.soalan) ||
    item.question.pecahan_soalan
      ?.map((s) => `${s.subnombor} ${getTextString(s.soalan)}`)
      .join(" | ");

  let schemeSummary: unknown = null;

  if (matched?.kind === "math_p1_item") {
    schemeSummary = {
      jawapan: matched.scheme.jawapan,
      jalan_kerja: matched.scheme.jalan_kerja,
      huraian: matched.scheme.huraian,
    };
  } else if (matched?.kind === "math_k2_question") {
    schemeSummary = matched.scheme;
  } else if (
    matched?.kind === "sejarah_p1_item" ||
    matched?.kind === "sains_p1_item"
  ) {
    schemeSummary = {
      jawapan: matched.scheme.jawapan,
      ulasan: matched.scheme.ulasan,
      rujukan: matched.scheme.rujukan,
    };
  } else if (
    matched?.kind === "sejarah_k2_question" ||
    matched?.kind === "sains_k2_question"
  ) {
    schemeSummary = matched.scheme.pecahan_soalan.map((sub) => ({
      subnombor: sub.subnombor,
      markah: sub.markah_maksimum,
      arahan_pemarkahan: sub.arahan_pemarkahan,
      isi: sub.isi?.map((p) => `${p.kod}: ${p.jawapan}`),
      kumpulan_isi: sub.kumpulan_isi?.map((g) => ({
        tajuk: g.tajuk,
        isi: g.isi.map((p) => `${p.kod}: ${p.jawapan}`),
      })),
      pecahan_kecil: sub.pecahan_kecil?.map((c) => ({
        subnombor: c.subnombor,
        markah: c.markah_maksimum,
        isi: c.isi?.map((p) => `${p.kod}: ${p.jawapan}`),
      })),
    }));
  } else if (matched?.kind === "bi_p2_writing") {
    schemeSummary = {
      jenis_penulisan: item.question.jenis_penulisan,
      nota_isi: item.question.nota_isi,
      ayat_pembuka: item.question.ayat_pembuka,
    };
  } else if (matched?.kind === "bi_p1_item") {
    schemeSummary = {
      jawapan: matched.scheme.jawapan,
      remark: matched.scheme.remark,
    };
  } else if (matched?.kind === "bi_p1_group") {
    schemeSummary = matched.answers.map((a) => ({
      nombor: a.nombor,
      jawapan: a.jawapan,
    }));
  } else if (matched?.kind === "k1_essay") {
    schemeSummary = {
      arahan_cadangan: matched.scheme.arahan_cadangan,
      isi_wajib: matched.scheme.isi_dalam_petikan ?? [],
      isi_penting: matched.scheme.isi_isi_penting.map((p) => p.isi),
    };
  } else if (matched?.kind === "k2_question") {
    const s = matched.scheme;
    if (s.nombor === 1 && Array.isArray(s.jawapan)) {
      schemeSummary = {
        perkataan_saranan: (s.jawapan as LpmMorfologiItem[]).map(
          (j) => j.perkataan
        ),
      };
    } else if (s.nombor === 3 && s.bahan) {
      schemeSummary = s.bahan.map((b) => ({
        bahan: b.label,
        pembetulan: b.pembetulan.map((f) => `${f.salah}->${f.betul}`),
      }));
    } else if (s.pecahan_soalan) {
      schemeSummary = s.pecahan_soalan.map((sub) => ({
        subnombor: sub.subnombor,
        markah: sub.markah_maksimum,
        isi_cukup: sub.isi_cukup,
        isi:
          sub.isi?.map((pt) => pt.jawapan) ??
          sub.isi_mengikut_bahan?.map((g) => ({
            bahan: g.bahan,
            isi: g.isi.map((pt) => pt.jawapan),
          })) ??
          sub.novel
            ?.filter((n) => !selectedNovelCode || n.kod === selectedNovelCode)
            .map((n) => ({
              novel: n.judul,
              peristiwa: n.jawapan.map((j) => `${j.peristiwa} (${j.huraian})`),
            })),
      }));
    } else if (s.nombor === 9) {
      schemeSummary = {
        pendahuluan: s.pendahuluan?.[0]?.teks,
        fokus: s.isi_isi_penting?.map((f) => ({
          tajuk: f.fokus,
          isi: f.bahan.flatMap((b) => b.isi.map((l) => `${l.kod}: ${l.teks}`)),
        })),
        kesimpulan: s.kesimpulan?.[0]?.teks,
      };
    } else {
      schemeSummary = s.jawapan;
    }
  }

  return {
    kertas: item.paper_meta.kertas,
    bahagian: item.section_meta.bahagian,
    markah: item.question.markah ?? item.section_meta.markah,
    had_perkataan: item.section_meta.had_perkataan,
    tugasan: taskSummary,
    skema_ringkas: schemeSummary,
  };
}
