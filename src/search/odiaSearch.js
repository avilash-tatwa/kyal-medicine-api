import { medicineDb } from "../data/medicines_odia.js";

const FORM_WORDS = [
  "ଟାବଲେଟ", "ଟାବଲେଟ୍", "ଟାବଲେଟସ", "ଟାବ୍ଲାଟ୍", "ଟେବୁଲଟ", "ଟେବଲେଟ",
  "କ୍ୟାପସୁଲ", "କ୍ୟାପସୁଲ୍", "ସଫ୍ଟଜେଲ", "ସଫ୍ଟଜେଲ୍",
  "ସିରପ", "ସିରପ୍", "ଡ୍ରାଇ", "ସସପେନସନ", "ସସପେନସନ୍",
  "ଇଞ୍ଜେକସନ", "ଇଞ୍ଜେକସନ୍", "ଇଞ୍ଜକ୍ତିବଲ", "ଇଞ୍ଜୁକ୍ତବଲ",
  "ଡ୍ରପ୍ସ", "ଡ୍ରପ", "ସାଚେଟ", "ସାଚେଟ୍", "ଜେଲ", "ଜେଲ୍",
  "କ୍ରିମ", "କ୍ରିମ୍", "ଲୋସନ", "ଲୋସନ୍", "ସୋପ", "ସୋପ୍",
  "ଶ୍ୟାମ୍ପୁ", "ଶ୍ୟାମ୍ପୋ", "ସ୍ପ୍ରେ", "କିଟ", "କିଟ୍", "ପାଉଡର", "ପାଉଡର୍"
];

function normalizeOdia(str) {
  if (!str) return "";
  return str
    .toLowerCase()
    .replace(/[\u0B4D\u200C\u200D]/g, "") // strip halant & zero-width joiners
    .replace(/[ଶଷ]/g, "ସ")
    .replace(/ଣ/g, "ନ")
    .replace(/ଯ/g, "ଜ")
    .replace(/[ୱ]/g, "ବ")
    .replace(/ୀ/g, "ି")
    .replace(/ୂ/g, "ୁ")
    .replace(/ଈ/g, "ଇ")
    .replace(/ଊ/g, "ଉ")
    .replace(/[ଂଁ]/g, "ନ")
    .replace(/[।,.\-\/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripForms(normStr) {
  const normForms = new Set(FORM_WORDS.map(normalizeOdia));
  return normStr
    .split(" ")
    .filter(w => w && !normForms.has(w))
    .join(" ");
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = temp;
    }
  }
  return dp[b.length];
}

function similarity(a, b) {
  if (!a || !b) return 0;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 100;
  return Math.round(((maxLen - levenshtein(a, b)) / maxLen) * 100);
}

// Pre-index normalized Odia names once at Worker startup
const indexedDb = medicineDb.map(item => {
  const normFull = normalizeOdia(item["Odia Name"]);
  const normCore = stripForms(normFull);
  const normCat = normalizeOdia(item["Odia Category"]);
  return {
    brand_name: item["Brand Name"],
    odia_name: item["Odia Name"],
    category: item["Category"],
    normFull,
    normCore,
    normBrandWord: normCore.split(" ")[0] || "",
    normCat
  };
});

export function searchOdiaMedicine(rawQuery) {
  const normQuery = normalizeOdia(rawQuery);
  const coreQuery = stripForms(normQuery);
  const queryFirstWord = coreQuery.split(" ")[0] || "";

  const scored = indexedDb.map(item => {
    const fullScore = similarity(coreQuery, item.normCore);
    const brandWordScore = similarity(queryFirstWord, item.normBrandWord);
    const catBoost = normQuery.includes(item.normCat) ? 6 : 0;

    let confidence = Math.round(fullScore * 0.65 + brandWordScore * 0.35 + catBoost);
    if (confidence > 100) confidence = 100;

    return {
      brand_name: item.brand_name,
      odia_name: item.odia_name,
      category: item.category,
      confidence
    };
  });

  scored.sort((a, b) => b.confidence - a.confidence);
  const topScore = scored[0]?.confidence || 0;

  // Dynamic cap: keep payload tiny for low LLM latency without losing fuzzy recall
  let matches;
  if (topScore >= 85) {
    matches = scored.filter(m => m.confidence >= 75).slice(0, 4);
  } else {
    matches = scored.filter(m => m.confidence >= 60).slice(0, 5);
  }

  let status = "no_match";
  if (matches.length > 0) {
    if (matches[0].confidence >= 90 && (!matches[1] || matches[0].confidence - matches[1].confidence >= 5)) {
      status = "exact_match";
    } else if (matches[0].confidence >= 90) {
      status = "multiple_exact_matches";
    } else {
      status = "multiple_options";
    }
  }

  return { query: rawQuery, status, matches };
}

export function searchBatchOdiaMedicines(input) {
  const list = Array.isArray(input)
    ? input
    : String(input || "").split(/,|ଆଉ|ଏବଂ/).map(s => s.trim()).filter(Boolean);

  if (list.length <= 1) {
    return searchOdiaMedicine(list[0] || "");
  }
  return {
    batch: true,
    results: list.map(q => searchOdiaMedicine(q))
  };
}
