// @ts-nocheck
/* مؤثرات صوتية مولّدة داخلياً (Web Audio) — بلا ملفات خارجية:
   «ok»  : نغمة صاعدة مشرقة (ثلاث نغمات + رنين) للإجابة الصحيحة
   «bad» : نغمتان هابطتان منخفضتان (طنين ناعم) للإجابة الخاطئة */
let ctx = null;

const enabled = () => {
  try {
    const s = JSON.parse(localStorage.getItem("lughaty-settings") || "{}");
    return s.sounds !== false;
  } catch {
    return true;
  }
};

function ac() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try {
      ctx = new C();
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone(c, out, { f, to, t = 0, d = 0.25, type = "sine", g = 0.2, filter }) {
  const o = c.createOscillator();
  const env = c.createGain();
  const t0 = c.currentTime + 0.01 + t;
  o.type = type;
  o.frequency.setValueAtTime(f, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + d);
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(g, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  let node = o;
  if (filter) {
    const fl = c.createBiquadFilter();
    fl.type = "lowpass";
    fl.frequency.value = filter;
    o.connect(fl);
    node = fl;
  }
  node.connect(env);
  env.connect(out);
  o.start(t0);
  o.stop(t0 + d + 0.05);
}

export function playSfx(kind) {
  if (!enabled()) return;
  const c = ac();
  if (!c) return;
  const out = c.createGain();
  out.gain.value = 0.85;
  out.connect(c.destination);
  if (kind === "ok") {
    // C5 → E5 → G5 → C6 (رنين مشرق)
    [
      [523.25, 0],
      [659.25, 0.085],
      [783.99, 0.17],
      [1046.5, 0.26],
    ].forEach(([f, t], i) => {
      tone(c, out, { f, t, d: i === 3 ? 0.5 : 0.22, type: "triangle", g: 0.2 });
      tone(c, out, { f: f * 2, t, d: i === 3 ? 0.42 : 0.16, type: "sine", g: 0.05 });
    });
  } else {
    // نغمتان هابطتان خشنتان نسبياً (مختلفتان تماماً عن نغمة النجاح)
    tone(c, out, { f: 233, to: 175, t: 0, d: 0.22, type: "sawtooth", g: 0.16, filter: 900 });
    tone(c, out, { f: 175, to: 110, t: 0.2, d: 0.38, type: "sawtooth", g: 0.18, filter: 700 });
  }
}

if (typeof window !== "undefined") {
  const unlock = () => {
    ac();
    window.removeEventListener("pointerdown", unlock, true);
    window.removeEventListener("keydown", unlock, true);
  };
  window.addEventListener("pointerdown", unlock, true);
  window.addEventListener("keydown", unlock, true);
}
