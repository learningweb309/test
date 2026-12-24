/* ============================================================================
   Core data layer.
   The original data files are kept byte-for-byte in ./raw and evaluated in the
   SAME order the original pages loaded them, so no word / verb / phrase / rule is
   altered, dropped or re-written. The IPA field (3rd column of each word line) is
   parsed as `pron` but is intentionally never rendered anywhere in the UI.
   ========================================================================== */
import dExtra from "./raw/data-extra.js?raw";
import dMore from "./raw/data-more.js?raw";
import dGrammar from "./raw/data-grammar.js?raw";
import dMore2 from "./raw/data-more2.js?raw";
import dPlus from "./raw/data-plus.js?raw";
import dPhrases2 from "./raw/data-phrases2.js?raw";
import dBulk from "./raw/data-bulk.js?raw";
import d10k from "./raw/data-10k.js?raw";
import dBase from "./raw/base-data.js?raw";
import dVerbsStub from "./raw/verbs-data.js?raw";
import dVerbs from "./raw/data-verbs.js?raw";
import dSenses from "./raw/data-senses.js?raw";
import dAlt from "./raw/data-alternatives.js?raw";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Category { id: string; ar: string; en: string; icon: string; image: string; words: string; wordList: Word[]; [k: string]: any }
export interface Word { id: string; en: string; ar: string; pron: string; emoji: string; example: string; exampleAr: string; category: Category }
export interface Phrase { id: string; en: string; ar: string; category: any }
export interface Rule { id: string; en: string; ar: string; level: string; formula: string; usage: string; examples: [string, string][]; tip: string; section: any }
export interface VerbItem { v: string; ar: string; ps: string; pp: string; s: string; ing: string; cat: string; catAr: string; icon: string }

const files = [dExtra, dMore, dGrammar, dMore2, dPlus, dPhrases2, dBulk, d10k, dBase, dVerbsStub, dVerbs, dSenses, dAlt];
const tail = `
;return {baseCategories, extraCategories, moreCategories, extraWordsByCategory,
  words10kByCategory: (typeof words10kByCategory !== 'undefined' ? words10kByCategory : {}),
  phrasebook, morePhrasebook, phrasebook2: (typeof phrasebook2 !== 'undefined' ? phrasebook2 : []),
  grammarSections, verbsData};`;

const fakeWindow: any = {};
const raw: any = new Function("window", files.join("\n;\n") + tail)(fakeWindow);

const SENSES = fakeWindow.LUGHATY_SENSES || { words: {}, verbs: {} };
const ALTS = fakeWindow.LUGHATY_ALTERNATIVES || { words: {}, verbs: {}, phrases: {} };

export const extraMeanings = (word: string, kind: "word" | "verb"): string[] => {
  const map = kind === "verb" ? SENSES.verbs : SENSES.words;
  return (map && map[String(word || "").toLowerCase()]) || [];
};
export interface AltGroup { terms: string[]; context: string }
export const lexicalAlternatives = (word: string, kind: "word" | "verb" | "phrase"): AltGroup[] => {
  const map = kind === "verb" ? ALTS.verbs : kind === "phrase" ? ALTS.phrases : ALTS.words;
  const list = (map && map[String(word || "").trim().toLowerCase()]) || [];
  return list.map((i: any) => (typeof i === "string" ? { terms: [i], context: "" } : { terms: i.terms || [], context: i.context || "" }));
};

