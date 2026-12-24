/* Pronunciation scoring — ported unchanged from the original app. */
const ALIASES: Record<string, string> = {
  im: "i am", dont: "do not", cant: "cannot", its: "it is", thats: "that is", "i'm": "i am",
  "can't": "cannot", "don't": "do not", "it's": "it is", "that's": "that is", "you're": "you are",
  "we're": "we are", "they're": "they are", "isn't": "is not", "aren't": "are not", "wasn't": "was not",
};
const normMic = (t: string) =>
  String(t || "").toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^\w'\s\u0600-\u06FF]/g, " ").replace(/'/g, "").replace(/\s+/g, " ").trim();
export const wordsOf = (t: string) =>
  normMic(t).split(" ").filter(Boolean).map((w) => (ALIASES[w] ? ALIASES[w] : w)).join(" ").split(" ").filter(Boolean);

function editDistance(a: string, b: string) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[m][n];
}

export interface ScoreResult { pct: number; words: { w: string; ok: boolean; sim: number }[]; verdict: string }
export function scorePronunciation(target: string, heard: string): ScoreResult {
  const T = wordsOf(target), H = wordsOf(heard);
  if (!H.length) return { pct: 0, words: [], verdict: "لم ألتقط كلاماً — اقترب من المايك وأعد المحاولة" };
  const used = new Array(H.length).fill(false);
  const words = T.map((tw) => {
    let best = -1, bestSim = -1;
    H.forEach((hw, i) => {
      if (used[i]) return;
      const maxLen = Math.max(tw.length, hw.length);
      const sim = maxLen ? 1 - editDistance(tw, hw) / maxLen : 0;
      if (sim > bestSim) { bestSim = sim; best = i; }
    });
    const ok = bestSim >= 0.72;
    if (best >= 0) used[best] = true;
    return { w: tw, ok, sim: Math.max(0, bestSim) };
  });
  const matched = words.filter((w) => w.ok).length;
  const extra = H.filter((_, i) => !used[i]).length;
  const base = matched / Math.max(words.length, 1);
  const pct = Math.max(0, Math.min(100, Math.round(base * 100 - Math.min(extra, 6) * 2)));
  let verdict: string;
  if (pct >= 92) verdict = "نطق ممتاز — كأنك متحدث أصلي!";
  else if (pct >= 78) verdict = "جيد جداً — انتبه لبعض الأصوات فقط";
  else if (pct >= 55) verdict = "مقبول — أعِد المحاولة ببطء أكبر";
  else verdict = "قريب — اسمع النطق العادي أولاً ثم أعد القراءة";
  return { pct, words, verdict };
}
