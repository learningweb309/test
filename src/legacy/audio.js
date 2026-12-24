// @ts-nocheck
/* =====================================================================
   لُغتي — محرّك النطق (US / UK) بجودة موحّدة
   ---------------------------------------------------------------------
   • المسار الأول: صوت سحابي عالي الجودة لكلا اللهجتين (en-US / en-GB) عبر
     عنصر <audio> — نفس المحرّك ونفس الجودة للّهجتين، مع تحميل مسبق (prefetch)
     وتخزين مؤقّت لإلغاء التأخّر، وتقسيم النصوص الطويلة إلى مقاطع متتابعة.
   • المسار الاحتياطي: speechSynthesis بعد ترتيب الأصوات حسب الجودة
     (Neural / Google / Premium ثم الأصوات المعروفة) وبدون تأخير مصطنع.
   • تتبّع الكلمات لحظة بلحظة (highlight) في المسارين.
   ===================================================================== */

export const ACCENTS = {
  US: { lang: "en-US", name: "أمريكية", short: "US", flag: "🇺🇸" },
  UK: { lang: "en-GB", name: "بريطانية", short: "UK", flag: "🇬🇧" },
};

/* سرعات النطق — مضبوطة لتكون طبيعية ومريحة في السحابي والمحلي */
export const SPEEDS = {
  slow: {
    value: 0.64,
    pb: 0.9,
    slowVoice: true,
    name: "مبطّئ",
    hint: "نطق بطيء وواضح — مناسب للمبتدئين والتكرار",
  },
  normal: { value: 0.93, pb: 0.97, slowVoice: false, name: "عادي", hint: "سرعة طبيعية مريحة" },
  fast: { value: 1.16, pb: 1.17, slowVoice: false, name: "مسرّع", hint: "نطق أسرع — لتدريب الأذن" },
};

