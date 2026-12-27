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
/* Policy: only a genuinely good FEMALE voice of the exact accent is used from the device
   (Microsoft "Natural/Online" voices, Apple enhanced/premium/Siri & named female voices, Android Google
   female voices, Chrome "Google US/UK English"). Old robotic SAPI / eSpeak voices and every male voice are
   rejected so the site's online female voice (Google TTS, clean & consistent) is used instead. */
const NOVELTY =
  /espeak|compact|festival|mbrola|novelty|bad news|bells|boing|cellos|good news|whisper|zarvox|trinoids|organ|bubbles|albert|jester|superstar|wobble|fred|junior|ralph|eddy|\bflo\b|grandma|grandpa|reed|rocko|sandy|shelley|kathy/;
const LEGACY = /desktop|\bsapi\b|microsoft (zira|hazel|susan|linda|catherine|heera|eva)\b(?!.*(online|natural))/;
const FEMALE =
  /female|\baria|jenny|\bava\b|emma|michelle|\bana\b|samantha|allison|susan|joanna|salli|kendra|kimberly|\bivy\b|zira|nicky|victoria|sonia|libby|maisie|serena|\bkate\b|martha|stephanie|hazel|\bamy\b|olivia|bella|hollie|abbi|google us english|en-us-x-(tpf|sfg|iob|iog|tpc)|en-gb-x-(gba|gbc|gbg|fis)/;
const MALE =
  /\bmale\b|#male|\bguy\b|davis|andrew|brian|christopher|\beric\b|roger|steffan|\bryan\b|thomas|david|\bmark\b|\balex\b|daniel|oliver|arthur|george|aaron|rishi|james|\btony\b|jason|gordon|en-us-x-(tpd|iom|iol)|en-gb-x-(gbb|gbd|rjs)/;
const isMale = (id) => MALE.test(id) && !/female/.test(id);

const langOf = (v) => v.lang.replace("_", "-").toLowerCase();
const nameOf = (v) => `${v.name} ${v.voiceURI || ""}`.toLowerCase();

function score(v, noBoundary) {
  const n = v.name.toLowerCase();
  const id = nameOf(v);
  let s = 0;
  if (FEMALE.test(id)) s += 1000;
  if (/online/.test(id) && /natural/.test(id)) s += 3000;
  else if (/natural|neural/.test(id)) s += 2600;
  if (/premium|enhanced|siri/.test(id)) s += 2200;
  if (/en-(us|gb)-x-/.test(id)) s += 700;
  if (/samantha|\bava\b|allison|serena|\bkate\b|stephanie|martha|nicky|joanna/.test(id)) s += 500;
  if (/^google/.test(n)) s += 400;
  if (LEGACY.test(id)) s -= 1500;
  if (NOVELTY.test(n)) s -= 5000;
  if (noBoundary?.has(v.name)) s -= 50;
  return s;
}

const best = (list, noBoundary) => [...list].sort((a, b) => score(b, noBoundary) - score(a, noBoundary))[0] ?? null;
const GOOD = 1700;

/** Best FEMALE voice of the exact accent that is good enough. Returns null otherwise, so the site's
 *  online female voice for that accent is used instead. */
globalThis.__lgVoice = (voices, lang, noBoundary) => {
  const v = best(
    voices.filter((v) => langOf(v) === lang && !isMale(nameOf(v)) && FEMALE.test(nameOf(v))),
    noBoundary,
  );
  return v && score(v, noBoundary) >= GOOD ? v : null;
};

/** Last resort when the online voice fails (e.g. offline). Female first, any accent-matching voice after. */
globalThis.__lgFallback = (voices, lang, noBoundary) => {
  const l = lang.toLowerCase();
  const pre = l.slice(0, 2);
  const same = voices.filter((v) => langOf(v).startsWith(pre) && !NOVELTY.test(v.name.toLowerCase()));
  const exact = same.filter((v) => langOf(v) === l);
  return (
    best(exact.filter((v) => FEMALE.test(nameOf(v)) && !isMale(nameOf(v))), noBoundary) ??
    best(same.filter((v) => FEMALE.test(nameOf(v)) && !isMale(nameOf(v))), noBoundary) ??
    best(exact, noBoundary) ??
    best(same, noBoundary) ??
    undefined
  );
};
