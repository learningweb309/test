/**
 * Central speech engine + word highlighter for every audio feature.
 *
 * Sync strategy (never timer-estimated):
 *  1. "boundary" – device voice that reports word boundaries: highlight follows the engine's own events.
 *  2. "words"    – voice without boundary events: speech is segmented, one utterance per word,
 *                  and each highlight is driven by that utterance's start event.
 *  3. "audio"    – no matching device voice: one cached audio clip per word, driven by `playing`.
 */

export type Accent = "US" | "UK";
export type Speed = "slow" | "normal" | "fast";
export interface SpeakOpts {
  sid?: string | null;
  accent?: Accent;
  speed?: Speed;
  rate?: number;
  lang?: string;
  btn?: string;
  /** Explicit on-screen range (click-a-word). */
  range?: Range;
}
export interface SpeechState {
  sid: string | null;
  index: number;
  playing: boolean;
  pending: boolean;
  btn: string | null;
  accent: Accent | null;
}
interface Token { start: number; end: number; text: string }

const RATES: Record<Speed, { device: number; audio: number; slowVoice: boolean }> = {
  slow: { device: 0.62, audio: 0.85, slowVoice: true },
  normal: { device: 0.93, audio: 1, slowVoice: false },
  fast: { device: 1.25, audio: 1.3, slowVoice: false },
};

const TOKEN_RE = /[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}\p{N}]+)*/gu;
export const tokenize = (s: string): Token[] =>
  [...s.matchAll(TOKEN_RE)].map((m) => ({ start: m.index!, end: m.index! + m[0].length, text: m[0] }));
