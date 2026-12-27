// Small hooks used by the patched original bundle (must be imported before it).
import AR from "../data/translations.json";

const norm = (t) => String(t ?? "").split(/\s+/).filter(Boolean).join(" ");

/* ---------- Arabic translation beneath an English string ---------- */
globalThis.__lgAr = (jsx, text) => {
  const ar = AR[norm(text)];
  return ar ? jsx("span", { className: "ar-under", dir: "rtl", lang: "ar", "data-nohl": true, children: ar }) : null;
};

/* ---------- Long texts (weekly review): machine translation in small chunks ---------- */
let queue = Promise.resolve();
globalThis.__lgAutoTr = (text) => {
  const job = queue.then(async () => {
    const chunks = [];
    let cur = "";
    for (const part of norm(text).match(/[^.!?]+[.!?]*\s*/g) ?? [norm(text)]) {
      for (let piece = part; piece; piece = piece.slice(440)) {
        if (cur && (cur + piece.slice(0, 440)).length > 450) {
          chunks.push(cur);
          cur = "";
        }
        cur += piece.slice(0, 440);
      }
    }
    if (cur) chunks.push(cur);
    const out = [];
    for (const c of chunks) {
      const t = await globalThis.__lgTr(c);
      if (!t) return null;
      out.push(t);
    }
    return out.join(" ");
  });
  queue = job.catch(() => null);
  return queue;
};

/* ---------- TTS-safe text: never say "slash" (length preserved for word tracking) ---------- */
globalThis.__lgSpeak = (text) => String(text).replace(/[/\\\u2044\u2215\uFF0F]/g, ",");

/* ---------- Female voice selection for en-US / en-GB ---------- */
const NOVELTY =
  /espeak|compact|festival|mbrola|novelty|bad news|bells|boing|cellos|good news|whisper|zarvox|trinoids|organ|bubbles|albert|jester|superstar|wobble|fred|junior|ralph|eddy|\bflo\b|grandma|grandpa|reed|rocko|sandy|shelley|kathy/;
const FEMALE =
  /female|\baria|jenny|\bava\b|emma|michelle|\bana\b|samantha|allison|susan|joanna|salli|kendra|kimberly|\bivy\b|zira|nicky|victoria|sonia|libby|maisie|serena|\bkate\b|martha|stephanie|hazel|\bamy\b|olivia|bella|hollie|abbi|google us english|en-us-x-(tpf|sfg|iob|iog|tpc)|en-gb-x-(gba|gbc|gbg|fis)/;
const MALE =
  /\bmale\b|#male|\bguy\b|davis|andrew|brian|christopher|\beric\b|roger|steffan|\bryan\b|thomas|david|\bmark\b|\balex\b|daniel|oliver|arthur|george|aaron|rishi|james|\btony\b|jason|gordon|en-us-x-(tpd|iom|iol)|en-gb-x-(gbb|gbd|rjs)/;

const langOf = (v) => v.lang.replace("_", "-").toLowerCase();
const nameOf = (v) => `${v.name} ${v.voiceURI || ""}`.toLowerCase();

function score(v, noBoundary) {
  const n = v.name.toLowerCase();
  const id = nameOf(v);
  let s = 0;
  if (FEMALE.test(id)) s += 2000;
  if (/natural|neural|premium|enhanced|siri/.test(id)) s += 600;
  if (v.localService) s += 350;
  if (/^google/.test(n)) s -= 250;
  if (NOVELTY.test(n)) s -= 3000;
  if (noBoundary?.has(v.name)) s -= 50;
  return s;
}

const best = (list, noBoundary) => [...list].sort((a, b) => score(b, noBoundary) - score(a, noBoundary))[0] ?? null;

/** Best female (or unlabelled) voice of the exact accent. Returns null if only male/novelty voices exist,
 *  so the site's existing online voice for that accent is used instead. */
globalThis.__lgVoice = (voices, lang, noBoundary) =>
  best(
    voices.filter((v) => {
      const id = nameOf(v);
      return langOf(v) === lang && !NOVELTY.test(v.name.toLowerCase()) && (FEMALE.test(id) || !MALE.test(id));
    }),
    noBoundary,
  );

/** Last resort when the online voice fails (e.g. offline). */
globalThis.__lgFallback = (voices, lang, noBoundary) => {
  const l = lang.toLowerCase();
  const pre = l.slice(0, 2);
  const same = voices.filter((v) => langOf(v).startsWith(pre));
  return (
    globalThis.__lgVoice(voices, l, noBoundary) ??
    best(same.filter((v) => FEMALE.test(nameOf(v)) && !NOVELTY.test(v.name.toLowerCase())), noBoundary) ??
    best(same.filter((v) => langOf(v) === l), noBoundary) ??
    best(same, noBoundary) ??
    undefined
  );
};
