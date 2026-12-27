/**
 * Extra Learning-Center components (Describe Image cards, guide, speaking practice).
 * They are mounted from inside the original application through `LgBridge` in bundle.js and talk to the
 * app's speech engine through `globalThis.__lgApi` (so listening keeps the same voices, highlighting and
 * "only one thing plays at a time" behaviour as the rest of the site).
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import DI from "../data/describeImage.json";

const api = () => globalThis.__lgApi;
const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

/* ---------- data lookup: weekly PDF page -> its Describe Image items ---------- */
const TAG = (file) => (/07-13/.test(file) ? "w1" : /14-20/.test(file) ? "w2" : "");
globalThis.__lgDIItems = (file, page) => {
  const tag = TAG(file);
  const list = DI.filter((d) => d.week === tag && d.page === page);
  return list.length ? list : null;
};

/* ---------- tiny icons ---------- */
const Ico = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);
const I = {
  speaker: <><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></>,
  stop: <rect x="6" y="6" width="12" height="12" rx="2" />,
  mic: <><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-8 9" /></>,
  chart: <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />,
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  zoom: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5M11 8v6M8 11h6" /></>,
  bulb: <><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></>,
  flag: <><path d="M5 21V4" /><path d="M5 4h12l-2 4 2 4H5" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};

/* ---------- listen button (paragraph level) that follows the global engine state ---------- */
function Listen({ text, sid, label = "استمع", ctx }) {
  const st = useSyncExternalStore(
    (f) => api()?.sub(f) ?? (() => {}),
    () => api()?.get() ?? null,
  );
  const on = !!st && st.sid === sid && (st.playing || st.pending);
  return (
    <button
      type="button"
      className={`pill-btn ${on ? "playing" : ""}`}
      aria-pressed={on}
      title={on ? "إيقاف" : "استمع"}
      onClick={(e) => {
        e.stopPropagation();
        on ? api().stop() : api().speak(text, { sid, accent: ctx?.accent, speed: globalThis.__lgSpeedFor?.(e.currentTarget) || undefined });
      }}
    >
      <Ico d={on ? I.stop : I.speaker} size={16} />
      {label}
    </button>
  );
}

function MicBtn({ text, label, ctx }) {
  return (
    <button type="button" className="pill-btn di-mic" title="تدريب النطق بالمايك" onClick={() => ctx.openMic(text, label)}>
      <Ico d={I.mic} size={16} />
      تحدّث
    </button>
  );
}

/* ---------- free-speech practice: record a description, show transcript + stats ---------- */
const LIMIT = 40;
const ERR = {
  "not-allowed": "الإذن مرفوض — اسمح باستخدام المايك من شريط العنوان ثم أعد المحاولة.",
  "service-not-allowed": "الإذن مرفوض — اسمح باستخدام المايك لهذا الموقع.",
  "no-speech": "لم أسمع شيئاً — اقترب من المايك وتحدّث بصوت أوضح.",
  "audio-capture": "لا يوجد مايك متاح في هذا الجهاز.",
  network: "التعرّف على الصوت يحتاج اتصالاً بالإنترنت.",
  unsupported: "التعرّف على الصوت يعمل في Chrome وEdge وSafari الحديثة — جرّب فتح الموقع فيها.",
};

