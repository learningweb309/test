// @ts-nocheck
/* =====================================================================
   لُغتي — مكوّنات الميزات الجديدة
   (قائمة المجالات، معاني/بدائل الكلمات، تصريفات الأفعال، ملاحظات القواعد،
    تسميع مكتبتي، نافذة المايك المطوّرة)
   ===================================================================== */
import { useState, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { Y, Z, We, re as SpeakBtn, gr, Ae, Vs, pp, Nt, Nn, Vn, Cp, br as Modal, Us, gp } from "./app.js";
import { SPEEDS, subscribe, getState, tokenize, stop as stopSpeech } from "./audio.js";
import { playSfx } from "./sfx.js";
import { listen, scoreSpeech, recSupported, recError, PASS_PCT, wordSim, abortListening } from "./speechRec.js";
import { GRAMMAR_NOTES, NOTE_KINDS } from "./grammarNotes.js";

/* ------------------------------ أدوات صغيرة ----------------------------- */
const useActiveIndex = (sid) =>
  useSyncExternalStore(
    subscribe,
    () => {
      const s = getState();
      return s.sid === sid ? s.index : -1;
    },
    () => -1,
  );

const stripTashkeel = (s) =>
  String(s || "")
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/\s+/g, " ")
    .trim();
const arNorm = (s) =>
  stripTashkeel(s)
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي");
const arKey = (s) =>
  arNorm(s)
    .replace(/[^\u0600-\u06FF\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((w) => (w.length > 3 && w.startsWith("ال") ? w.slice(2) : w))
    .join(" ");
const splitMeanings = (s) =>
  String(s || "")
    .split(/[\/،,؛;·|]|\sأو\s|\s[-–—]\s/)
    .map((x) => x.replace(/\(.*?\)/g, "").trim())
    .filter(Boolean);

/* ---------------------------- أداة سرعة النطق --------------------------- */
export function SpeedSeg({ value, onChange, label = "سرعة النطق" }) {
  return (
    <div className="audio-bar speed-seg" role="group" aria-label={label}>
      <span className="lbl">
        <Z name="turtle" style={{ width: 16, height: 16 }} /> {label}
      </span>
      <div className="seg sm">
        {Object.keys(SPEEDS).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={value === k}
            title={SPEEDS[k].hint}
            onClick={(e) => {
              e.stopPropagation();
              onChange(k);
            }}
          >
            <Z
              name={k === "slow" ? "turtle" : k === "fast" ? "rabbit" : "speaker"}
              style={{ width: 15, height: 15 }}
            />
            {SPEEDS[k].name}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============================ قائمة المجالات ============================ */
export function DomainsMenu({ domains, onPick }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const down = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const key = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? domains.filter((d) => d.ar.includes(t) || d.en.toLowerCase().includes(t)) : domains;
  }, [q, domains]);
  return (
    <div className="domains-menu" ref={ref}>
      <button
        type="button"
        className={`dm-trigger ${open ? "open" : ""}`}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen(!open)}
      >
        <span className="dm-ic" aria-hidden="true">
          🗂️
        </span>
        <span className="dm-t">المجالات</span>
        <span className="dm-n">{Y(domains.length)}</span>
        <Z name="chev" className="dm-chev" />
      </button>
      {open && (
        <div className="dd-panel dm-panel" role="listbox" aria-label="المجالات">
          <label className="field">
            <Z name="search" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث عن مجال…"
              aria-label="ابحث عن مجال"
              autoFocus
            />
          </label>
          <div className="dd-list">
            {list.map((d) => (
              <button
                key={d.id}
                type="button"
                role="option"
                className="dd-item"
                onClick={() => {
                  setOpen(false);
                  onPick(d);
                }}
              >
                <span className="di">{d.icon}</span>
                <span className="dt">
                  {d.ar}
                  <small lang="en">{d.en}</small>
                </span>
                <span className="dn">{Y(d.wordList.length)}</span>
              </button>
            ))}
            {!list.length && <p className="muted dm-empty">لا توجد نتائج مطابقة.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

/* ====================== معاني عربية + بدائل بحسب المعنى ===================== */
function cleanSenses(list, primary) {
  const prim = new Set([arKey(primary), ...splitMeanings(primary).map(arKey)].filter(Boolean));
  const seen = new Set();
  const out = [];
  (list || []).forEach((raw) => {
    const t = stripTashkeel(raw).replace(/[()]/g, "").trim();
    if (!t || /[A-Za-z]/.test(t) || t.length > 30) return;
    const k = arKey(t);
    if (!k || seen.has(k) || prim.has(k)) return;
    for (const p of prim) if (p && (p === k || (k.length > 3 && p.length > 3 && (p.includes(k) || k.includes(p))))) return;
    seen.add(k);
    out.push(t);
  });
  return out.slice(0, 10);
}

let en2ar = null;
function lookupAr(term) {
  if (!en2ar) {
    en2ar = new Map();
    Nt.forEach((w) => {
      const k = w.en.toLowerCase().trim();
      if (!en2ar.has(k)) en2ar.set(k, w.ar);
    });
    Nn.forEach((v) => {
      const k = v.v.toLowerCase().trim();
      if (!en2ar.has(k)) en2ar.set(k, v.ar);
    });
    Vn.forEach((p) => {
      const k = String(p.en || "")
        .toLowerCase()
        .replace(/[.!?]+$/, "")
        .trim();
      if (k && !en2ar.has(k)) en2ar.set(k, p.ar);
    });
  }
  const k = term.toLowerCase().trim();
  return en2ar.get(k) || en2ar.get(k.replace(/^to /, "")) || null;
}

function useArabic(term) {
  const local = useMemo(() => lookupAr(term), [term]);
  const [ar, setAr] = useState(local);
  useEffect(() => {
    if (local) return setAr(local);
    let live = true;
    setAr(null);
    Cp(term, "en", "ar")
      .then((r) => live && setAr(r))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [term, local]);
  return ar;
}

function buildSentence(example, word, term) {
  if (!example || !word) return null;
  const esc = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = new RegExp(`\\b${esc}(es|s)?\\b`, "i").exec(example);
  if (!m) return null;
  let rep = term;
  if (m[1] && !/\s/.test(term)) rep = term + (/(s|x|z|ch|sh|o)$/.test(term) ? "es" : "s");
  if (m.index === 0) rep = rep[0].toUpperCase() + rep.slice(1);
  let before = example.slice(0, m.index);
  const after = example.slice(m.index + m[0].length);
  const am = /\b(a|an)\s$/i.exec(before);
  if (am) {
    const art = /^[aeiou]/i.test(rep) && !/^(uni|use|eu|one)/i.test(rep) ? "an" : "a";
    before = before.slice(0, am.index) + (am[1][0] === "A" ? art[0].toUpperCase() + art.slice(1) : art) + " ";
  }
  return { text: before + rep + after, hit: [before.length, before.length + rep.length] };
}

/** جملة/عبارة مع تظليل أثناء النطق + تمييز بصري للكلمة البديلة */
function HitText({ text, hit, sid, as: Tag = "span", className = "" }) {
  const idx = useActiveIndex(sid);
  const toks = useMemo(() => tokenize(text), [text]);
  const range = (from, to) => {
    const out = [];
    let pos = from;
    toks.forEach((t, i) => {
      if (t.start < from || t.end > to) return;
      if (t.start > pos) out.push(text.slice(pos, t.start));
      out.push(
        <span key={i} className={`tok ${i === idx ? "on" : ""}`}>
          {t.text}
        </span>,
      );
      pos = t.end;
    });
    if (pos < to) out.push(text.slice(pos, to));
    return out;
  };
  const [h0, h1] = hit || [0, 0];
  return (
    <Tag className={`speakable ${className}`} lang="en" dir="ltr">
      {range(0, h0)}
      {h1 > h0 && <mark className="alt-mark">{range(h0, h1)}</mark>}
      {range(h1, text.length)}
    </Tag>
  );
}

function AltRow({ term, word, example, speed, sid }) {
  const ar = useArabic(term);
  const sentence = useMemo(() => buildSentence(example, word, term), [example, word, term]);
  const text = sentence ? sentence.text : term;
  const hit = sentence ? sentence.hit : [0, term.length];
  const idx = useActiveIndex(sid);
  return (
    <div className={`alt-row ${idx >= 0 ? "is-playing" : ""}`}>
      <div className="alt-main">
        <SpeakBtn text={text} sid={sid} speed={speed} title={`استمع — ${SPEEDS[speed].name}`} />
        {sentence ? (
          <b className="alt-term" lang="en" dir="ltr">
            {term}
          </b>
        ) : (
          <HitText as="b" className="alt-term" text={term} hit={[0, term.length]} sid={sid} />
        )}
        <span className={`alt-ar ${ar ? "" : "ghost"}`} aria-label="الترجمة">
          {ar || "…"}
        </span>
      </div>
      {sentence && <HitText as="p" className="alt-sent" text={text} hit={hit} sid={sid} />}
    </div>
  );
}

function Alternatives({ word, kind, groups, total, example }) {
  const { settings } = Ae();
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [speed, setSpeed] = useState(settings.speed || "normal");
  const shown = more ? groups : groups.slice(0, 4);
  return (
    <details
      className="sense alt-block"
      onClick={(e) => e.stopPropagation()}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>بدائل حسب المعنى والصياغة ({Y(total)})</summary>
      {open && (
        <div className="alt-body">
          <SpeedSeg value={speed} onChange={setSpeed} />
          {shown.map((g, gi) => (
            <div className="alt-group" key={gi}>
              {g.context && (
                <div className="alt-ctx">
                  <span>المعنى</span>
                  <em lang="en" dir="ltr">
                    {g.context}
                  </em>
                </div>
              )}
              <div className="alt-rows">
                {g.terms.slice(0, 8).map((t, ti) => (
                  <AltRow
                    key={`${gi}-${ti}-${t}`}
                    term={t}
                    word={word}
                    example={example}
                    speed={speed}
                    sid={`alt-${kind}-${word}-${gi}-${ti}`}
                  />
                ))}
              </div>
            </div>
          ))}
          {groups.length > 4 && (
            <button type="button" className="alt-more" onClick={() => setMore(!more)}>
              {more ? "عرض أقل" : `عرض ${Y(groups.length - 4)} مجموعات أخرى`}
            </button>
          )}
          <small className="alt-note">
            الكلمة الملوّنة هي البديل المقترح؛ قد تحتاج الجملة إلى تعديل بسيط في الصياغة بحسب السياق.
          </small>
        </div>
      )}
    </details>
  );
}

function ArabicSenses({ senses, primary }) {
  return (
    <details className="sense ar-senses" onClick={(e) => e.stopPropagation()}>
      <summary>معاني عربية محتملة أخرى ({Y(senses.length)})</summary>
      <div className="ar-body">
        {primary && (
          <p className="ar-primary">
            المعنى الأساسي: <b>{splitMeanings(primary)[0] || primary}</b>
          </p>
        )}
        <ol className="ar-list">
          {senses.map((s, i) => (
            <li key={s}>
              <span className="n">{Y(i + 1)}</span>
              <span className="t">{s}</span>
            </li>
          ))}
        </ol>
        <small>تُعرض المعاني الأقرب استعمالاً؛ والمعنى الأنسب يتحدد من سياق الجملة.</small>
      </div>
    </details>
  );
}

export function SenseBlock({ word, kind, ar, example }) {
  const senses = useMemo(() => (kind === "phrase" ? [] : cleanSenses(Vs(word, kind), ar)), [word, kind, ar]);
  const groups = useMemo(() => pp(word, kind).filter((g) => g.terms.length), [word, kind]);
  const total = useMemo(() => groups.reduce((n, g) => n + g.terms.length, 0), [groups]);
  const ex = useMemo(() => {
    if (example) return example;
    if (kind === "phrase") return "";
    const k = word.toLowerCase();
    return Nt.find((w) => w.en.toLowerCase() === k)?.example || "";
  }, [word, kind, example]);
  if (!senses.length && !groups.length) return null;
  return (
    <>
      {senses.length > 0 && <ArabicSenses senses={senses} primary={ar} />}
      {groups.length > 0 && <Alternatives word={word} kind={kind} groups={groups} total={total} example={ex} />}
    </>
  );
}

/* ============================== تصريفات الفعل ============================== */
export function VerbForms({ m }) {
  const { settings } = Ae();
  const [speed, setSpeed] = useState(settings.speed || "normal");
  const forms = [
    ["المصدر", m.v],
    ["الماضي", m.ps],
    ["التصريف الثالث", m.pp],
    ["he / she / it", m.s],
    ["V-ing", m.ing],
  ].filter(([, f]) => f);
  const all = forms.map(([, f]) => f).join(", ");
  const idx = useActiveIndex("vf-all");
  // تحويل رقم الكلمة (token) إلى رقم الخلية
  const cellOf = useMemo(() => {
    const map = [];
    forms.forEach(([, f], ci) => tokenize(f).forEach(() => map.push(ci)));
    return map;
  }, [all]);
  const activeCell = idx >= 0 ? cellOf[idx] : -1;
  return (
    <div className="vforms">
      <SpeedSeg value={speed} onChange={setSpeed} />
      <div className="forms">
        {forms.map(([label, f], i) => {
          const sid = `vf-${i}`;
          return (
            <div className={`form-cell vf-cell ${activeCell === i ? "is-active" : ""}`} key={label}>
              <small>{label}</small>
              <div className="vf-row">
                <We as="b" text={f} sid={sid} />
                <SpeakBtn text={f} sid={sid} speed={speed} title={`اسمع: ${f}`} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="audio-bar">
        <SpeakBtn
          text={all}
          sid="vf-all"
          speed={speed}
          variant="pill"
          icon="book"
          label="اسمع كل التصريفات"
          title="اسمع كل التصريفات بالترتيب"
        />
        <span className="vf-seq" lang="en" dir="ltr">
          {forms.map(([, f], i) => (
            <span key={i} className={`vf-chip ${activeCell === i ? "on" : ""}`}>
              {f}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

/* ============================ ملاحظات القواعد ============================ */
export function GrammarNotes({ ruleId }) {
  const notes = GRAMMAR_NOTES[ruleId];
  if (!notes || !notes.length) return null;
  return (
    <>
      <div className="m-sec">ملاحظات ونصائح إضافية</div>
      <div className="gnotes">
        {notes.map(([kind, text], i) => {
          const k = NOTE_KINDS[kind] || NOTE_KINDS.tip;
          return (
            <div className={`gnote gn-${kind}`} key={i}>
              <span className="gn-ic" aria-hidden="true">
                {k.icon}
              </span>
              <div>
                <b>{k.label}</b>
                <p>{text}</p>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ================================ المايك ================================ */
function MicBadge({ state, pct }) {
  const C = 2 * Math.PI * 30;
  if (state === "result") {
    const ok = pct >= PASS_PCT;
    return (
      <div className={`ring mic-ring ${ok ? "pass" : "fail"}`}>
        <svg viewBox="0 0 74 74">
          <circle className="bg" cx="37" cy="37" r="30" />
          <circle className="fg" cx="37" cy="37" r="30" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} />
        </svg>
        <b>{Y(Math.round(pct))}%</b>
      </div>
    );
  }
  return (
    <div className={`mic-badge ${state}`} aria-hidden="true">
      {state === "listening" ? (
        <span className="mb-bars">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      ) : (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="17" y="6" width="14" height="23" rx="7" />
          <path d="M11 22.5a13 13 0 0 0 26 0" />
          <path d="M24 35.5V42M18 42h12" />
          <path className="w1" d="M5.5 16.5c-1.4 3.4-1.4 7.4 0 10.8" opacity=".55" />
          <path className="w2" d="M42.5 16.5c1.4 3.4 1.4 7.4 0 10.8" opacity=".55" />
        </svg>
      )}
    </div>
  );
}

export function MicModal({ text, ar, label, lang }) {
  const { closeModal, mic, recordMic, settings, toast } = Ae();
  const speakFn = gr();
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [res, setRes] = useState(null);
  const handle = useRef(null);
  const best = mic[text] || 0;
  const recLang = lang === "ar" ? "ar-SA" : settings.accent === "UK" ? "en-GB" : "en-US";

  const start = () => {
    if (!recSupported) return toast(recError("unsupported"));
    if (listening) return handle.current?.stop();
    stopSpeech();
    setRes(null);
    setInterim("");
    handle.current = listen({
      lang: recLang,
      target: text,
      onState: setListening,
      onInterim: setInterim,
      onResult: (alts) => {
        const r = scoreSpeech(text, alts);
        setRes(r);
        setInterim("");
        playSfx(r.pct >= PASS_PCT ? "ok" : "bad");
        if (r.pct > 0) recordMic(text, r.pct);
      },
      onError: (code) => {
        setListening(false);
        toast(recError(code));
        if (code === "no-speech") playSfx("bad");
      },
    });
  };
  useEffect(() => {
    if (settings.micAuto) {
      const t = setTimeout(start, 450);
      return () => clearTimeout(t);
    }
  }, []);
  useEffect(() => () => abortListening(), []);

  const state = listening ? "listening" : res ? "result" : "idle";
  return (
    <Modal onClose={closeModal} label="تدريب النطق">
      <div className="modal-body" style={{ paddingTop: "2.6rem" }}>
        <span className="tag m-cat">
          <Z name="mic" style={{ width: 14, height: 14 }} /> {label || "تدريب النطق"}
        </span>
        <div>
          <We as="h2" className="m-title phrase" text={text} sid="mic-target" />
          {ar && (
            <p className="muted" style={{ marginTop: ".4rem" }}>
              {ar}
            </p>
          )}
          {best > 0 && (
            <p className="tag gold" style={{ marginTop: ".6rem" }}>
              ★ أفضل نتيجة: {Y(Math.round(best))}%
            </p>
          )}
        </div>
        <div className="audio-bar">
          <button className="pill-btn" onClick={() => speakFn(text, { sid: "mic-target", speed: "normal" })}>
            <Z name="speaker" /> نطق عادي
          </button>
          <button className="pill-btn" onClick={() => speakFn(text, { sid: "mic-target", speed: "slow" })}>
            <Z name="turtle" /> نطق مبطّئ
          </button>
        </div>
        <div className="mic-stage">
          <button
            className={`mic-btn ${listening ? "rec" : ""}`}
            onClick={start}
            aria-pressed={listening}
            aria-label="ابدأ أو أوقف التسجيل"
          >
            <Z name="mic" />
          </button>
          <small className="muted" style={{ fontWeight: 600 }}>
            {listening ? "أسمعك الآن… اقرأ بصوت واضح" : "اضغط المايك واقرأ الجملة"}
          </small>
          <div className="heard" aria-live="polite">
            {res?.words?.length ? (
              res.words.map((w, i) => (
                <span key={i} className={w.ok ? "w-ok" : "w-bad"}>
                  {w.w}
                </span>
              ))
            ) : (
              <span className="ph">{interim || "ما سمعته منك سيظهر هنا…"}</span>
            )}
          </div>
          {res?.heard && res.pct < 100 && (
            <small className="muted heard-raw" lang="en" dir="ltr">
              سمعتُ: “{res.heard}”
            </small>
          )}
          <div className="mic-status">
            <MicBadge state={state} pct={res?.pct || 0} />
            <div className="mic-verdict">
              <strong>{res ? res.verdict : listening ? "أسمعك الآن…" : "في انتظار صوتك"}</strong>
              {res && (
                <small className={res.pct >= PASS_PCT ? "ok" : "bad"}>
                  {res.pct >= PASS_PCT ? "✓ نطق مقبول" : "✗ حاول مرة أخرى"}
                </small>
              )}
            </div>
          </div>
        </div>
        <p className="muted" style={{ fontSize: ".82rem" }}>
          الصوت يتحوّل إلى نص داخل المتصفح ولا يُخزَّن لدينا. تُحفظ فقط أفضل نتيجة لكل جملة على هذا الجهاز.
        </p>
      </div>
    </Modal>
  );
}

/* ============================ تسميع مكتبتي ============================ */
const wnorm = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[^a-z0-9'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(a|an|the|to) /, "");
const lev = (a, b) => {
  const m = a.length,
    n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++)
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
};

function checkEnglish(input, item) {
  const u = wnorm(input);
  const t = wnorm(item.en);
  if (!u) return { ok: false };
  if (u === t) return { ok: true };
  if (t.length >= 6 && lev(u, t) <= 1) return { ok: true, near: true };
  return { ok: false };
}
function checkArabic(input, item) {
  const u = arKey(input);
  if (!u) return { ok: false };
  const extra = item.kind === "تعبير" ? [] : Vs(item.en, item.kind === "فعل" ? "verb" : "word").map(stripTashkeel);
  const targets = [...new Set([item.ar, ...splitMeanings(item.ar), ...extra].map(arKey).filter(Boolean))];
  for (const t of targets) {
    if (t === u) return { ok: true };
    if (t.length >= 3 && u.length >= 3 && wordSim(t, u) >= 0.84) return { ok: true, near: true };
    if (Math.min(t.length, u.length) >= 4 && (t.includes(u) || u.includes(t))) return { ok: true, near: true };
  }
  return { ok: false };
}

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export function Recitation() {
  const { saved, savedPhrases, savedVerbs } = Ae();
  const pools = useMemo(
    () => ({
      words: [...saved]
        .map((id) => Us(id))
        .filter(Boolean)
        .map((w) => ({ key: "w" + w.id, en: w.en, ar: w.ar, kind: "كلمة", emoji: w.emoji })),
      verbs: savedVerbs.map((v) => ({ key: "v" + v.v, en: v.v, ar: v.ar || "", kind: "فعل", emoji: "🏃" })),
      phrases: [...savedPhrases]
        .map((id) => gp(id))
        .filter(Boolean)
        .map((p) => ({ key: "p" + p.id, en: p.en, ar: p.ar, kind: "تعبير", emoji: "💬" })),
    }),
    [saved, savedPhrases, savedVerbs],
  );
  const [cfg, setCfg] = useState({
    words: true,
    verbs: true,
    phrases: true,
    mode: "write",
    dir: "ar2en",
    count: "all",
  });
  const [phase, setPhase] = useState("setup");
  const [deck, setDeck] = useState([]);
  const [pos, setPos] = useState(0);
  const [results, setResults] = useState([]);

  const available = (cfg.words ? pools.words.length : 0) + (cfg.verbs ? pools.verbs.length : 0) + (cfg.phrases ? pools.phrases.length : 0);
  const begin = (items) => {
    let d = shuffle(items);
    if (cfg.count !== "all") d = d.slice(0, +cfg.count);
    setDeck(d);
    setPos(0);
    setResults([]);
    setPhase("run");
  };
  const start = () =>
    begin([...(cfg.words ? pools.words : []), ...(cfg.verbs ? pools.verbs : []), ...(cfg.phrases ? pools.phrases : [])]);
  const record = (item, ok, extra = {}) => {
    setResults((r) => [...r, { item, ok, ...extra }]);
  };
  const next = () => {
    if (pos + 1 >= deck.length) setPhase("done");
    else setPos(pos + 1);
  };

  const total = pools.words.length + pools.verbs.length + pools.phrases.length;
  if (!total)
    return (
      <div className="empty recite-empty">
        <div className="em">🎙️</div>
        <h3>احفظ بعض العناصر أولاً</h3>
        <p>اضغط على القلب بجانب أي كلمة أو فعل أو تعبير ثم ارجع هنا لتبدأ التسميع.</p>
      </div>
    );

  if (phase === "setup")
    return (
      <div className="card recite-card">
        <span className="eyebrow">تسميع محفوظاتك</span>
        <h3 className="h3" style={{ margin: ".5rem 0 1.2rem" }}>
          اختبر نفسك كتابةً أو نطقاً
        </h3>
        <div className="rc-group">
          <span className="rc-label">ماذا تريد أن تُسمّع؟</span>
          <div className="chips">
            {[
              ["words", "📖 الكلمات", pools.words.length],
              ["verbs", "🏃 الأفعال", pools.verbs.length],
              ["phrases", "💬 التعبيرات", pools.phrases.length],
            ].map(([k, l, n]) => (
              <button
                key={k}
                type="button"
                className={`chip ${cfg[k] ? "on" : ""}`}
                disabled={!n}
                aria-pressed={cfg[k]}
                onClick={() => setCfg({ ...cfg, [k]: !cfg[k] })}
              >
                {l} <small>{Y(n)}</small>
              </button>
            ))}
          </div>
        </div>
        <div className="rc-group">
          <span className="rc-label">طريقة التسميع</span>
          <div className="seg">
            <button type="button" aria-pressed={cfg.mode === "write"} onClick={() => setCfg({ ...cfg, mode: "write" })}>
              ✍️ كتابي
            </button>
            <button type="button" aria-pressed={cfg.mode === "speak"} onClick={() => setCfg({ ...cfg, mode: "speak" })}>
              🎤 نطقي (بالمايك)
            </button>
          </div>
        </div>
        {cfg.mode === "write" && (
          <div className="rc-group">
            <span className="rc-label">اتجاه الكتابة</span>
            <div className="seg">
              <button type="button" aria-pressed={cfg.dir === "ar2en"} onClick={() => setCfg({ ...cfg, dir: "ar2en" })}>
                يظهر العربي ← أكتب الإنجليزي
              </button>
              <button type="button" aria-pressed={cfg.dir === "en2ar"} onClick={() => setCfg({ ...cfg, dir: "en2ar" })}>
                يظهر الإنجليزي ← أكتب العربي
              </button>
            </div>
          </div>
        )}
        {cfg.mode === "speak" && (
          <p className="muted rc-hint">
            سيظهر المعنى بالعربية وعليك نطق الكلمة أو التعبير بالإنجليزية بوضوح، ثم نقيّم نطقك ونخبرك بالنتيجة.
            {!recSupported && " (التعرّف على الصوت يعمل في Chrome أو Edge)"}
          </p>
        )}
        <div className="rc-group">
          <span className="rc-label">عدد الأسئلة</span>
          <div className="seg">
            {[
              ["all", "الكل"],
              ["10", "١٠"],
              ["20", "٢٠"],
            ].map(([k, l]) => (
              <button key={k} type="button" aria-pressed={cfg.count === k} onClick={() => setCfg({ ...cfg, count: k })}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="row" style={{ marginTop: "1.2rem" }}>
          <button className="btn btn-primary" disabled={!available} onClick={start}>
            ابدأ التسميع ({Y(cfg.count === "all" ? available : Math.min(+cfg.count, available))})
          </button>
          {!available && <span className="muted">اختر نوعاً واحداً على الأقل.</span>}
        </div>
      </div>
    );

  if (phase === "done") {
    const ok = results.filter((r) => r.ok).length;
    const pct = Math.round((ok / Math.max(1, results.length)) * 100);
    const wrong = results.filter((r) => !r.ok);
    return (
      <div className="card recite-card recite-done">
        <div className={`rd-score ${pct >= 70 ? "pass" : "fail"}`}>
          <b>{Y(pct)}%</b>
          <span>
            {Y(ok)} / {Y(results.length)}
          </span>
        </div>
        <h3 className="h3">{pct >= 90 ? "ممتاز! حفظك قوي 🎉" : pct >= 70 ? "جيد جداً، استمر 👏" : "تحتاج مراجعة بسيطة 💪"}</h3>
        {wrong.length > 0 && (
          <div className="rd-wrong">
            <b>للمراجعة ({Y(wrong.length)})</b>
            {wrong.map((r, i) => (
              <div className="rd-item" key={i}>
                <span className="n">{Y(i + 1)}</span>
                <SpeakBtn text={r.item.en} sid={`rd-${i}`} />
                <span lang="en" dir="ltr" className="en">
                  {r.item.en}
                </span>
                <span className="ar">{r.item.ar}</span>
              </div>
            ))}
          </div>
        )}
        <div className="row" style={{ justifyContent: "center", marginTop: "1.2rem" }}>
          {wrong.length > 0 && (
            <button className="btn btn-primary" onClick={() => begin(wrong.map((r) => r.item))}>
              أعد الأخطاء فقط
            </button>
          )}
          <button className="btn btn-ghost" onClick={start}>
            <Z name="refresh" /> تسميع جديد
          </button>
          <button className="btn btn-ghost" onClick={() => setPhase("setup")}>
            تغيير الإعدادات
          </button>
        </div>
      </div>
    );
  }

  const item = deck[pos];
  const Card = cfg.mode === "write" ? WriteCard : SpeakCard;
  return (
    <div className="card recite-card">
      <div className="rc-top">
        <span className="tag">
          السؤال {Y(pos + 1)} من {Y(deck.length)}
        </span>
        <span className="tag gold">
          ✓ {Y(results.filter((r) => r.ok).length)} · ✗ {Y(results.filter((r) => !r.ok).length)}
        </span>
        <button className="btn btn-ghost btn-sm" onClick={() => setPhase("setup")}>
          إنهاء
        </button>
      </div>
      <div className="rc-progress" aria-hidden="true">
        <i style={{ width: `${(pos / deck.length) * 100}%` }} />
      </div>
      <Card key={item.key + pos} item={item} dir={cfg.dir} last={pos + 1 >= deck.length} onDone={record} onNext={next} />
    </div>
  );
}

function WriteCard({ item, dir, last, onDone, onNext }) {
  const [val, setVal] = useState("");
  const [st, setSt] = useState("idle");
  const [near, setNear] = useState(false);
  const toEn = dir === "ar2en";
  const prompt = toEn ? item.ar : item.en;
  const inputRef = useRef(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  const check = () => {
    if (st !== "idle" || !val.trim()) return;
    const r = toEn ? checkEnglish(val, item) : checkArabic(val, item);
    setSt(r.ok ? "ok" : "bad");
    setNear(!!r.near);
    playSfx(r.ok ? "ok" : "bad");
    onDone(item, r.ok);
  };
  const skip = () => {
    if (st !== "idle") return;
    setSt("bad");
    playSfx("bad");
    onDone(item, false);
  };
  return (
    <div className="rc-body">
      <span className="tag">
        {item.emoji} {item.kind}
      </span>
      <p className="rc-prompt" lang={toEn ? "ar" : "en"} dir={toEn ? "rtl" : "ltr"}>
        {prompt}
      </p>
      {!toEn && <SpeakBtn text={item.en} sid={`rc-${item.key}`} variant="pill" label="اسمع" />}
      <p className="muted">{toEn ? "اكتب الكلمة أو التعبير بالإنجليزية" : "اكتب المعنى بالعربية"}</p>
      <form
        className="field"
        style={{ direction: toEn ? "ltr" : "rtl" }}
        onSubmit={(e) => {
          e.preventDefault();
          st === "idle" ? check() : onNext();
        }}
      >
        <input
          ref={inputRef}
          value={val}
          disabled={st !== "idle"}
          onChange={(e) => setVal(e.target.value)}
          placeholder={toEn ? "type in English…" : "اكتب بالعربية…"}
          aria-label="إجابتك"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          style={{ textAlign: "center", fontSize: "1.2rem", fontFamily: toEn ? "var(--font-en)" : undefined }}
        />
      </form>
      {st !== "idle" && (
        <div className={`answer ${st}`} style={{ textAlign: "center" }}>
          {st === "ok" ? (
            <>✓ إجابة صحيحة!{near && <small> — الإملاء الدقيق: <b lang={toEn ? "en" : "ar"}>{toEn ? item.en : item.ar}</b></small>}</>
          ) : (
            <>
              الإجابة الصحيحة: <b lang={toEn ? "en" : "ar"}>{toEn ? item.en : item.ar}</b>
            </>
          )}
        </div>
      )}
      <div className="row" style={{ justifyContent: "center" }}>
        {st === "idle" ? (
          <>
            <button className="btn btn-primary" onClick={check} disabled={!val.trim()}>
              تحقّق
            </button>
            <button className="btn btn-ghost" onClick={skip}>
              لا أعرف
            </button>
          </>
        ) : (
          <button className="btn btn-primary" onClick={onNext} autoFocus>
            {last ? "عرض النتيجة" : "التالي"}
          </button>
        )}
      </div>
    </div>
  );
}

function SpeakCard({ item, last, onDone, onNext }) {
  const { settings, recordMic, toast } = Ae();
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [res, setRes] = useState(null);
  const [done, setDone] = useState(false);
  const [tries, setTries] = useState(0);
  const handle = useRef(null);
  const lang = settings.accent === "UK" ? "en-GB" : "en-US";
  useEffect(() => () => abortListening(), []);
  const start = () => {
    if (!recSupported) return toast(recError("unsupported"));
    if (listening) return handle.current?.stop();
    stopSpeech();
    setInterim("");
    handle.current = listen({
      lang,
      target: item.en,
      onState: setListening,
      onInterim: setInterim,
      onResult: (alts) => {
        const r = scoreSpeech(item.en, alts);
        const ok = r.pct >= PASS_PCT;
        setRes(r);
        setInterim("");
        setTries((t) => t + 1);
        playSfx(ok ? "ok" : "bad");
        if (r.pct > 0) recordMic(item.en, r.pct);
        if (ok && !done) {
          setDone(true);
          onDone(item, true, { pct: r.pct });
        }
      },
      onError: (c) => {
        setListening(false);
        toast(recError(c));
        if (c === "no-speech") playSfx("bad");
      },
    });
  };
  const giveUp = () => {
    if (!done) {
      setDone(true);
      onDone(item, false);
      playSfx("bad");
    }
  };
  const passed = res && res.pct >= PASS_PCT;
  const finished = done || !!passed;
  return (
    <div className="rc-body">
      <span className="tag">
        {item.emoji} {item.kind}
      </span>
      <p className="rc-prompt">{item.ar}</p>
      <p className="muted">انطق الكلمة أو التعبير بالإنجليزية بوضوح</p>
      {finished && (
        <p className="rc-answer" lang="en" dir="ltr">
          <We as="b" text={item.en} sid={`rs-${item.key}`} /> <SpeakBtn text={item.en} sid={`rs-${item.key}`} />
        </p>
      )}
      <div className="mic-stage">
        <button className={`mic-btn ${listening ? "rec" : ""}`} onClick={start} aria-label="ابدأ التسجيل" aria-pressed={listening}>
          <Z name="mic" />
        </button>
        <small className="muted" style={{ fontWeight: 600 }}>
          {listening ? "أسمعك الآن…" : tries ? "اضغط لإعادة المحاولة" : "اضغط المايك وانطق"}
        </small>
        <div className="heard" aria-live="polite">
          {res?.words?.length ? (
            res.words.map((w, i) => (
              <span key={i} className={w.ok ? "w-ok" : "w-bad"}>
                {w.w}
              </span>
            ))
          ) : (
            <span className="ph">{interim || "ما سمعته منك سيظهر هنا…"}</span>
          )}
        </div>
        <div className="mic-status">
          <MicBadge state={listening ? "listening" : res ? "result" : "idle"} pct={res?.pct || 0} />
          <div className="mic-verdict">
            <strong>{res ? res.verdict : listening ? "أسمعك الآن…" : "في انتظار صوتك"}</strong>
            {res && <small className={passed ? "ok" : "bad"}>{passed ? "✓ نطق صحيح" : "✗ لم يُقبل بعد"}</small>}
          </div>
        </div>
      </div>
      <div className="row" style={{ justifyContent: "center" }}>
        {!finished && (
          <>
            <SpeakBtn text={item.en} sid={`rs-hint-${item.key}`} variant="pill" label="اسمع النطق" />
            <button className="btn btn-ghost" onClick={giveUp}>
              تخطّي
            </button>
          </>
        )}
        {finished && (
          <button className="btn btn-primary" onClick={onNext} autoFocus>
            {last ? "عرض النتيجة" : "التالي"}
          </button>
        )}
      </div>
    </div>
  );
}
