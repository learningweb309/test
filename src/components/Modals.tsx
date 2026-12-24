import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { allPhrases, allRules, allWords, categories, getPhrase, getRule, getWord, lexicalAlternatives } from "../data/core";
import { formulaArabic } from "../data/formula";
import { GOOGLE_CLIENT_ID } from "../config";
import { scorePronunciation, type ScoreResult } from "../lib/score";
import { ACCENTS, SPEEDS, stopSpeech, type SpeedKey } from "../lib/speech";
import { arNum, useStore, type Settings } from "../lib/store";
import { PlayBtn, Speakable, useSay, usePlaying, Equalizer } from "./Audio";
import { Sense } from "./common";
import { GoogleLogo, Icon, BrandMark } from "./Icons";

/* ---------------------------------------------------------------- shell */
export function Shell({ children, narrow, onClose, label }: { children: ReactNode; narrow?: boolean; onClose: () => void; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    ref.current?.focus();
    return () => document.removeEventListener("keydown", key);
  }, [onClose]);
  return (
    <div className="backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`modal ${narrow ? "narrow" : ""}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={ref} style={{ outline: "none" }}>
        <button className="modal-close" onClick={onClose} aria-label="إغلاق"><Icon name="close" /></button>
        {children}
      </div>
    </div>
  );
}

/* shared audio controls: accent pills + speed switch ------------------- */
function SpeedSwitch() {
  const { settings, setSetting } = useStore();
  return (
    <div className="audio-bar" role="group" aria-label="سرعة النطق">
      <span className="lbl"><Icon name="turtle" style={{ width: 16, height: 16 }} /> سرعة النطق</span>
      <div className="seg">
        {(Object.keys(SPEEDS) as SpeedKey[]).map((k) => (
          <button key={k} aria-pressed={settings.speed === k} title={SPEEDS[k].hint} onClick={() => setSetting("speed", k)}>
            <Icon name={k === "slow" ? "turtle" : k === "fast" ? "rabbit" : "speaker"} style={{ width: 16, height: 16 }} /> {SPEEDS[k].name}
          </button>
        ))}
      </div>
    </div>
  );
}
function AccentPills({ text, sid, label }: { text: string; sid: string; label?: string }) {
  return (
    <div className="audio-bar">
      {label && <span className="lbl"><Icon name="speaker" style={{ width: 16, height: 16 }} /> {label}</span>}
      <PlayBtn text={text} sid={sid} accent="US" variant="pill" flag="🇺🇸" label="نطق أمريكي" title="نطق أمريكي" />
      <PlayBtn text={text} sid={sid} accent="UK" variant="pill" flag="🇬🇧" label="نطق بريطاني" title="نطق بريطاني" />
    </div>
  );
}
function MicLink({ text, ar, label, kind }: { text: string; ar?: string; label: string; kind?: "en" | "ar" }) {
  const { openModal } = useStore();
  return (
    <button className="pill-btn" onClick={() => openModal({ kind: "mic", text, ar, label, lang: kind || "en" })}><Icon name="mic" /> {label}</button>
  );
}

