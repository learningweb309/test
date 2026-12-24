/* ============================================================================
   Speech engine — text-to-speech with frame-accurate word tracking.

   Accuracy strategy
   1. The highlighted word is driven ONLY by the engine's own `boundary` events
      (charIndex) — never by guessed timers — and is painted synchronously
      inside the event handler (no React re-render, no debounce, no rAF delay),
      so the highlight lands on the same frame the audio reaches the word.
   2. Voices with `localService === true` are preferred: they are the ones that
      emit reliable word boundaries (network voices usually don't).
   3. If a voice still emits no boundary events we fall back to a weighted
      timeline anchored to the real `start` event. It never runs ahead of the last
      word, and is abandoned the instant a real boundary event arrives.
   4. Every utterance carries a request id; stale events from cancelled
      utterances are ignored, so the highlight can never "jump" or stay stuck.
   ========================================================================== */

export type Accent = "US" | "UK";
export type SpeedKey = "slow" | "normal" | "fast";

export const ACCENTS: Record<Accent, { lang: string; name: string; short: string; flag: string }> = {
  US: { lang: "en-US", name: "أمريكية", short: "US", flag: "🇺🇸" },
  UK: { lang: "en-GB", name: "بريطانية", short: "UK", flag: "🇬🇧" },
};

export const SPEEDS: Record<SpeedKey, { value: number; name: string; hint: string }> = {
  slow: { value: 0.35, name: "مبطّئ", hint: "نطق بطيء جداً وواضح — مناسب للمبتدئين والتكرار" },
  normal: { value: 0.82, name: "عادي", hint: "سرعة طبيعية هادئة" },
  fast: { value: 1.4, name: "مسرّع", hint: "نطق سريع — مناسب لتدريب الأذن" },
};

const FAVORITES: Record<string, string[]> = {
  "en-us": ["google us english", "samantha", "ava", "aria", "jenny", "guy", "davis", "andrew", "jane", "allison", "susan", "zira", "alex"],
  "en-gb": ["google uk english female", "google uk english male", "daniel", "serena", "kate", "libby", "ryan", "sonia", "arthur", "oliver", "hazel", "rishi"],
};