const norm = (s: string) => s.toLowerCase().replace(/['’]/g, "");
const ARABIC = /[\u0600-\u06FF]/;

/* ───────── state store ───────── */
const IDLE: SpeechState = { sid: null, index: -1, playing: false, pending: false, btn: null, accent: null };
let state: SpeechState = IDLE;
const subs = new Set<() => void>();
const setState = (p: Partial<SpeechState>) => {
  state = { ...state, ...p };
  subs.forEach((f) => f());
};
export const getState = () => state;
export const subscribe = (f: () => void) => {
  subs.add(f);
  return () => { subs.delete(f); };
};

/* ───────── voices ───────── */
const synth = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
let voices: SpeechSynthesisVoice[] = [];
const loadVoices = () => { voices = synth?.getVoices() ?? []; };
loadVoices();
synth?.addEventListener?.("voiceschanged", loadVoices);

const NB_KEY = "lughaty-noboundary";
const noBoundary = new Set<string>((() => {
  try { return JSON.parse(localStorage.getItem(NB_KEY) || "[]") as string[]; } catch { return []; }
})());
const markNoBoundary = (name: string) => {
  noBoundary.add(name);
  try { localStorage.setItem(NB_KEY, JSON.stringify([...noBoundary])); } catch { /* private mode */ }
};

const langOf = (v: SpeechSynthesisVoice) => v.lang.replace("_", "-").toLowerCase();
function scoreVoice(v: SpeechSynthesisVoice) {
  const n = v.name.toLowerCase();
  let s = 0;
  if (/natural|neural|premium|enhanced|siri/.test(n)) s += 300;
  if (v.localService) s += 500; // local voices report word boundaries and start instantly
  if (/^google/.test(n)) s -= 100;
  if (/samantha|daniel|zira|david|hazel|george|susan|kate|serena|aria|sonia|libby|jenny/.test(n)) s += 80;
  if (/espeak|compact|novelty|bad news|bells|boing|cellos|good news|whisper|zarvox|trinoids|organ|bubbles|albert|jester|superstar|wobble|fred|junior|ralph/.test(n)) s -= 900;
  if (noBoundary.has(v.name)) s -= 250;
  return s;
}
function pickVoice(lang: string): SpeechSynthesisVoice | null {
  if (!voices.length) loadVoices();
  const l = lang.toLowerCase();
  const base = l.split("-")[0];
  let pool = voices.filter((v) => langOf(v) === l);
  // Keep American/British distinct: never silently substitute another English accent.
  if (!pool.length && base !== "en") pool = voices.filter((v) => langOf(v).startsWith(base));
  return pool.sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] ?? null;
}

/* ───────── audio cache (LRU) ───────── */
const audioCache = new Map<string, HTMLAudioElement>();
const audioURL = (text: string, lang: string, slow: boolean) =>
  `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(lang)}&q=${encodeURIComponent(text)}&ttsspeed=${slow ? "0.24" : "1"}`;
function getAudio(url: string) {
  let a = audioCache.get(url);
  if (a && a.error) { audioCache.delete(url); a = undefined; }
  if (a) { audioCache.delete(url); audioCache.set(url, a); return a; }
  a = new Audio();
  a.preload = "auto";
  a.src = url;
  audioCache.set(url, a);
  if (audioCache.size > 200) audioCache.delete(audioCache.keys().next().value!);
  return a;
}
const langFor = (o: SpeakOpts) => o.lang || (o.accent === "UK" ? "en-GB" : "en-US");
const ttsLang = (l: string) => (/^zh/i.test(l) ? "zh-CN" : /^en-gb$/i.test(l) ? "en-GB" : /^en/i.test(l) ? "en-US" : l.split("-")[0]);

/** Warm the cache on hover – only when network audio would actually be used. */
export function prefetch(text: string, o: SpeakOpts = {}) {
  const lang = langFor(o);
  if (synth && (!voices.length || pickVoice(lang))) return;
  const first = tokenize(String(text || ""))[0];
  if (first) getAudio(audioURL(first.text, ttsLang(lang), RATES[o.speed || "normal"].slowVoice));
}

/* ───────── anchor + text location ───────── */
let lastClick: { el: Element; at: number } | null = null;
if (typeof document !== "undefined") {
  document.addEventListener("click", (e) => {
    // remember the button itself: its icon is swapped for the equaliser as soon as audio starts
    if (e.target instanceof Element) lastClick = { el: e.target.closest("button, a, [role=button]") ?? e.target, at: performance.now() };
  }, true);
}

const SKIP = 'button, [aria-hidden="true"], .tag, .num, .dd, [data-nohl], script, style, svg, textarea, select, .lg-caption';
interface Found { node: Text; start: number; end: number; n: string }

function collect(root: Element, latinOnly: boolean): Found[] {
  const out: Found[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || parent.closest(SKIP)) continue;
    if (!parent.getClientRects().length) continue;
    const text = node.nodeValue || "";
    for (const m of text.matchAll(TOKEN_RE)) {
      if (latinOnly && ARABIC.test(m[0])) continue;
      out.push({ node: node as Text, start: m.index!, end: m.index! + m[0].length, n: norm(m[0]) });
    }
  }
  return out;
}

function align(want: string[], have: Found[]): Found[] | null {
  const n = want.length;
  // contiguous match first
  outer: for (let i = 0; i + n <= have.length; i++) {
    for (let j = 0; j < n; j++) if (have[i + j].n !== want[j]) continue outer;
    return have.slice(i, i + n);
  }
  if (n < 2) return null;
  // ordered match allowing small interleaved extras (labels, item numbers…)
  for (let s = 0; s < have.length; s++) {
    if (have[s].n !== want[0]) continue;
    const picked = [have[s]];
    let k = s + 1;
    for (let j = 1; j < n; j++) {
      const limit = Math.min(have.length, k + 14);
      while (k < limit && have[k].n !== want[j]) k++;
      if (k >= limit) break;
      picked.push(have[k++]);
    }
    if (picked.length === n) return picked;
  }
  return null;
}

function locate(tokens: Token[], anchor: Element | null, sid: string | null): Range[] | null {
  if (!tokens.length) return null;
  const want = tokens.map((t) => norm(t.text));
  const latinOnly = !tokens.some((t) => ARABIC.test(t.text));
  const tryRoot = (el: Element) => {
    const hit = align(want, collect(el, latinOnly));
    return hit?.map((f) => {
      const r = document.createRange();
      r.setStart(f.node, f.start);
      r.setEnd(f.node, f.end);
      return r;
    });
  };
  const own = sid ? [...document.querySelectorAll(`[data-sid="${CSS.escape(sid)}"]`)] : [];
  // with a popup open, never highlight text hidden behind it
  const modal = document.querySelector(".modal");
  if (modal && anchor && !modal.contains(anchor)) anchor = null;
  let el: Element | null = anchor && anchor.isConnected ? anchor : (own[own.length - 1] ?? null);
  while (el && el !== document.body && el.id !== "lg-app") {
    for (const o of own) {
      if (el.contains(o)) {
        const r = tryRoot(o);
        if (r) return r;
      }
    }
    const r = tryRoot(el);
    if (r) return r;
    if (el.matches(".modal, main")) break;
    el = el.parentElement;
  }
  for (const o of own) {
    const r = tryRoot(o);
    if (r) return r;
  }
  return null;
}