/* ---- categories (same merge order as the original app.js) ---- */
export const categories: Category[] = [...raw.baseCategories, ...(raw.extraCategories || []), ...(raw.moreCategories || [])];
Object.entries(raw.extraWordsByCategory || {}).forEach(([id, block]) => {
  const c = categories.find((x) => x.id === id);
  if (c) c.words = c.words + "\n" + block;
});
Object.entries(raw.words10kByCategory || {}).forEach(([id, block]) => {
  const c = categories.find((x) => x.id === id);
  if (c) c.words = c.words + "\n" + block;
});
categories.forEach((c) => {
  const seen = new Set<string>();
  c.wordList = [];
  c.words.split("\n").filter(Boolean).forEach((line: string, i: number) => {
    const [en, ar, pron, emoji, example, exampleAr] = line.split("|");
    if (!en) return;
    const key = en.trim().toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    c.wordList.push({ id: c.id + "-" + i, en, ar, pron, emoji, example, exampleAr, category: c });
  });
});
export const allWords: Word[] = categories.flatMap((c) => c.wordList);
const wordById = new Map(allWords.map((w) => [w.id, w]));
export const getWord = (id: string) => wordById.get(id);

/* ---- phrases ---- */
export const phraseGroups: any[] = [...raw.phrasebook, ...raw.morePhrasebook, ...(raw.phrasebook2 || [])].reduce((acc: any[], g: any) => {
  if (!acc.some((x) => x.id === g.id)) acc.push(g);
  return acc;
}, []);
export const allPhrases: Phrase[] = phraseGroups.flatMap((g) =>
  g.phrases.split("\n").filter(Boolean).map((line: string, i: number) => {
    const [en, ar] = line.split("|");
    return { id: g.id + "-" + i, en, ar, category: g };
  })
);
const phraseById = new Map(allPhrases.map((p) => [p.id, p]));
export const getPhrase = (id: string) => phraseById.get(id);

/* ---- grammar ---- */
export const grammarSections: any[] = raw.grammarSections;
export const allRules: Rule[] = grammarSections.flatMap((sec) => sec.items.map((item: any, i: number) => ({ ...item, id: sec.id + "-" + i, section: sec })));
const ruleById = new Map(allRules.map((r) => [r.id, r]));
export const getRule = (id: string) => ruleById.get(id);

/* ---- verbs ---- */
export const verbsData: Record<string, { ar: string; icon: string; items: any[] }> = raw.verbsData || {};
export const allVerbs: VerbItem[] = Object.entries(verbsData).flatMap(([cid, block]) =>
  block.items.map((it: any) => ({ ...it, cat: cid, catAr: block.ar, icon: block.icon }))
);

/* ---- Arabic-aware search (ported unchanged from the original app.js) ---- */
export const normalizeSearch = (s: unknown): string =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[\u200c\u200d\u200e\u200f]/g, "")
    .replace(/[-_\u2010-\u2015]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const searchVariants = (text: unknown): string[] => {
  const base = normalizeSearch(text);
  const out = new Set<string>([base]);
  const noArticle = base.split(" ").map((w) => (w.length > 3 && w.startsWith("ال") ? w.slice(2) : w)).join(" ");
  out.add(noArticle);
  const singular = base.split(" ").map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w)).join(" ");
  out.add(singular);
  out.add(noArticle.replace(/ /g, ""));
  out.add(singular.replace(/ /g, ""));
  return [...out].filter(Boolean);
};
const variantCache = new Map<string, string[]>();
const searchVariantsCached = (text: unknown): string[] => {
  const key = String(text ?? "");
  let v = variantCache.get(key);
  if (v) return v;
  v = searchVariants(key);
  if (variantCache.size < 20000) variantCache.set(key, v);
  return v;
};
export const makeMatcher = (raw: string) => {
  const qs = searchVariants(raw);
  if (!normalizeSearch(raw)) return (..._f: unknown[]) => true;
  return (...fields: unknown[]) => {
    const pool = new Set<string>();
    fields.forEach((f) => searchVariantsCached(f).forEach((v) => pool.add(v)));
    const arr = [...pool];
    return qs.some((q) => arr.some((n) => n.includes(q)));
  };
};

export const stats = {
  words: allWords.length,
  categories: categories.length,
  phrases: allPhrases.length,
  rules: allRules.length,
  verbs: allVerbs.length,
  phraseGroups: phraseGroups.length,
};