export const WORD_RE = /[A-Za-z0-9\u0600-\u06FF]+(?:['’][A-Za-z0-9\u0600-\u06FF]+)*/g;
export const tokenize = (text) =>
  [...String(text).matchAll(WORD_RE)].map((m) => ({
    start: m.index ?? 0,
    end: (m.index ?? 0) + m[0].length,
    text: m[0],
  }));

/* ---------------------------- حالة التشغيل ---------------------------- */
let state = { sid: null, index: -1, playing: false, pending: false };
const listeners = new Set();
const emit = () => listeners.forEach((f) => f());
const setState = (p) => {
  state = { ...state, ...p };
  emit();
};
export const getState = () => state;
export const subscribe = (f) => (listeners.add(f), () => listeners.delete(f));

const synth = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
export const speechSupported = typeof window !== "undefined" && (typeof Audio !== "undefined" || !!synth);

/* ------------------------------ الأصوات ------------------------------- */
let voices = [];
const voiceCache = new Map();
const loadVoices = () => {
  if (!synth) return [];
  try {
    voices = synth.getVoices() || [];
  } catch {
    voices = [];
  }
  voiceCache.clear();
  return voices;
};
if (synth) {
  loadVoices();
  try {
    synth.addEventListener("voiceschanged", loadVoices);
  } catch {}
}
const norm = (l) => String(l || "").replace("_", "-").toLowerCase();

const NAME_HINTS = {
  "en-us": ["aria", "jenny", "guy", "ava", "andrew", "emma", "samantha", "allison", "joanna", "susan", "zira", "alex", "david", "mark"],
  "en-gb": ["sonia", "libby", "ryan", "maisie", "serena", "kate", "daniel", "oliver", "arthur", "martha", "hazel", "george", "susan"],
};

function scoreVoice(v, lang) {
  const n = v.name.toLowerCase();
  let s = 0;
  if (/natural|neural|online/.test(n)) s += 600;
  if (/google/.test(n)) s += 450;
  if (/premium|enhanced|siri/.test(n)) s += 400;
  const i = (NAME_HINTS[lang] || []).findIndex((x) => n.includes(x));
  if (i >= 0) s += 300 - i * 12;
  if (norm(v.lang) === lang) s += 140;
  if (/espeak|compact|festival|mbrola|novelty|bad news|bells|boing|cellos|good news|whisper|zarvox|trinoids|organ|bubbles/.test(n))
    s -= 800;
  if (v.localService) s += 15;
  if (v.default) s += 4;
  return s;
}

export function bestVoice(langIn) {
  if (!synth) return null;
  const lang = norm(langIn);
  if (voiceCache.has(lang)) return voiceCache.get(lang);
  if (!voices.length) loadVoices();
  const exact = voices.filter((v) => norm(v.lang) === lang);
  const base = lang.split("-")[0];
  const pool = exact.length ? exact : voices.filter((v) => norm(v.lang).startsWith(base));
  const pick = pool.length ? [...pool].sort((a, b) => scoreVoice(b, lang) - scoreVoice(a, lang))[0] : null;
  if (pick || voices.length) voiceCache.set(lang, pick);
  return pick;
}

/* ------------------------------ أدوات عامة ---------------------------- */
let gen = 0; // معرّف الجلسة الحالية
let cur = null; // الجلسة النشطة
let cloudFails = 0;
let cloudDownUntil = 0;
const cloudAvailable = () =>
  typeof Audio !== "undefined" &&
  Date.now() > cloudDownUntil &&
  (typeof navigator === "undefined" || navigator.onLine !== false);

const MAX_CHUNK = 170;
const ttsLang = (lang) => {
  const l = String(lang || "en-US").replace("_", "-");
  if (/^zh/i.test(l)) return "zh-CN";
  if (/^en-us$/i.test(l)) return "en-US";
  if (/^en-gb$/i.test(l)) return "en-GB";
  return l.split("-")[0].toLowerCase();
};
const ttsUrl = (text, tl, slow) =>
  `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text)}&ttsspeed=${slow ? "0.24" : "1"}`;

function splitLong(text, start, end, out) {
  let s = start;
  while (end - s > MAX_CHUNK) {
    let cut = -1;
    const seg = text.slice(s, s + MAX_CHUNK);
    const m = [...seg.matchAll(/[,،;:—–-]\s/g)].pop();
    if (m) cut = s + m.index + m[0].length;
    else {
      const sp = seg.lastIndexOf(" ");
      cut = sp > 30 ? s + sp + 1 : s + MAX_CHUNK;
    }
    out.push({ start: s, end: cut });
    s = cut;
  }
  if (end > s) out.push({ start: s, end });
}

export function makeChunks(text) {
  const parts = [];
  for (const m of text.matchAll(/[^.!?…؟\n]+[.!?…؟]*\s*|\n+/g)) {
    if (!m[0].trim()) continue;
    parts.push({ start: m.index, end: m.index + m[0].length });
  }
  const out = [];
  let c = null;
  for (const p of parts) {
    if (p.end - p.start > MAX_CHUNK) {
      if (c) (out.push(c), (c = null));
      splitLong(text, p.start, p.end, out);
      continue;
    }
    if (c && p.end - c.start <= MAX_CHUNK) c.end = p.end;
    else {
      if (c) out.push(c);
      c = { ...p };
    }
  }
  if (c) out.push(c);
  return out.length ? out : [{ start: 0, end: text.length }];
}

/* أوزان الكلمات لتوزيع التظليل على زمن المقطع الصوتي */
function timeline(text, toks) {
  const w = toks.map((t, i) => {
    const next = toks[i + 1];
    const gap = next ? text.slice(t.end, next.start) : text.slice(t.end);
    const pause = /[.!?…؟]/.test(gap) ? 5 : /[,;:،؛—–]/.test(gap) ? 2.4 : 0;
    return 1.7 + t.text.length + pause;
  });
  const total = w.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  return w.map((x) => {
    const s = acc / total;
    acc += x;
    return s;
  });
}

/* ------------------------- المسار السحابي (Audio) ---------------------- */
const audioCache = new Map();
function getAudio(url) {
  let a = audioCache.get(url);
  if (a && a.__bad) {
    audioCache.delete(url);
    a = null;
  }
  if (!a) {
    a = new Audio();
    a.preload = "auto";
    a.src = url;
    a.addEventListener("error", () => (a.__bad = true));
    audioCache.set(url, a);
    if (audioCache.size > 80) {
      const first = audioCache.keys().next().value;
      audioCache.delete(first);
    }
  }
  return a;
}
const keepPitch = (a) => {
  try {
    a.preservesPitch = true;
    a.webkitPreservesPitch = true;
    a.mozPreservesPitch = true;
  } catch {}
};

/** تحميل مسبق (عند مرور المؤشر / اللمس) لإزالة تأخّر أول نقرة */
export function prefetch(text, opts = {}) {
  try {
    text = String(text || "").trim();
    if (!text || text.length > MAX_CHUNK || !cloudAvailable()) return;
    const lang = opts.lang || ACCENTS[opts.accent || "US"]?.lang || "en-US";
    const sp = SPEEDS[opts.speed || "normal"] || SPEEDS.normal;
    getAudio(ttsUrl(text, ttsLang(lang), sp.slowVoice));
  } catch {}
}

function clearTimers(S) {
  cancelAnimationFrame(S.raf || 0);
  clearTimeout(S.stall);
  clearTimeout(S.kick);
  clearTimeout(S.pendingT);
  clearInterval(S.keep);
  S.raf = S.stall = S.kick = S.pendingT = S.keep = 0;
}

function finish(S) {
  if (S.gen !== gen) return;
  clearTimers(S);
  cur = null;
  setState({ sid: null, index: -1, playing: false, pending: false });
  try {
    S.opts.onEnd?.();
  } catch {}
}

function setIndex(S, i) {
  if (S.gen !== gen || i === S.lastIdx) return;
  S.lastIdx = i;
  setState({ index: i });
}

function startCloud(S) {
  const { chunks } = S;
  const run = (k) => {
    if (S.gen !== gen) return;
    if (k >= chunks.length) return finish(S);
    S.k = k;
    const ch = chunks[k];
    const a = getAudio(ch.url);
    S.audio = a;
    try {
      a.pause();
      a.currentTime = 0;
    } catch {}
    a.playbackRate = S.pb;
    keepPitch(a);
    let started = false;
    const cleanup = () => {
      a.onplaying = a.onended = a.onerror = null;
      clearTimeout(S.stall);
      cancelAnimationFrame(S.raf || 0);
    };
    S.stall = setTimeout(
      () => {
        if (!started && S.gen === gen) {
          cleanup();
          try {
            a.pause();
          } catch {}
          failCloud(S, k);
        }
      },
      k === 0 ? 5500 : 8000,
    );
    const loop = () => {
      if (S.gen !== gen) return;
      const d = isFinite(a.duration) && a.duration > 0 ? a.duration : (ch.est || 2) / S.pb;
      const p = Math.min(0.999, Math.max(0, (a.currentTime - 0.05) / Math.max(0.2, d - 0.12)));
      let i = 0;
      const fr = ch.fr;
      while (i < fr.length - 1 && p >= fr[i + 1]) i++;
      if (fr.length) setIndex(S, ch.t0 + i);
      S.raf = requestAnimationFrame(loop);
    };
    a.onplaying = () => {
      if (S.gen !== gen) return;
      if (!started) {
        started = true;
        clearTimeout(S.stall);
        cloudFails = 0;
        if (!state.playing || state.sid !== S.sid) setState({ sid: S.sid, playing: true, pending: false });
      }
      cancelAnimationFrame(S.raf || 0);
      S.raf = requestAnimationFrame(loop);
    };
    a.onended = () => {
      if (S.gen !== gen) return;
      cleanup();
      run(k + 1);
    };
    a.onerror = () => {
      if (S.gen !== gen) return;
      cleanup();
      a.__bad = true;
      failCloud(S, k);
    };
    let pr;
    try {
      pr = a.play();
    } catch (e) {
      cleanup();
      return failCloud(S, k);
    }
    pr?.catch?.((err) => {
      if (S.gen !== gen || started) return;
      cleanup();
      if (err && err.name === "AbortError") return;
      failCloud(S, k);
    });
    if (chunks[k + 1]) getAudio(chunks[k + 1].url);
  };
  run(0);
}

function failCloud(S, k) {
  if (S.gen !== gen) return;
  cloudFails++;
  if (cloudFails >= 2) cloudDownUntil = Date.now() + 90000;
  if (!synth) return finish(S);
  startLocal(S, S.chunks[k]?.start || 0);
}

/* ----------------------- المسار الاحتياطي (speechSynthesis) ------------ */
function startLocal(S, fromChar = 0) {
  if (!synth) return finish(S);
  const text = S.text.slice(fromChar);
  if (!text.trim()) return finish(S);
  const toks = tokenize(text);
  const base = S.toks.findIndex((t) => t.start >= fromChar);
  const off = base < 0 ? 0 : base;
  const rate = Math.min(Math.max(S.rate, 0.3), 2);
  const u = new SpeechSynthesisUtterance(text);
  u.lang = S.lang;
  u.rate = rate;
  u.pitch = 1;
  u.volume = 1;
  const isEn = S.lang.toLowerCase().startsWith("en");
  const v = isEn ? bestVoice(S.lang) : null;
  if (v) u.voice = v;
  const fr = timeline(text, toks);
  const estPerChar = 62 / rate; // ms
  let t0 = 0;
  let boundary = false;
  const my = S.gen;
  const startTimer = () => {
    if (S.gen !== gen || boundary || !toks.length) return;
    const loop = () => {
      if (S.gen !== gen || boundary) return;
      const total = text.length * estPerChar + toks.length * 80;
      const p = (performance.now() - t0) / total;
      let i = 0;
      while (i < fr.length - 1 && p >= fr[i + 1]) i++;
      setIndex(S, off + i);
      S.raf = requestAnimationFrame(loop);
    };
    S.raf = requestAnimationFrame(loop);
  };
  u.onstart = () => {
    if (S.gen !== my) return;
    t0 = performance.now();
    clearTimeout(S.pendingT);
    setState({ sid: S.sid, playing: true, pending: false });
    S.kick = setTimeout(startTimer, 380);
    // Chrome يوقف الأصوات البعيدة بعد ~15 ثانية: نبقيها حيّة
    if (v && !v.localService)
      S.keep = setInterval(() => {
        try {
          if (synth.speaking && !synth.paused) {
            synth.pause();
            synth.resume();
          }
        } catch {}
      }, 9000);
  };
  u.onboundary = (e) => {
    if (S.gen !== my || !toks.length || (e.name && e.name !== "word")) return;
    boundary = true;
    cancelAnimationFrame(S.raf || 0);
    const ci = e.charIndex ?? 0;
    let i = toks.findIndex((t) => ci >= t.start && ci < t.end);
    if (i < 0) i = toks.findIndex((t) => t.start >= ci);
    if (i < 0) i = toks.length - 1;
    if (state.sid !== S.sid) setState({ sid: S.sid, playing: true, pending: false });
    setIndex(S, off + i);
  };
  u.onend = () => S.gen === my && finish(S);
  u.onerror = (e) => {
    if (S.gen !== my) return;
    if (e && (e.error === "interrupted" || e.error === "canceled")) return;
    finish(S);
  };
  S.pendingT = setTimeout(() => {
    if (S.gen === my && !state.playing) finish(S);
  }, 7000);
  const go = () => {
    if (S.gen !== my) return;
    try {
      if (synth.paused) synth.resume();
      synth.speak(u);
    } catch {
      finish(S);
    }
  };
  if (synth.speaking || synth.pending) {
    try {
      synth.cancel();
    } catch {}
    setTimeout(go, 55);
  } else go();
}

/* -------------------------------- الواجهة ----------------------------- */
export function stop() {
  gen++;
  const S = cur;
  cur = null;
  if (S) {
    clearTimers(S);
    try {
      S.audio?.pause();
    } catch {}
  }
  if (synth) {
    try {
      if (synth.speaking || synth.pending) synth.cancel();
    } catch {}
  }
  if (state.sid !== null || state.playing || state.pending)
    setState({ sid: null, index: -1, playing: false, pending: false });
}

export function speak(textIn, opts = {}) {
  const text = String(textIn || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!text || !speechSupported) return false;
  const accent = opts.accent || "US";
  const lang = opts.lang || ACCENTS[accent]?.lang || "en-US";
  const sp = SPEEDS[opts.speed || "normal"] || SPEEDS.normal;
  const rate = opts.rate ?? sp.value;
  // تنظيف الجلسة السابقة
  gen++;
  if (cur) {
    clearTimers(cur);
    try {
      cur.audio?.pause();
    } catch {}
  }
  if (synth && (synth.speaking || synth.pending)) {
    try {
      synth.cancel();
    } catch {}
  }
  const S = {
    gen,
    text,
    lang,
    rate,
    sid: opts.sid ?? null,
    opts,
    toks: tokenize(text),
    lastIdx: -1,
    pb: opts.rate ? Math.min(Math.max(opts.rate, 0.6), 1.6) : sp.pb,
  };
  cur = S;
  setState({ sid: S.sid, index: -1, playing: false, pending: true });
  const useCloud = cloudAvailable() && !opts.local;
  if (useCloud) {
    const tl = ttsLang(lang);
    const slow = opts.rate ? opts.rate < 0.7 : sp.slowVoice;
    S.chunks = makeChunks(text).map((c) => {
      const seg = text.slice(c.start, c.end);
      const toks = S.toks.filter((t) => t.start >= c.start && t.start < c.end);
      const t0 = S.toks.findIndex((t) => t.start >= c.start);
      return {
        ...c,
        url: ttsUrl(seg.trim(), tl, slow),
        t0: Math.max(0, t0),
        fr: timeline(
          seg,
          toks.map((t) => ({ ...t, start: t.start - c.start, end: t.end - c.start })),
        ),
        est: seg.length * 0.072 + toks.length * 0.05,
      };
    });
    startCloud(S);
  } else startLocal(S, 0);
  return true;
}

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => document.hidden && stop());
  window.addEventListener("pagehide", stop);
  // تهيئة مبكرة عند أول لمسة: تحميل الأصوات وتجهيز المحرّك
  const warm = () => {
    loadVoices();
    try {
      bestVoice("en-US");
      bestVoice("en-GB");
    } catch {}
    window.removeEventListener("pointerdown", warm, true);
  };
  window.addEventListener("pointerdown", warm, true);
}