/* ───────── highlight painter ───────── */
const HL = typeof CSS !== "undefined" && "highlights" in CSS && typeof Highlight !== "undefined";
let overlay: HTMLDivElement[] = [];
let overlayRaf = 0;
let caption: HTMLDivElement | null = null;

function clearPaint() {
  if (HL) CSS.highlights.delete("lg-word");
  overlay.forEach((d) => d.remove());
  overlay = [];
  cancelAnimationFrame(overlayRaf);
}
function paintRange(r: Range) {
  clearPaint();
  if (HL) {
    CSS.highlights.set("lg-word", new Highlight(r));
  } else {
    const draw = () => {
      const rects = [...r.getClientRects()];
      while (overlay.length < rects.length) {
        const d = document.createElement("div");
        d.className = "lg-overlay";
        document.body.appendChild(d);
        overlay.push(d);
      }
      rects.forEach((q, i) => {
        overlay[i].style.cssText = `left:${q.left - 2}px;top:${q.top - 1}px;width:${q.width + 4}px;height:${q.height + 2}px`;
      });
      overlayRaf = requestAnimationFrame(draw);
    };
    draw();
  }
  // keep the spoken word visible
  const box = r.getBoundingClientRect();
  const el = r.startContainer.parentElement;
  if (el && box.height && (box.top < 70 || box.bottom > window.innerHeight - 20)) {
    el.scrollIntoView({ block: "center", behavior: "smooth" });
  }
}
function removeCaption() {
  caption?.remove();
  caption = null;
}

/* ───────── playback session ───────── */
interface Session {
  id: number;
  text: string;
  toks: Token[];
  opts: SpeakOpts;
  anchor: Element | null;
  ranges: Range[] | null | undefined;
  utterances: SpeechSynthesisUtterance[];
  audio?: HTMLAudioElement;
  timer: number;
}
let gen = 0;
let cur: Session | null = null;
const alive = (s: Session) => s.id === gen;

function show(s: Session, i: number) {
  if (!alive(s) || i < 0 || i >= s.toks.length) return;
  if (state.index !== i || !state.playing) setState({ index: i, playing: true, pending: false });
  if (s.opts.range) return paintRange(s.opts.range);
  if (s.ranges === undefined || (s.ranges && !s.ranges[i]?.startContainer.isConnected)) {
    s.ranges = locate(s.toks, s.anchor, s.opts.sid ?? null);
  }
  if (s.ranges) return paintRange(s.ranges[i]);
  // Text isn't on screen: show a caption. Listening exercises stay hidden on purpose.
  if (s.opts.sid?.startsWith("t-")) return;
  if (!caption) {
    caption = document.createElement("div");
    caption.className = "lg-caption";
    caption.dir = "auto";
    document.body.appendChild(caption);
  }
  const from = Math.max(0, i - 5);
  caption.replaceChildren(
    ...s.toks.slice(from, from + 12).map((t, k) => {
      const span = document.createElement("span");
      span.textContent = t.text + " ";
      if (from + k === i) span.className = "on";
      return span;
    }),
  );
}

function teardown() {
  if (cur) {
    clearTimeout(cur.timer);
    if (cur.audio) {
      cur.audio.onplaying = cur.audio.onended = cur.audio.onerror = null;
      cur.audio.pause();
    }
    cur.utterances.forEach((u) => (u.onstart = u.onend = u.onerror = u.onboundary = null));
    cur = null;
  }
  if (synth && (synth.speaking || synth.pending)) synth.cancel();
  clearPaint();
  removeCaption();
}
export function stop() {
  gen++;
  teardown();
  if (state !== IDLE) setState(IDLE);
}
function finish(s: Session) {
  if (alive(s)) stop();
}

