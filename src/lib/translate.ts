/* Online translation (same providers + cache key as the original site). */
const LANG: Record<string, string> = { ar: "ar", en: "en", fr: "fr", es: "es", de: "de", tr: "tr", ur: "ur", id: "id", ru: "ru", zh: "zh-CN" };
const code = (c: string) => LANG[c] || c || "auto";
const TM_KEY = "lughaty-text-tm-v1";
const TM = new Map<string, string>();
try { const raw = JSON.parse(localStorage.getItem(TM_KEY) || "{}"); Object.keys(raw).forEach((k) => TM.set(k, raw[k])); } catch { /* ignore */ }
const flush = () => { try { const o: Record<string, string> = {}; let n = 0; TM.forEach((v, k) => { if (n++ < 6000) o[k] = v; }); localStorage.setItem(TM_KEY, JSON.stringify(o)); } catch { /* quota */ } };

async function getJson(url: string) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 18000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, mode: "cors", credentials: "omit" });
    if (!r.ok) throw new Error("http-" + r.status);
    return JSON.parse(await r.text());
  } finally { clearTimeout(t); }
}
async function googleOne(text: string, from: string, to: string) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&sl=${encodeURIComponent(from === "auto" ? "auto" : code(from))}&tl=${encodeURIComponent(code(to))}&q=${encodeURIComponent(text)}`;
  const d = await getJson(url);
  if (!Array.isArray(d) || !Array.isArray(d[0])) throw new Error("shape");
  return d[0].map((x: any) => (x && x[0]) || "").join("").trim();
}
async function myMemory(text: string, from: string, to: string) {
  const src = from === "auto" ? "en" : code(from);
  const d = await getJson(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 460))}&langpair=${encodeURIComponent(src + "|" + code(to))}`);
  const out = d?.responseData?.translatedText;
  if (!out || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(out)) throw new Error("mymemory");
  return String(out).trim();
}
export async function translateOnline(text: string, from: string, to: string): Promise<string | null> {
  const clean = String(text || "").trim();
  if (!clean) return null;
  const k = `${from}>${to}|${clean}`;
  if (TM.has(k)) return TM.get(k)!;
  for (const fn of [() => googleOne(clean, from, to), () => myMemory(clean, from, to)]) {
    try { const out = await fn(); if (out) { TM.set(k, out); flush(); return out; } } catch { /* next provider */ }
  }
  return null;
}
