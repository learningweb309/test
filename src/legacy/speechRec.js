// @ts-nocheck
/* =====================================================================
   لُغتي — محرّك التعرّف على الصوت وتقييم النطق
   • بدء فوري + إعادة محاولة تلقائية عند «no-speech»
   • إيقاف ذكي عند انتهاء الكلام (speechend / صمت) بدل الانتظار الطويل
   • maxAlternatives = 5: نختار أقرب بديل مسموع للنص المطلوب
   • مقارنة بالمحاذاة (alignment) لا بالترتيب الأعمى: تتسامح مع الكلمات
     الزائدة/الناقصة، المتجانسات (to/two/too)، الأرقام، الاختصارات،
     التصريفات القريبة، والتشابه الصوتي التقريبي.
   ===================================================================== */

const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
export const recSupported = !!SR;

/* ------------------------------ التطبيع ------------------------------ */
const CONTRACTIONS = {
  im: "i am",
  "i'm": "i am",
  ive: "i have",
  "i've": "i have",
  ill: "i will",
  "i'll": "i will",
  id: "i would",
  "i'd": "i would",
  dont: "do not",
  "don't": "do not",
  doesnt: "does not",
  "doesn't": "does not",
  didnt: "did not",
  "didn't": "did not",
  cant: "cannot",
  "can't": "cannot",
  wont: "will not",
  "won't": "will not",
  isnt: "is not",
  "isn't": "is not",
  arent: "are not",
  "aren't": "are not",
  wasnt: "was not",
  "wasn't": "was not",
  werent: "were not",
  "weren't": "were not",
  its: "it is",
  "it's": "it is",
  thats: "that is",
  "that's": "that is",
  theres: "there is",
  "there's": "there is",
  youre: "you are",
  "you're": "you are",
  were: "were",
  "we're": "we are",
  theyre: "they are",
  "they're": "they are",
  hes: "he is",
  "he's": "he is",
  shes: "she is",
  "she's": "she is",
  lets: "let us",
  "let's": "let us",
  gonna: "going to",
  wanna: "want to",
  gotta: "got to",
};
const NUMS = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ");
const HOMOPHONES = [
  ["to", "too", "two"],
  ["for", "four", "fore"],
  ["their", "there", "theyre"],
  ["write", "right", "rite"],
  ["no", "know"],
  ["hear", "here"],
  ["by", "buy", "bye"],
  ["see", "sea"],
  ["son", "sun"],
  ["one", "won"],
  ["eight", "ate"],
  ["wear", "where", "ware"],
  ["be", "bee"],
  ["new", "knew"],
  ["whole", "hole"],
  ["peace", "piece"],
  ["weather", "whether"],
  ["wait", "weight"],
  ["flower", "flour"],
  ["meet", "meat"],
  ["road", "rode"],
  ["tale", "tail"],
  ["week", "weak"],
  ["wood", "would"],
  ["your", "youre"],
  ["our", "hour"],
  ["break", "brake"],
  ["plain", "plane"],
  ["sale", "sail"],
  ["steal", "steel"],
  ["mail", "male"],
  ["main", "mane"],
  ["night", "knight"],
  ["not", "knot"],
  ["pair", "pear", "pare"],
  ["read", "red"],
  ["sight", "site", "cite"],
  ["stair", "stare"],
  ["through", "threw"],
  ["wine", "whine"],
  ["board", "bored"],
  ["cell", "sell"],
  ["dear", "deer"],
  ["die", "dye"],
  ["fair", "fare"],
  ["flew", "flu"],
  ["groan", "grown"],
  ["hair", "hare"],
  ["heal", "heel"],
  ["higher", "hire"],
  ["idle", "idol"],
  ["lessen", "lesson"],
  ["morning", "mourning"],
  ["principal", "principle"],
  ["quiet", "quite"],
  ["raise", "rays"],
  ["scene", "seen"],
  ["some", "sum"],
  ["tide", "tied"],
  ["waist", "waste"],
  ["which", "witch"],
  ["accept", "except"],
  ["advice", "advise"],
  ["affect", "effect"],
];
const CANON = new Map();
HOMOPHONES.forEach((g) => g.forEach((w) => CANON.set(w, g[0])));