/** Sentence-sized pieces (keeps long passages from being cut off by browsers). */
function chunksOf(text: string, max = 200) {
  const out: { start: number; end: number }[] = [];
  const re = /[^.!?…؟\n]+[.!?…؟]*\s*|\n+/g;
  for (const m of text.matchAll(re)) {
    let a = m.index!;
    const b = a + m[0].length;
    while (b - a > max) {
      const cut = text.lastIndexOf(" ", a + max);
      const to = cut > a + 30 ? cut + 1 : a + max;
      out.push({ start: a, end: to });
      a = to;
    }
    if (text.slice(a, b).trim()) out.push({ start: a, end: b });
  }
  return out.length ? out : [{ start: 0, end: text.length }];
}

function utter(s: Session, text: string, voice: SpeechSynthesisVoice | null, lang: string) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  if (voice) u.voice = voice;
  u.rate = s.opts.rate ?? RATES[s.opts.speed || "normal"].device;
  s.utterances.push(u); // keep a reference so events are not garbage-collected
  return u;
}
const onSpeechError = (s: Session) => (e: SpeechSynthesisErrorEvent) => {
  if (!alive(s) || e.error === "interrupted" || e.error === "canceled") return;
  runAudio(s, langFor(s.opts));
};

/** Watchdog for a voice that never starts (broken/online-only voice). */
function guardStart(s: Session) {
  clearTimeout(s.timer);
  s.timer = window.setTimeout(() => {
    if (alive(s) && !state.playing) {
      if (synth) synth.cancel();
      runAudio(s, langFor(s.opts));
    }
  }, 4000);
}

function runBoundary(s: Session, voice: SpeechSynthesisVoice | null, lang: string) {
  const chunks = chunksOf(s.text);
  chunks.forEach((c, n) => {
    const raw = s.text.slice(c.start, c.end);
    const local = tokenize(raw);
    const first = s.toks.findIndex((t) => t.start >= c.start);
    const u = utter(s, raw, voice, lang);
    let boundaries = 0;
    let check = 0;
    u.onstart = () => {
      if (!alive(s)) return;
      clearTimeout(s.timer);
      show(s, first);
      // capability detection (once per voice): a boundary-capable voice reports its 2nd word quickly
      if (voice && local.length >= 4) {
        check = window.setTimeout(() => {
          if (alive(s) && boundaries < 2) {
            markNoBoundary(voice.name);
            s.utterances.forEach((x) => (x.onstart = x.onend = x.onerror = x.onboundary = null));
            s.utterances = [];
            synth!.cancel();
            runWords(s, voice, lang, Math.max(0, first));
          }
        }, 1800 / Math.min(1, u.rate));
        s.timer = check;
      }
    };
    u.onboundary = (e) => {
      if (!alive(s) || (e.name && e.name !== "word")) return;
      boundaries++;
      let i = local.findIndex((t) => e.charIndex >= t.start && e.charIndex < t.end);
      if (i < 0) i = local.findIndex((t) => t.start >= e.charIndex);
      if (i >= 0) show(s, first + i);
    };
    u.onend = () => {
      clearTimeout(check);
      // short sentences can end before the watchdog: remember for next time
      if (alive(s) && voice && local.length >= 3 && boundaries === 0) markNoBoundary(voice.name);
      if (n === chunks.length - 1) finish(s);
    };
    u.onerror = onSpeechError(s);
    synth!.speak(u);
  });
  guardStart(s);
}

function runWords(s: Session, voice: SpeechSynthesisVoice | null, lang: string, from = 0) {
  // Queue in small batches so very long texts stay responsive.
  const batch = (at: number) => {
    const end = Math.min(s.toks.length, at + 24);
    for (let i = at; i < end; i++) {
      const t = s.toks[i];
      const punct = s.text.slice(t.end).match(/^[.,!?;:]/)?.[0] ?? "";
      const u = utter(s, t.text + punct, voice, lang);
      u.onstart = () => { if (alive(s)) { clearTimeout(s.timer); show(s, i); } };
      u.onerror = onSpeechError(s);
      u.onend = () => {
        if (!alive(s)) return;
        if (i === s.toks.length - 1) finish(s);
        else if (i === end - 1) batch(end);
      };
      synth!.speak(u);
    }
  };
  batch(from);
  guardStart(s);
}