/* ------------------------------------------------------------------ word */
export function WordModal({ id }: { id: string }) {
  const { saved, toggleWord, closeModal, openModal, settings } = useStore();
  const say = useSay();
  const w = getWord(id);
  const [img, setImg] = useState(false);
  const related = useMemo(() => (w ? w.category.wordList.filter((x) => x.id !== id).slice(0, 6) : []), [w, id]);
  useEffect(() => {
    if (!w || !settings.autoSpeak) return;
    const t = setTimeout(() => say(w.en, { sid: "m-word" }), 260);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  if (!w) return null;
  const on = saved.has(id);
  return (
    <Shell onClose={closeModal} label={`تفاصيل كلمة ${w.en}`}>
      <div className="modal-cover">
        <img src={`https://images.unsplash.com/${w.category.image}?w=900&q=70&fit=crop`} alt="" className={img ? "loaded" : ""} onLoad={() => setImg(true)} onError={() => setImg(false)} />
        <span className="modal-emoji" aria-hidden="true">{w.emoji}</span>
      </div>
      <div className="modal-body pt">
        <span className="tag m-cat">{w.category.icon} &nbsp;{w.category.ar} · {w.category.en}</span>
        <div className="m-title-row">
          <Speakable as="h2" className="m-title" text={w.en} sid="m-word" />
          <div className="m-actions">
            <PlayBtn text={w.en} sid="m-word" variant="round" title="استمع للنطق" />
            <button className="round" aria-label="تدريب النطق — كلمة" title="تدريب النطق" onClick={() => openModal({ kind: "mic", text: w.en, ar: w.ar, label: "تدريب النطق — كلمة" })}><Icon name="mic" /></button>
            <button className={`round ${on ? "saved" : ""}`} aria-label="حفظ الكلمة" aria-pressed={on} title="حفظ الكلمة" onClick={() => toggleWord(id)}><Icon name={on ? "heartFill" : "heart"} /></button>
          </div>
        </div>
        <AccentPills text={w.en} sid="m-word" />
        <SpeedSwitch />
        <div className="translation">
          <small>المعنى الأساسي</small>
          <strong>{w.ar}</strong>
          <Sense word={w.en} kind="word" />
        </div>
        <div className="m-sec">في جملة مفيدة</div>
        <div className="example">
          <Speakable as="p" className="en-s" text={w.example} sid="m-ex" />
          <p className="ar-s">{w.exampleAr}</p>
          <div className="audio-bar">
            <span className="lbl"><Icon name="speaker" style={{ width: 16, height: 16 }} /> اسمع المثال</span>
            <PlayBtn text={w.example} sid="m-ex" accent="US" variant="pill" flag="🇺🇸" label="أمريكي" title="مثال بنطق أمريكي" />
            <PlayBtn text={w.example} sid="m-ex" accent="UK" variant="pill" flag="🇬🇧" label="بريطاني" title="مثال بنطق بريطاني" />
            <PlayBtn text={w.example} sid="m-ex" speed="slow" variant="mini" icon="turtle" title="نطق مبطّئ" />
            <PlayBtn text={w.example} sid="m-ex" speed="fast" variant="mini" icon="rabbit" title="نطق مسرّع" />
            <MicLink text={w.example} ar={w.exampleAr} label="تدريب نطق المثال" />
          </div>
        </div>
        {related.length > 0 && (
          <>
            <div className="m-sec">كلمات من نفس المجال</div>
            <div className="related">
              {related.map((r) => <button key={r.id} onClick={() => openModal({ kind: "word", id: r.id })}><span style={{ margin: 0, fontFamily: "var(--font-en)", color: "inherit", fontWeight: 650 }}>{r.en}</span><span>· {r.ar}</span></button>)}
            </div>
          </>
        )}
      </div>
    </Shell>
  );
}

/* ---------------------------------------------------------------- phrase */
export function PhraseModal({ id }: { id: string }) {
  const { savedPhrases, togglePhrase, closeModal, openModal, settings } = useStore();
  const say = useSay();
  const p = getPhrase(id);
  const related = useMemo(() => (p ? allPhrases.filter((x) => x.category.id === p.category.id && x.id !== id).slice(0, 6) : []), [p, id]);
  useEffect(() => {
    if (!p || !settings.autoSpeak) return;
    const t = setTimeout(() => say(p.en, { sid: "m-phrase" }), 260);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  if (!p) return null;
  const on = savedPhrases.has(id);
  return (
    <Shell onClose={closeModal} label={`تفاصيل تعبير ${p.en}`}>
      <div className="modal-body" style={{ paddingTop: "3.4rem" }}>
        <span className="tag m-cat">{p.category.icon} &nbsp;{p.category.ar} · {p.category.en}</span>
        <div className="m-title-row">
          <Speakable as="h2" className="m-title phrase" text={p.en} sid="m-phrase" />
          <div className="m-actions">
            <PlayBtn text={p.en} sid="m-phrase" variant="round" title="استمع للنطق" />
            <button className={`round ${on ? "saved" : ""}`} aria-label="حفظ التعبير" aria-pressed={on} onClick={() => togglePhrase(id)}><Icon name={on ? "heartFill" : "heart"} /></button>
          </div>
        </div>
        <AccentPills text={p.en} sid="m-phrase" label="اسمع التعبير كاملاً" />
        <SpeedSwitch />
        <div className="translation"><small>المعنى بالعربية</small><strong>{p.ar}</strong></div>
        {lexicalAlternatives(p.en, "phrase").length > 0 && <div><Sense word={p.en} kind="phrase" /></div>}
        <div className="audio-bar">
          <span className="lbl">اسمع المعنى بصوت عربي</span>
          <PlayBtn text={p.ar} sid="m-phrase-ar" lang="ar-SA" variant="pill" label="نطق عربي" title="اسمع المعنى بصوت عربي" />
          <MicLink text={p.en} ar={p.ar} label="تدريب النطق" />
        </div>
        {related.length > 0 && (
          <>
            <div className="m-sec">تعبيرات من نفس الباب</div>
            <div className="related">{related.map((r) => <button key={r.id} dir="ltr" lang="en" onClick={() => openModal({ kind: "phrase", id: r.id })}>{r.en}</button>)}</div>
          </>
        )}
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ rule */
export function RuleModal({ id }: { id: string }) {
  const { savedRules, toggleRule, closeModal, openModal } = useStore();
  const r = getRule(id);
  if (!r) return null;
  const on = savedRules.has(id);
  const siblings = r.section.items.map((it: any, i: number) => ({ ...it, id: r.section.id + "-" + i })).filter((x: any) => x.id !== id).slice(0, 5);
  return (
    <Shell onClose={closeModal} label={`قاعدة ${r.en}`}>
      <div className="modal-body" style={{ paddingTop: "3.4rem" }}>
        <span className="tag m-cat">{r.section.icon} &nbsp;{r.section.ar} · {r.section.en}</span>
        <div className="m-title-row">
          <h2 className="m-title phrase" lang="en">{r.en}</h2>
          <div className="m-actions">
            <button className="round" aria-label="تدريب النطق — قاعدة" onClick={() => openModal({ kind: "mic", text: r.examples?.[0]?.[0] || r.formula, ar: r.ar, label: "تدريب النطق — قاعدة" })}><Icon name="mic" /></button>
            <button className={`round ${on ? "saved" : ""}`} aria-label="حفظ القاعدة" aria-pressed={on} onClick={() => toggleRule(id)}><Icon name={on ? "heartFill" : "heart"} /></button>
            <span className="tag gold" style={{ fontFamily: "var(--font-en)" }}>{r.level}</span>
          </div>
        </div>
        <p style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--accent-text)" }}>{r.ar}</p>
        <Speakable as="div" className="formula" text={r.formula} sid="m-formula" />
        <div className="audio-bar"><PlayBtn text={r.formula} sid="m-formula" variant="pill" label="اسمع الصيغة" /></div>
        <p className="muted">{formulaArabic(r.formula)}</p>
        <div className="m-sec">متى نستخدمها؟</div>
        <p>{r.usage}</p>
        <div className="m-sec">أمثلة مترجمة</div>
        <div style={{ display: "grid", gap: ".8rem" }}>
          {r.examples.map(([en, ar]: [string, string], i: number) => (
            <div className="example" key={i}>
              <Speakable as="p" className="en-s" text={en} sid={`m-rex-${i}`} />
              <p className="ar-s">{ar}</p>
              <div className="audio-bar">
                <PlayBtn text={en} sid={`m-rex-${i}`} accent="US" variant="pill" flag="🇺🇸" label="أمريكي" />
                <PlayBtn text={en} sid={`m-rex-${i}`} accent="UK" variant="pill" flag="🇬🇧" label="بريطاني" />
                <PlayBtn text={en} sid={`m-rex-${i}`} speed="slow" icon="turtle" title="مبطّئ" />
                <MicLink text={en} ar={ar} label="تدريب النطق" />
              </div>
            </div>
          ))}
        </div>
        <div className="note"><Icon name="info" style={{ width: 22, height: 22, flex: "none", color: "var(--gold)" }} /><span><strong>تنبيه:</strong> {r.tip}</span></div>
        {r.section.notes?.length > 0 && (<><div className="m-sec">ملاحظات ونصائح إضافية</div><ul style={{ margin: 0, paddingInlineStart: "1.2rem", display: "grid", gap: ".4rem" }}>{r.section.notes.map((n: string, i: number) => <li key={i}>{n}</li>)}</ul></>)}
        {siblings.length > 0 && (<><div className="m-sec">قواعد من نفس الباب</div><div className="related">{siblings.map((s: any) => <button key={s.id} lang="en" onClick={() => openModal({ kind: "rule", id: s.id })}>{s.en}</button>)}</div></>)}
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ verb */
export function VerbModal({ v }: { v: string }) {
  const { closeModal, isVerbSaved, toggleVerb, openModal } = useStore();
  const item = useMemo(() => allVerbsLookup(v), [v]);
  if (!item) return null;
  const on = isVerbSaved(item.v);
  const sameWord = allWords.find((w) => w.en.toLowerCase() === item.v.toLowerCase());
  const forms: [string, string][] = [["المصدر", item.v], ["الماضي", item.ps], ["التصريف الثالث", item.pp], ["he / she / it", item.s], ["V-ing", item.ing]];
  return (
    <Shell onClose={closeModal} label={`الفعل ${item.v}`}>
      <div className="modal-body" style={{ paddingTop: "3.4rem" }}>
        <span className="tag m-cat">{item.icon} &nbsp;{item.catAr} · أفعال</span>
        <div className="m-title-row">
          <Speakable as="h2" className="m-title" text={item.v} sid="m-verb" />
          <div className="m-actions">
            <PlayBtn text={item.v} sid="m-verb" variant="round" title="استمع للنطق" />
            <button className="round" aria-label="تدريب النطق — فعل" onClick={() => openModal({ kind: "mic", text: item.v, ar: item.ar, label: "تدريب النطق — فعل" })}><Icon name="mic" /></button>
            <button className={`round ${on ? "saved" : ""}`} aria-label="حفظ الفعل" aria-pressed={on} onClick={() => toggleVerb(item.v, item.ar)}><Icon name={on ? "heartFill" : "heart"} /></button>
          </div>
        </div>
        <AccentPills text={item.v} sid="m-verb" />
        <SpeedSwitch />
        <div className="translation"><small>المعنى الأساسي</small><strong>{item.ar}</strong><Sense word={item.v} kind="verb" /></div>
        <div className="m-sec">تصريفات الفعل</div>
        <div className="forms">
          {forms.map(([k, val]) => (<div className="form-cell" key={k}><small>{k}</small><b lang="en">{val}</b></div>))}
        </div>
        <div className="audio-bar"><PlayBtn text={`${item.v}, ${item.ps}, ${item.pp}`} sid="m-verb-forms" variant="pill" icon="book" label="اسمع التصريفات" /></div>
        {sameWord && sameWord.example && (
          <>
            <div className="m-sec">في جملة مفيدة</div>
            <div className="example">
              <Speakable as="p" className="en-s" text={sameWord.example} sid="m-verb-ex" />
              <p className="ar-s">{sameWord.exampleAr}</p>
              <div className="audio-bar"><PlayBtn text={sameWord.example} sid="m-verb-ex" variant="pill" label="اسمع المثال" /></div>
            </div>
          </>
        )}
      </div>
    </Shell>
  );
}
import { allVerbs } from "../data/core";
const verbIdx = new Map(allVerbs.map((x) => [x.v, x]));
const allVerbsLookup = (v: string) => verbIdx.get(v);

/* -------------------------------------------------------------- mic coach */
export function MicModal({ text, ar, label, lang }: { text: string; ar?: string; label?: string; lang?: "en" | "ar" }) {
  const { closeModal, mic, recordMic, settings, toast } = useStore();
  const say = useSay();
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [res, setRes] = useState<ScoreResult | null>(null);
  const recRef = useRef<any>(null);
  const best = mic[text] || 0;
  const resRef = useRef<ScoreResult | null>(null);

  const start = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { toast("التعرّف على الصوت يعمل في Chrome أو Edge — جرّب فتح الموقع فيهما"); return; }
    if (listening) { recRef.current?.stop(); return; }
    stopSpeech();
    const rec = new SR();
    rec.lang = lang === "ar" ? "ar-SA" : "en-US";
    rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 3;
    recRef.current = rec;
    setListening(true); setHeard(""); setRes(null);
    rec.onresult = (ev: any) => {
      let t = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) t += ev.results[i][0].transcript;
      t = t.trim();
      setHeard(t);
      const r = scorePronunciation(text, t);
      resRef.current = r;
      setRes(r);
    };
    rec.onerror = (e: any) => {
      setListening(false);
      const map: Record<string, string> = {
        "not-allowed": "الإذن مرفوض — اضغط أيقونة القفل في شريط العنوان واسمح بالمايك",
        "no-speech": "لم أسمع شيئاً — اقترب من المايك واقرأ بصوت أعلى",
        "audio-capture": "لا يوجد مايك متاح",
        network: "التعرّف على الصوت يحتاج اتصال إنترنت",
      };
      toast(map[e.error] || "تعذّر التقاط الصوت");
    };
    rec.onend = () => { setListening(false); if (resRef.current && resRef.current.pct > 0) recordMic(text, resRef.current.pct); };
    try { rec.start(); } catch { /* already started */ }
  };
  useEffect(() => {
    if (settings.micAuto) { const t = setTimeout(start, 450); return () => clearTimeout(t); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => () => { try { recRef.current?.abort(); } catch { /* noop */ } }, []);
  const C = 2 * Math.PI * 30;
  const pct = res?.pct || 0;
  return (
    <Shell narrow onClose={closeModal} label="تدريب النطق">
      <div className="modal-body" style={{ paddingTop: "2.6rem" }}>
        <span className="tag m-cat"><Icon name="mic" style={{ width: 14, height: 14 }} /> {label || "تدريب النطق"}</span>
        <div>
          <Speakable as="h2" className="m-title phrase" text={text} sid="mic-target" />
          {ar && <p className="muted" style={{ marginTop: ".4rem" }}>{ar}</p>}
          {best > 0 && <p className="tag gold" style={{ marginTop: ".6rem" }}>★ أفضل نتيجة: {arNum(Math.round(best))}%</p>}
        </div>
        <div className="audio-bar">
          <button className="pill-btn" onClick={() => say(text, { sid: "mic-target", speed: "normal" })}><Icon name="speaker" /> نطق عادي</button>
          <button className="pill-btn" onClick={() => say(text, { sid: "mic-target", speed: "slow" })}><Icon name="turtle" /> نطق مبطّئ</button>
        </div>
        <div className="mic-stage">
          <button className={`mic-btn ${listening ? "rec" : ""}`} onClick={start} aria-pressed={listening} aria-label="ابدأ أو أوقف التسجيل"><Icon name="mic" /></button>
          <small className="muted" style={{ fontWeight: 600 }}>{listening ? "أسمعك الآن… اقرأ بصوت واضح" : "اضغط المايك واقرأ الجملة"}</small>
          <div className="heard" aria-live="polite">
            {res?.words.length ? res.words.map((w, i) => <span key={i} className={w.ok ? "w-ok" : "w-bad"}>{w.w}</span>) : <span className="ph">{heard || "ما سمعته منك سيظهر هنا…"}</span>}
          </div>
          <div className="row" style={{ width: "100%", justifyContent: "center", gap: "1rem" }}>
            <div className="ring"><svg viewBox="0 0 74 74"><circle className="bg" cx="37" cy="37" r="30" /><circle className="fg" cx="37" cy="37" r="30" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} /></svg><b>{arNum(Math.round(pct))}%</b></div>
            <strong style={{ maxWidth: 260 }}>{res ? res.verdict : "في انتظار صوتك"}</strong>
          </div>
        </div>
        <p className="muted" style={{ fontSize: ".82rem" }}>الصوت يتحوّل إلى نص داخل المتصفح ولا يُخزَّن لدينا. تُحفظ فقط أفضل نتيجة لكل جملة على هذا الجهاز.</p>
      </div>
    </Shell>
  );
}

/* --------------------------------------------------------------- settings */
function Row({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return <div className="set-row"><span><strong>{title}</strong>{sub && <small>{sub}</small>}</span>{children}</div>;
}
function Toggle({ k, title, sub }: { k: keyof Settings; title: string; sub: string }) {
  const { settings, setSetting } = useStore();
  return <Row title={title} sub={sub}><input type="checkbox" className="switch" checked={!!settings[k]} onChange={(e) => setSetting(k, e.target.checked as never)} aria-label={title} /></Row>;
}
function Choice<K extends keyof Settings>({ k, title, sub, options }: { k: K; title: string; sub: string; options: [Settings[K], string][] }) {
  const { settings, setSetting } = useStore();
  return (
    <Row title={title} sub={sub}>
      <div className="seg" role="radiogroup" aria-label={title}>{options.map(([v, l]) => <button key={String(v)} role="radio" aria-checked={settings[k] === v} aria-pressed={settings[k] === v} onClick={() => setSetting(k, v)}>{l}</button>)}</div>
    </Row>
  );
}
export function SettingsModal() {
  const { closeModal, settings, setSetting, exportData, importData, clearMic, resetAll } = useStore();
  const [tab, setTab] = useState<"general" | "look" | "audio" | "data">("general");
  const tabs = [["general", "عام"], ["look", "المظهر"], ["audio", "الصوت والنطق"], ["data", "البيانات"]] as const;
  const themes: [Settings["theme"], string, string][] = [["teal", "#0B6B5D", "أخضر زمردي"], ["sage", "#4F7F48", "أخضر مريمي"], ["amber", "#C77A12", "عنبري"], ["indigo", "#4F46E5", "نيلي"], ["rose", "#D93B63", "وردي"]];
  return (
    <Shell narrow onClose={closeModal} label="الإعدادات">
      <div className="modal-body" style={{ paddingTop: "2.6rem", gap: ".8rem" }}>
        <h2 className="h2">الإعدادات</h2>
        <div className="seg" role="tablist" style={{ width: "fit-content", maxWidth: "100%" }}>{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
        <div key={tab} style={{ animation: "pageIn .35s var(--ease) both" }}>
          {tab === "general" && (<>
            <Toggle k="dark" title="الوضع الليلي" sub="مظهر غامق مريح للعين" />
            <Toggle k="reduceMotion" title="تقليل الحركة" sub="إيقاف الحركات إن كنت تشعر بالدوار" />
            <Choice k="fontSize" title="حجم النص والواجهة" sub="يكبّر النص مع الحفاظ على التخطيط" options={[["sm", "صغير"], ["md", "عادي"], ["lg", "كبير"], ["xl", "كبير جداً"]]} />
            <Choice k="accent" title="لهجة النطق" sub="أمريكي أو بريطاني" options={[["US", "🇺🇸 أمريكي"], ["UK", "🇬🇧 بريطاني"]]} />
            <Choice k="lang" title="اتجاه العرض" sub="من اليمين لليسار أو من اليسار لليمين" options={[["ar", "عربي RTL"], ["en", "English LTR"]]} />
          </>)}
          {tab === "look" && (<>
            <Row title="لون الواجهة" sub="يطبّق على الوضعين الفاتح والداكن">
              <div className="swatches">{themes.map(([k, c, n]) => <button key={k} className="swatch" style={{ background: c }} aria-label={n} title={n} aria-pressed={settings.theme === k} onClick={() => setSetting("theme", k)} />)}</div>
            </Row>
            <Choice k="density" title="كثافة العرض" sub="مريح أو مضغوط" options={[["cozy", "مريح"], ["compact", "مضغوط"]]} />
            <Toggle k="cursor" title="مؤشر الماوس المخصّص" sub="مؤشر أنيق يتفاعل مع العناصر (للأجهزة بالماوس)" />
          </>)}
          {tab === "audio" && (<>
            <Choice k="speed" title="سرعة النطق" sub="مبطّئ أو عادي أو مسرّع" options={[["slow", "مبطّئ"], ["normal", "عادي"], ["fast", "مسرّع"]]} />
            <Toggle k="autoSpeak" title="نطق تلقائي عند فتح الكلمة" sub="تسمع الكلمة فور فتح نافذتها" />
            <Toggle k="micAuto" title="تسجيل تلقائي في تدريب النطق" sub="يبدأ المايك فور فتح النافذة" />
          </>)}
          {tab === "data" && (<>
            <Row title="نسخة احتياطية" sub="نزّل محفوظاتك وإعداداتك كملف"><button className="btn btn-soft btn-sm" onClick={exportData}><Icon name="download" /> تصدير</button></Row>
            <Row title="استرجاع نسخة" sub="ارفع ملف النسخة الاحتياطية"><label className="btn btn-soft btn-sm" style={{ cursor: "pointer" }}><Icon name="upload" /> استيراد<input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])} /></label></Row>
            <Row title="سجل نتائج النطق" sub="امسح أفضل النتائج المحفوظة"><button className="btn btn-ghost btn-sm" onClick={clearMic}>مسح</button></Row>
            <Row title="إعادة ضبط كل شيء" sub="يحذف المحفوظات والإعدادات من هذا المتصفح"><button className="btn btn-danger btn-sm" onClick={resetAll}><Icon name="trash" /> حذف</button></Row>
          </>)}
        </div>
      </div>
    </Shell>
  );
}

/* ---------------------------------------------------------------- account */
export function AccountModal() {
  const { closeModal, user, signIn, signInGuest, signOut, syncNow, saved, savedPhrases, savedRules } = useStore();
  const slot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user || !GOOGLE_CLIENT_ID || !slot.current) return;
    const el = slot.current;
    const init = () => {
      try {
        const g = (window as any).google;
        g.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (resp: any) => {
            try {
              const b64 = resp.credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
              const p = JSON.parse(decodeURIComponent(escape(atob(b64))));
              signIn("Google", p.name || (p.email || "").split("@")[0] || "مستخدم", { email: p.email, picture: p.picture });
              closeModal();
            } catch { /* toast handled by store */ }
          },
        });
        g.accounts.id.renderButton(el, { theme: "outline", size: "large", shape: "pill", text: "continue_with", locale: "ar", width: 300 });
      } catch { el.innerHTML = '<p class="muted">تعذّر تحميل زر جوجل — تحقق من الاتصال بالإنترنت.</p>'; }
    };
    if ((window as any).google?.accounts) return init();
    const sc = document.createElement("script");
    sc.src = "https://accounts.google.com/gsi/client"; sc.async = true; sc.onload = init;
    sc.onerror = () => { el.innerHTML = '<p class="muted">تعذّر تحميل زر جوجل — تحقق من الاتصال بالإنترنت.</p>'; };
    document.head.appendChild(sc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const demoGoogle = () => {
    const email = window.prompt("اكتب بريد جوجل الخاص بك (سيُحفظ على هذا المتصفح فقط):", "");
    if (email === null) return;
    const clean = (email || "").trim();
    signIn("Google", clean.split("@")[0] || "مستخدم", { email: clean });
    closeModal();
  };

  return (
    <Shell narrow onClose={closeModal} label="الحساب">
      {user ? (
        <div className="modal-body" style={{ paddingTop: "3.2rem" }}>
          <div className="acc-card">
            <span className="acc-big">{user.picture ? <img src={user.picture} alt="" referrerPolicy="no-referrer" /> : user.provider === "Google" ? "G" : "👤"}</span>
            <div><strong style={{ fontSize: "1.15rem" }}>{user.name}</strong><small className="muted" style={{ display: "block" }}>{user.email || user.provider} · بياناتك محفوظة في هذا الحساب فقط</small></div>
          </div>
          <div className="acc-stats">
            <div><strong>{arNum(saved.size)}</strong><span>كلمة</span></div>
            <div><strong>{arNum(savedPhrases.size)}</strong><span>تعبير</span></div>
            <div><strong>{arNum(savedRules.size)}</strong><span>قاعدة</span></div>
          </div>
          <div className="row">
            <button className="btn btn-primary" onClick={syncNow}>احفظ بياناتي الآن <Icon name="check" /></button>
            <a className="btn btn-ghost" href="#/saved" onClick={closeModal}>افتح مكتبتي</a>
            <button className="btn btn-danger" onClick={() => { signOut(); closeModal(); }}>تسجيل الخروج</button>
          </div>
          <p className="muted" style={{ fontSize: ".88rem" }}>كل حساب تُحفظ له المحفوظات والإعدادات ونتائج النطق على حدة. إن دخلت من جهاز آخر بنفس الحساب ستجد بياناتك.</p>
        </div>
      ) : (
        <div className="login">
          <span className="login-logo"><BrandMark className="" /></span>
          <div style={{ position: "relative" }}>
            <h2 className="h2">أهلاً بك في لُغتي</h2>
            <p className="muted" style={{ marginTop: ".5rem" }}>سجّل الدخول بحساب جوجل لتبقى محفوظاتك وتقدّمك وإعداداتك معك على أي جهاز.</p>
          </div>
          <ul className="perks" style={{ padding: 0, margin: 0 }}>
            <li><b>❤️</b>محفوظاتك في مكان واحد</li><li><b>📈</b>تقدّمك في التعلّم</li><li><b>⚙️</b>إعداداتك على كل جهاز</li>
          </ul>
          {GOOGLE_CLIENT_ID ? <div ref={slot} style={{ display: "grid", placeItems: "center", minHeight: 44 }} aria-label="تسجيل الدخول بجوجل" /> : (
            <button className="google-btn" onClick={demoGoogle}><GoogleLogo /><span>المتابعة باستخدام جوجل</span></button>
          )}
          <div className="or"><span>أو</span></div>
          <button className="btn btn-ghost" style={{ height: 50 }} onClick={() => { signInGuest(); closeModal(); }}>👤 المتابعة كزائر</button>
          <p className="muted" style={{ fontSize: ".8rem" }}>{GOOGLE_CLIENT_ID ? "نستخدم حساب جوجل لتعريفك فقط (الاسم والبريد والصورة). لا نصل إلى أي شيء آخر في حسابك." : "وضع تجريبي: الحساب يُحفظ على هذا المتصفح فقط. لتفعيل دخول جوجل الحقيقي ضع Client ID في ملف src/config.ts."}</p>
        </div>
      )}
    </Shell>
  );
}

/* ------------------------------------------------------------ dispatcher */
export function Modals() {
  const { modal } = useStore();
  if (!modal) return null;
  switch (modal.kind) {
    case "word": return <WordModal key={modal.id} id={modal.id} />;
    case "phrase": return <PhraseModal key={modal.id} id={modal.id} />;
    case "rule": return <RuleModal key={modal.id} id={modal.id} />;
    case "verb": return <VerbModal key={modal.v} v={modal.v} />;
    case "settings": return <SettingsModal />;
    case "account": return <AccountModal />;
    case "mic": return <MicModal key={modal.text} text={modal.text} ar={modal.ar} label={modal.label} lang={modal.lang} />;
  }
}

/* keep imports referenced for tree-shaking friendliness */
void [categories, allRules, ACCENTS, usePlaying, Equalizer];