export const TOKEN_RE = /[A-Za-z0-9\u0600-\u06FF]+(?:['’][A-Za-z0-9\u0600-\u06FF]+)*/g;

export interface Token { start: number; end: number; text: string }
export const tokenize = (text: string): Token[] =>
  [...text.matchAll(TOKEN_RE)].map((m) => ({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, text: m[0] }));

/* ---------------- store (framework-agnostic pub/sub) ---------------- */
export interface SpeechState { sid: string | null; index: number; playing: boolean; pending: boolean }
let state: SpeechState = { sid: null, index: -1, playing: false, pending: false };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const set = (next: Partial<SpeechState>) => {
  state = { ...state, ...next };
  emit();
};
export const getSpeechState = () => state;
export const subscribeSpeech = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

/* ---------------- voices ---------------- */
const synth: SpeechSynthesis | null = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
export const speechSupported = !!synth;
let voices: SpeechSynthesisVoice[] = [];
const refreshVoices = () => {
  if (!synth) return [];
  try {
    voices = synth.getVoices() || [];
  } catch {
    voices = [];
  }
  return voices;
};
if (synth) {
  refreshVoices();
  try {
    synth.addEventListener("voiceschanged", refreshVoices);
  } catch {
    /* older browsers */
  }
}

const norm = (t: string) => String(t || "").replace("_", "-").toLowerCase();
export function pickVoice(langTag: string): SpeechSynthesisVoice | null {
  if (!voices.length) refreshVoices();
  const tag = norm(langTag);
  const exact = voices.filter((v) => norm(v.lang) === tag);
  const family = voices.filter((v) => norm(v.lang).startsWith("en"));
  const pool = exact.length ? exact : family;
  if (!pool.length) return null;
  const favs = FAVORITES[tag] || [];
  const score = (v: SpeechSynthesisVoice) => {
    const n = v.name.toLowerCase();
    const fav = favs.findIndex((f) => n.includes(f));
    let s = 0;
    if (v.localService) s += 1000; // reliable word boundaries
    if (fav >= 0) s += 200 - fav * 8;
    if (/natural|neural|enhanced|premium/.test(n)) s += 40;
    if (norm(v.lang) === tag) s += 60;
    if (v.default) s += 5;
    return s;
  };
  return [...pool].sort((a, b) => score(b) - score(a))[0] || null;
}

/* ---------------- playback ---------------- */
let reqId = 0;
let current: SpeechSynthesisUtterance | null = null; // keep a strong ref (Chrome GC bug)
let raf = 0;
let watchdog = 0;

const clearTimers = () => {
  cancelAnimationFrame(raf);
  clearTimeout(watchdog);
  raf = 0;
  watchdog = 0;
};

export const activeUtterance = () => current;

export function stopSpeech() {
  reqId++;
  clearTimers();
  current = null;
  if (synth) {
    try {
      synth.cancel();
    } catch {
      /* ignore */
    }
  }
  if (state.sid !== null || state.playing || state.pending) set({ sid: null, index: -1, playing: false, pending: false });
}

/* Weighted estimate used only when a voice never emits boundary events. */
function buildTimeline(text: string, tokens: Token[], rate: number) {
  const perChar = 66 / Math.max(rate, 0.25);
  const base = 90 / Math.max(rate, 0.25);
  const starts: number[] = [];
  let t = 0;
  tokens.forEach((tk, i) => {
    starts.push(t);
    const next = tokens[i + 1];
    const gap = next ? text.slice(tk.end, next.start) : "";
    const pause = /[.!?…]/.test(gap) ? 260 : /[,;:—–-]/.test(gap) ? 140 : 0;
    t += base + tk.text.length * perChar + pause / Math.max(rate, 0.5);
  });
  return starts;
}

export interface SpeakOptions {
  sid?: string;
  accent?: Accent;
  speed?: SpeedKey;
  rate?: number;
  lang?: string;
  onEnd?: () => void;
}

export function speak(text: string, opts: SpeakOptions = {}): boolean {
  if (!synth || !text) return false;
  const accent = opts.accent || "US";
  const lang = opts.lang || ACCENTS[accent].lang;
  const baseRate = opts.rate ?? SPEEDS[opts.speed || "normal"].value;
  const rate = Math.min(Math.max(baseRate * (lang === "en-GB" ? 0.97 : 1), 0.25), 2);
  const sid = opts.sid ?? null;
  const isEnglish = lang.toLowerCase().startsWith("en");

  // cancel whatever is playing; ids make late events from it harmless
  reqId++;
  const my = reqId;
  clearTimers();
  try {
    synth.cancel();
  } catch {
    /* ignore */
  }
  if (synth.paused) {
    try {
      synth.resume();
    } catch {
      /* ignore */
    }
  }

  const tokens = isEnglish || /[\u0600-\u06FF]/.test(text) ? tokenize(text) : [];
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = rate;
  const v = isEnglish ? pickVoice(lang) : null;
  if (v) u.voice = v;
  current = u;

  let startGuard = 0;
  let boundarySeen = false;
  let startedAt = 0;
  let lastIndex = -1;
  const timeline = buildTimeline(text, tokens, rate);

  const paint = (i: number) => {
    if (i === lastIndex || my !== reqId) return;
    lastIndex = i;
    set({ index: i });
  };

  const finish = () => {
    if (my !== reqId) return;
    clearTimeout(startGuard);
    clearTimers();
    current = null;
    set({ sid: null, index: -1, playing: false, pending: false });
    opts.onEnd?.();
  };

  const runFallback = () => {
    if (my !== reqId || boundarySeen || !tokens.length) return;
    const loop = () => {
      if (my !== reqId || boundarySeen) return;
      const el = performance.now() - startedAt;
      let i = 0;
      while (i < timeline.length - 1 && el >= timeline[i + 1]) i++;
      paint(i);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  };

  u.onstart = () => {
    if (my !== reqId) return;
    startedAt = performance.now();
    clearTimeout(startGuard);
    set({ sid, index: lastIndex, playing: true, pending: false });
    // a real boundary event normally arrives within a few ms of `start`
    watchdog = window.setTimeout(() => {
      if (my === reqId && !boundarySeen) runFallback();
    }, 320);
  };
  u.onboundary = (e: SpeechSynthesisEvent) => {
    if (my !== reqId || !tokens.length) return;
    if (e.name && e.name !== "word") return;
    boundarySeen = true;
    clearTimers();
    const off = e.charIndex ?? 0;
    let idx = tokens.findIndex((t) => off >= t.start && off < t.end);
    if (idx < 0) idx = tokens.findIndex((t) => t.start >= off);
    if (idx < 0) idx = tokens.length - 1;
    if (state.sid !== sid) set({ sid, playing: true, pending: false });
    paint(idx);
  };
  u.onend = finish;
  u.onerror = finish;

  set({ sid, index: -1, playing: false, pending: true });
  // if the engine never reports `start` (no voice / blocked), don't leave the UI "playing"
  startGuard = window.setTimeout(() => {
    if (my === reqId && !state.playing) finish();
  }, 6000);
  // some engines drop speak() issued in the same tick as cancel()
  window.setTimeout(() => {
    if (my !== reqId) return;
    try {
      synth.speak(u);
    } catch {
      finish();
    }
  }, 30);
  return true;
}

/* Safety: stop audio when the tab is hidden or the page is left. */
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopSpeech();
  });
  window.addEventListener("pagehide", stopSpeech);
}