const isAr = (s) => /[\u0600-\u06FF]/.test(s);
const arNorm = (s) =>
  String(s || "")
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي");

export function normTokens(text) {
  let s = String(text || "")
    .toLowerCase()
    .replace(/[’‘`´]/g, "'");
  if (isAr(s)) {
    return arNorm(s)
      .replace(/[^\u0600-\u06FF\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean);
  }
  const raw = s
    .replace(/[^a-z0-9'\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const out = [];
  raw.forEach((w) => {
    const c = CONTRACTIONS[w] || CONTRACTIONS[w.replace(/'/g, "")] || w.replace(/'/g, "");
    c.split(" ").forEach((x) => {
      if (/^\d+$/.test(x) && +x <= 20) x = NUMS[+x];
      out.push(CANON.get(x) || x);
    });
  });
  return out;
}

/* مفتاح صوتي مبسّط: يوحّد كتابات مختلفة للنطق نفسه */
function phoneKey(w) {
  if (isAr(w)) return w;
  return w
    .replace(/^kn/, "n")
    .replace(/^wr/, "r")
    .replace(/^ps/, "s")
    .replace(/ph/g, "f")
    .replace(/ght/g, "t")
    .replace(/gh/g, "")
    .replace(/tion|sion|cian/g, "shn")
    .replace(/ck/g, "k")
    .replace(/c(?=[aou]|$)/g, "k")
    .replace(/c/g, "s")
    .replace(/q/g, "k")
    .replace(/x/g, "ks")
    .replace(/z/g, "s")
    .replace(/y/g, "i")
    .replace(/(.)\1+/g, "$1")
    .replace(/(?!^)[aeiouw]/g, "")
    .replace(/(.)\1+/g, "$1");
}

function lev(a, b) {
  const m = a.length,
    n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++)
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

const stem = (w) => w.replace(/(ing|ed|es|s)$/, "");

export function wordSim(t, h) {
  if (t === h) return 1;
  const L = Math.max(t.length, h.length);
  let s = L ? 1 - lev(t, h) / L : 0;
  if (t.length > 2 && h.length > 2) {
    if (phoneKey(t) === phoneKey(h)) s = Math.max(s, 0.9);
    if (stem(t) === stem(h) && stem(t).length > 2) s = Math.max(s, 0.82);
  }
  return Math.max(0, s);
}

const OK_AT = 0.72;

/* محاذاة ديناميكية بين كلمات الهدف وما سُمع */
function align(T, H) {
  const n = T.length,
    m = H.length;
  const GAP = -0.35;
  const sim = T.map((t) => H.map((h) => wordSim(t, h)));
  const D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  const P = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    D[i][0] = D[i - 1][0] + GAP;
    P[i][0] = 1;
  }
  for (let j = 1; j <= m; j++) {
    D[0][j] = D[0][j - 1] + GAP * 0.6;
    P[0][j] = 2;
  }
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const diag = D[i - 1][j - 1] + (sim[i - 1][j - 1] >= 0.45 ? sim[i - 1][j - 1] : sim[i - 1][j - 1] - 0.5);
      const up = D[i - 1][j] + GAP;
      const left = D[i][j - 1] + GAP * 0.6;
      if (diag >= up && diag >= left) ((D[i][j] = diag), (P[i][j] = 0));
      else if (up >= left) ((D[i][j] = up), (P[i][j] = 1));
      else ((D[i][j] = left), (P[i][j] = 2));
    }
  const match = new Array(n).fill(-1);
  let i = n,
    j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && P[i][j] === 0) {
      match[i - 1] = j - 1;
      i--;
      j--;
    } else if (i > 0 && (j === 0 || P[i][j] === 1)) i--;
    else j--;
  }
  return { match, sim };
}

const verdictFor = (p) =>
  p >= 92
    ? "نطق ممتاز — كأنك متحدث أصلي!"
    : p >= 78
      ? "جيد جداً — انتبه لبعض الأصوات فقط"
      : p >= 55
        ? "مقبول — أعِد المحاولة ببطء أكبر"
        : "قريب — اسمع النطق العادي أولاً ثم أعد القراءة";

export const PASS_PCT = 70;

function scoreOne(target, heardText) {
  const T = normTokens(target);
  const H = normTokens(heardText);
  const dispT = String(target || "")
    .split(/\s+/)
    .filter(Boolean);
  const showWords = (res) => res;
  if (!T.length || !H.length)
    return { pct: 0, words: T.map((w) => ({ w, ok: false, sim: 0 })), heard: heardText, verdict: "" };
  // كلمة واحدة مسموعة على هيئة كلمتين (ice cream ↔ icecream)
  let HH = H;
  if (T.length === 1 && H.length > 1) {
    const joined = H.join("");
    if (wordSim(T[0], joined) > Math.max(...H.map((h) => wordSim(T[0], h)))) HH = [joined];
  }
  if (T.length > 1 && H.length === 1 && wordSim(T.join(""), H[0]) >= 0.85) {
    return {
      pct: Math.round(wordSim(T.join(""), H[0]) * 100),
      words: T.map((w) => ({ w, ok: true, sim: 1 })),
      heard: heardText,
      verdict: "",
    };
  }
  const { match, sim } = align(T, HH);
  const words = T.map((w, i) => {
    const s = match[i] >= 0 ? sim[i][match[i]] : 0;
    return { w: dispT.length === T.length ? dispT[i].replace(/[^\p{L}\p{N}'’-]/gu, "") || w : w, ok: s >= OK_AT, sim: s };
  });
  const used = new Set(match.filter((x) => x >= 0));
  const extra = HH.length - used.size;
  const mean = words.reduce((a, x) => a + (x.sim >= 0.45 ? x.sim : x.sim * 0.4), 0) / words.length;
  const pct = Math.max(0, Math.min(100, Math.round(mean * 100 - Math.min(extra, 5) * 3)));
  return showWords({ pct, words, heard: heardText, verdict: "" });
}

/** يقارن النص المستهدف بكل البدائل المسموعة ويعيد الأفضل */
export function scoreSpeech(target, alternatives) {
  const alts = (Array.isArray(alternatives) ? alternatives : [alternatives]).map((x) => String(x || "").trim()).filter(Boolean);
  if (!alts.length)
    return {
      pct: 0,
      words: [],
      heard: "",
      verdict: "لم ألتقط كلاماً — اقترب من المايك وأعد المحاولة",
    };
  let best = null;
  alts.forEach((a) => {
    const r = scoreOne(target, a);
    if (!best || r.pct > best.pct) best = r;
  });
  best.verdict = verdictFor(best.pct);
  best.passed = best.pct >= PASS_PCT;
  return best;
}

/* ------------------------------- التسجيل ------------------------------ */
let active = null;

const ERRORS = {
  "not-allowed": "الإذن مرفوض — اضغط أيقونة القفل في شريط العنوان واسمح بالمايك",
  "service-not-allowed": "الإذن مرفوض — اسمح باستخدام المايك لهذا الموقع",
  "no-speech": "لم أسمع شيئاً — اقترب من المايك واقرأ بصوت أعلى",
  "audio-capture": "لا يوجد مايك متاح",
  network: "التعرّف على الصوت يحتاج اتصال إنترنت",
  unsupported: "التعرّف على الصوت يعمل في Chrome أو Edge — جرّب فتح الموقع فيهما",
};
export const recError = (code) => ERRORS[code] || "تعذّر التقاط الصوت";

/**
 * listen({ lang, target, onState, onInterim, onResult, onError, maxMs })
 * يعيد { stop(), abort() } أو null إن لم يكن مدعوماً
 */
export function listen(o) {
  if (!SR) {
    o.onError?.("unsupported");
    return null;
  }
  try {
    active?.abort();
  } catch {}
  const tgtWords = normTokens(o.target || "").length;
  const long = tgtWords > 3;
  const maxMs = o.maxMs || (long ? 16000 : 8000);
  const rec = new SR();
  rec.lang = o.lang || "en-US";
  rec.interimResults = true;
  rec.continuous = long;
  rec.maxAlternatives = 5;
  let finals = [];
  let interim = "";
  let ended = false;
  let retried = false;
  let heardSomething = false;
  let silence = 0;
  let hard = 0;
  let aborted = false;

  const stopSoon = (ms) => {
    clearTimeout(silence);
    silence = setTimeout(() => {
      try {
        rec.stop();
      } catch {}
    }, ms);
  };
  const results = () => {
    const alts = [];
    for (let k = 0; k < 5; k++) {
      const parts = finals.map((alt) => alt[Math.min(k, alt.length - 1)]).filter(Boolean);
      if (parts.length) alts.push(parts.join(" "));
    }
    if (interim) alts.push((finals.map((a) => a[0]).join(" ") + " " + interim).trim());
    return [...new Set(alts)];
  };

  rec.onstart = () => {
    o.onState?.(true);
    hard = setTimeout(() => {
      try {
        rec.stop();
      } catch {}
    }, maxMs);
  };
  rec.onspeechstart = () => {
    heardSomething = true;
  };
  rec.onresult = (e) => {
    heardSomething = true;
    finals = [];
    interim = "";
    for (let i = 0; i < e.results.length; i++) {
      const r = e.results[i];
      const alts = [...r].map((x) => (x.transcript || "").trim()).filter(Boolean);
      if (!alts.length) continue;
      if (r.isFinal) finals.push(alts);
      else interim += (interim ? " " : "") + alts[0];
    }
    o.onInterim?.((finals.map((a) => a[0]).join(" ") + " " + interim).trim());
    // كلمة واحدة: نتوقف فور وصول نتيجة نهائية
    if (!long && finals.length) stopSoon(80);
    else if (long) stopSoon(finals.length ? 1300 : 2200);
  };
  rec.onspeechend = () => stopSoon(long ? 900 : 150);
  rec.onerror = (e) => {
    const code = e?.error;
    if (code === "aborted") return;
    if (code === "no-speech" && !retried && !heardSomething && !aborted) {
      retried = true;
      clearTimeout(hard);
      try {
        rec.abort();
      } catch {}
      setTimeout(() => {
        if (ended || aborted) return;
        try {
          rec.start();
        } catch {}
      }, 120);
      return;
    }
    ended = true;
    clearTimeout(silence);
    clearTimeout(hard);
    o.onState?.(false);
    o.onError?.(code || "error");
  };
  rec.onend = () => {
    clearTimeout(silence);
    clearTimeout(hard);
    if (ended) return;
    if (retried && !heardSomething && !finals.length && !interim && !aborted) {
      // إعادة المحاولة التلقائية جارية
      if (!rec.__restarted) {
        rec.__restarted = true;
        return;
      }
    }
    ended = true;
    o.onState?.(false);
    if (aborted) return;
    const alts = results();
    if (!alts.length) {
      o.onError?.("no-speech");
      return;
    }
    o.onResult?.(alts);
  };
  const handle = {
    stop() {
      try {
        rec.stop();
      } catch {}
    },
    abort() {
      aborted = true;
      ended = true;
      clearTimeout(silence);
      clearTimeout(hard);
      try {
        rec.abort();
      } catch {}
      o.onState?.(false);
    },
  };
  active = handle;
  try {
    rec.start();
  } catch (err) {
    o.onError?.("error");
    return null;
  }
  return handle;
}

export function abortListening() {
  try {
    active?.abort();
  } catch {}
  active = null;
}