function runAudio(s: Session, lang: string) {
  clearTimeout(s.timer);
  const speed = RATES[s.opts.speed || "normal"];
  const urls = s.toks.map((t) => audioURL(t.text, ttsLang(lang), speed.slowVoice));
  let failed = false;
  const fail = () => {
    if (!alive(s) || failed) return;
    failed = true;
    clearTimeout(s.timer);
    const any = voices.find((v) => langOf(v).startsWith(lang.slice(0, 2).toLowerCase()));
    if (synth && any && !s.utterances.some((u) => u.voice === any)) {
      s.audio?.pause();
      runBoundary(s, any, any.lang);
    } else {
      finish(s);
      window.dispatchEvent(new CustomEvent("lg-toast", { detail: "تعذّر تشغيل الصوت — تحقّق من الاتصال أو أصوات الجهاز" }));
    }
  };
  const play = (i: number) => {
    if (!alive(s)) return;
    if (i >= urls.length) return finish(s);
    const a = getAudio(urls[i]);
    s.audio = a;
    a.currentTime = 0;
    a.playbackRate = speed.audio;
    a.preservesPitch = true;
    a.onplaying = () => { clearTimeout(s.timer); show(s, i); };
    a.onended = () => play(i + 1);
    a.onerror = fail;
    clearTimeout(s.timer);
    s.timer = window.setTimeout(fail, 5000);
    a.play().catch((e: Error) => { if (e.name !== "AbortError") fail(); });
    urls.slice(i + 1, i + 3).forEach(getAudio);
  };
  play(0);
}

export function speak(input: string, opts: SpeakOpts = {}) {
  const text = String(input || "").replace(/\s+/g, " ").trim();
  const toks = tokenize(text);
  if (!toks.length) return false;
  gen++;
  teardown();
  const recent = lastClick && performance.now() - lastClick.at < 700 ? lastClick.el : null;
  const s: Session = { id: gen, text, toks, opts, anchor: recent, ranges: undefined, utterances: [], timer: 0 };
  cur = s;
  setState({ sid: opts.sid ?? null, index: -1, playing: false, pending: true, btn: opts.btn ?? null, accent: opts.accent ?? null });
  const lang = langFor(opts);
  if (!voices.length) loadVoices();
  const voice = synth ? pickVoice(lang) : null;
  if (synth && (voice || !voices.length)) {
    // Chrome's "Google …" network voices never emit word events
    if (voice && toks.length > 1 && (noBoundary.has(voice.name) || /^google/i.test(voice.name))) runWords(s, voice, lang);
    else runBoundary(s, voice, voice?.lang || lang);
  } else runAudio(s, lang);
  return true;
}

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => document.hidden && stop());
  window.addEventListener("pagehide", stop);
  window.addEventListener("hashchange", stop);
}

/* ───────── click any English word inside study material ───────── */
export function speakWordAt(x: number, y: number, accent: Accent, speed: Speed) {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
  };
  let node: Node | undefined;
  let offset = 0;
  const p = doc.caretPositionFromPoint?.(x, y);
  if (p) { node = p.offsetNode; offset = p.offset; }
  else {
    const r = document.caretRangeFromPoint?.(x, y);
    if (r) { node = r.startContainer; offset = r.startOffset; }
  }
  if (!node || node.nodeType !== Node.TEXT_NODE) return;
  const hit = tokenize(node.nodeValue || "").find((t) => offset >= t.start && offset <= t.end);
  if (!hit || ARABIC.test(hit.text)) return;
  const range = document.createRange();
  range.setStart(node, hit.start);
  range.setEnd(node, hit.end);
  const box = range.getBoundingClientRect();
  if (x < box.left - 3 || x > box.right + 3 || y < box.top - 3 || y > box.bottom + 3) return;
  speak(hit.text, { accent, speed, range, sid: "word-pick" });
}