function Practice({ ctx }) {
  const [phase, setPhase] = useState("idle");
  const [left, setLeft] = useState(LIMIT);
  const [text, setText] = useState("");
  const [interim, setInterim] = useState("");
  const [err, setErr] = useState("");
  const ref = useRef({ rec: null, timer: 0, t0: 0, secs: 0 });

  useEffect(
    () => () => {
      const r = ref.current;
      clearInterval(r.timer);
      try { r.rec?.abort(); } catch { /* noop */ }
    },
    [],
  );

  const finish = () => {
    clearInterval(ref.current.timer);
    try { ref.current.rec?.stop(); } catch { /* noop */ }
  };

  const start = () => {
    if (!SR) return setErr(ERR.unsupported);
    api()?.stop();
    setErr(""); setText(""); setInterim(""); setLeft(LIMIT);
    const r = ref.current;
    const rec = new SR();
    rec.lang = ctx?.accent === "UK" ? "en-GB" : "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onstart = () => {
      setPhase("rec");
      r.t0 = Date.now();
      r.timer = setInterval(() => {
        const l = Math.max(0, LIMIT - Math.round((Date.now() - r.t0) / 1000));
        setLeft(l);
        if (l <= 0) finish();
      }, 250);
    };
    rec.onresult = (e) => {
      let fin = "", tmp = "";
      for (let i = 0; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) fin += t + " "; else tmp += t;
      }
      setText(fin.trim());
      setInterim(tmp);
    };
    rec.onerror = (e) => {
      if (e.error === "aborted") return;
      setErr(ERR[e.error] || "تعذّر التقاط الصوت، حاول مرة أخرى.");
    };
    rec.onend = () => {
      clearInterval(r.timer);
      r.secs = Math.max(1, Math.round((Date.now() - r.t0) / 1000));
      setInterim("");
      setPhase("done");
    };
    r.rec = rec;
    try { rec.start(); } catch { setErr(ERR["audio-capture"]); setPhase("idle"); }
  };

  const full = (text + " " + interim).trim();
  const words = full ? full.split(/\s+/).length : 0;
  const secs = ref.current.secs || 1;
  const wpm = phase === "done" && words ? Math.round((words / secs) * 60) : 0;
  const tips = [];
  if (phase === "done" && words) {
    if (words < 40) tips.push({ ok: false, t: "الوصف قصير — حاول الوصول إلى 60–90 كلمة خلال 40 ثانية." });
    else if (words <= 110) tips.push({ ok: true, t: "عدد الكلمات مناسب لمهمة وصف الصورة." });
    else tips.push({ ok: true, t: "عدد كبير من الكلمات — تأكد من الوضوح وعدم التسرّع." });
    if (wpm < 90) tips.push({ ok: false, t: "السرعة بطيئة قليلاً — حافظ على تدفّق الكلام دون توقف طويل." });
    else if (wpm > 180) tips.push({ ok: false, t: "السرعة مرتفعة — أبطئ قليلاً ليكون النطق واضحاً." });
    else tips.push({ ok: true, t: "سرعة كلامك طبيعية ومريحة." });
  }

  return (
    <div className="di-practice">
      <div className="di-practice-bar">
        {phase === "rec" ? (
          <button type="button" className="pill-btn rec" onClick={finish}>
            <Ico d={I.stop} size={16} /> إنهاء
          </button>
        ) : (
          <button type="button" className="pill-btn di-mic" onClick={start}>
            <Ico d={I.mic} size={16} /> {phase === "done" ? "إعادة المحاولة" : "ابدأ وصف الصورة"}
          </button>
        )}
        <span className={`di-timer ${phase === "rec" ? "on" : ""}`} aria-live="off">
          <Ico d={I.clock} size={15} /> {phase === "rec" ? `${left}ث` : `${LIMIT}ث`}
        </span>
        <span className="di-hint">تحدّث عن الصورة لمدة {LIMIT} ثانية وسيظهر ما التقطه المايك.</span>
      </div>
      {err && <p className="di-err" role="alert">{err}</p>}
      {(full || phase === "rec") && (
        <div className="di-transcript" dir="ltr" lang="en">
          {full || <span className="ph">…</span>}
        </div>
      )}
      {phase === "done" && words > 0 && (
        <ul className="di-result">
          <li><b>{words}</b> كلمة</li>
          <li><b>{secs}</b> ثانية</li>
          <li><b>{wpm}</b> كلمة/دقيقة</li>
          {tips.map((t, i) => (
            <li key={i} className={`tip ${t.ok ? "ok" : "warn"}`}>{t.ok ? "✓" : "!"} {t.t}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- one Describe Image item ---------- */
function DICard({ item, ctx }) {
  const [zoom, setZoom] = useState(false);
  const [bad, setBad] = useState(false);
  useEffect(() => {
    if (!zoom) return;
    const k = (e) => e.key === "Escape" && setZoom(false);
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [zoom]);
  const dataText = (item.ocr || []).map((s) => s.trim()).filter(Boolean).join(" · ");
  return (
    <article className="di-card" data-speed-scope>
      <header className="di-head">
        <span className="di-num">{item.n}</span>
        <h4 dir="ltr" lang="en">{item.title || `Image ${item.n}`}</h4>
        <span className="di-tags">
          {item.id && <span className="tag" dir="ltr">#{item.id}</span>}
          {item.label === "new" && <span className="tag gold">New Prediction</span>}
        </span>
      </header>

      <figure className="di-fig">
        {bad ? (
          <div className="di-missing">تعذّر تحميل الصورة — تحقّق من الاتصال ثم أعد تحميل الصفحة.</div>
        ) : (
          <button type="button" className="di-zoom" onClick={() => setZoom(true)} aria-label={`تكبير الصورة: ${item.title}`}>
            <img src={item.img} alt={item.title} width={item.w} height={item.h} loading="lazy" decoding="async" onError={() => setBad(true)} />
            <span className="di-zoom-ico"><Ico d={I.zoom} size={16} /></span>
          </button>
        )}
      </figure>

      {dataText && (
        <details className="di-block di-data">
          <summary>
            <Ico d={I.chart} size={16} /> البيانات الظاهرة في الصورة
            <small>مستخرجة آلياً (OCR) وقد تحتوي على أخطاء — اعتمد على الصورة</small>
          </summary>
          <p dir="ltr" lang="en">{dataText}</p>
        </details>
      )}

      <section className="di-block">
        <h5><Ico d={I.mic} size={16} /> تدريب الوصف الحر</h5>
        <Practice ctx={ctx} />
      </section>

      {zoom && (
        <div className="di-lightbox" role="dialog" aria-modal="true" aria-label={item.title} onClick={() => setZoom(false)}>
          <img src={item.img} alt={item.title} />
          <button type="button" className="di-lb-close" aria-label="إغلاق">✕</button>
        </div>
      )}
    </article>
  );
}

function DIList({ items, ctx }) {
  return (
    <div className="di-grid">
      {items.map((it) => (
        <DICard key={`${it.week}-${it.n}`} item={it} ctx={ctx} />
      ))}
    </div>
  );
}

/* ---------- guide shown above the Describe Image list ---------- */
const STEPS = [
  { ico: I.image, t: "المقدمة", en: "This image shows …", d: "اذكر نوع الصورة (رسم بياني، خريطة، مخطط عملية…) وموضوعها العام." },
  { ico: I.search, t: "أبرز التفاصيل", en: "The highest … is … while the lowest is …", d: "اذكر أعلى قيمة وأقلها أو أهم عنصر مع الأرقام الظاهرة." },
  { ico: I.chart, t: "المقارنة والاتجاه", en: "Compared with …, … In addition, …", d: "قارن بين العناصر أو اذكر الاتجاه العام (ارتفاع، انخفاض، ثبات) أو تسلسل الخطوات." },
  { ico: I.flag, t: "الخاتمة", en: "Overall, the image suggests that …", d: "اختم بجملة تلخّص الفكرة الرئيسية." },
];
const TEMPLATE =
  "This image shows the main topic. Overall, one main idea stands out. Looking at the details, the highest figure is clearly visible, while the lowest figure is much smaller. In addition, the other items fall between these two values. To conclude, the image suggests a clear overall pattern.";

function DIGuide({ ctx }) {
  return (
    <section className="di-guide card" data-speed-scope>
      <header>
        <span className="di-guide-ico"><Ico d={I.bulb} size={20} /></span>
        <div>
          <b>كيف تصف الصورة في 40 ثانية؟</b>
          <small>اتبع هذه الخطوات الأربع ثم تدرّب على الصور بالأسفل</small>
        </div>
      </header>
      <ol className="di-steps">
        {STEPS.map((s, i) => (
          <li key={i}>
            <span className="di-step-n">{i + 1}</span>
            <div>
              <h5><Ico d={s.ico} size={16} /> {s.t}</h5>
              <p>{s.d}</p>
              <code dir="ltr" lang="en">{s.en}</code>
            </div>
          </li>
        ))}
      </ol>
      <div className="di-template">
        <h5><Ico d={I.list} size={16} /> قالب مقترح للوصف (فقرة واحدة)</h5>
        <p dir="ltr" lang="en">{TEMPLATE}</p>
        <div className="lg-ptools" dir="rtl">
          <span className="lg-ptools-l">الفقرة كاملة</span>
          <Listen text={TEMPLATE} sid="di-guide-template" ctx={ctx} />
          <MicBtn text={TEMPLATE} label="قراءة قالب الوصف كاملاً" ctx={ctx} />
        </div>
      </div>
    </section>
  );
}

const COMPS = { di: DIList, diGuide: DIGuide };
globalThis.__lgMount = (el, name, props) => {
  const C = COMPS[name];
  const root = createRoot(el);
  root.render(<C {...props} />);
  return { unmount: () => setTimeout(() => root.unmount(), 0) };
};
