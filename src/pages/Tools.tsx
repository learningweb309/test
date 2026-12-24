import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { allPhrases, allRules, allVerbs, allWords, extraMeanings, getPhrase, getRule, getWord } from "../data/core";
import { loadGlosses, loadTranslate } from "../data/lazy";
import { PlayBtn, Speakable, useSay } from "../components/Audio";
import { Empty, ListFoot, PageHead, SaveHeart, Sense, useWindowed } from "../components/common";
import { Icon } from "../components/Icons";
import { translateOnline } from "../lib/translate";
import { arNum, useStore } from "../lib/store";

/* ------------------------------------------------------------------ saved */
function DictationQuiz() {
  const { saved } = useStore();
  const say = useSay();
  const pool = useMemo(() => [...saved].map((id) => getWord(id)).filter(Boolean) as NonNullable<ReturnType<typeof getWord>>[], [saved]);
  const [i, setI] = useState(0);
  const [val, setVal] = useState("");
  const [state, setState] = useState<"idle" | "ok" | "bad">("idle");
  const [score, setScore] = useState({ ok: 0, n: 0 });
  const [order, setOrder] = useState<number[]>([]);
  useEffect(() => { setOrder([...pool.keys()].sort(() => Math.random() - 0.5)); setI(0); setScore({ ok: 0, n: 0 }); }, [pool.length]);
  const cur = pool[order[i % Math.max(1, order.length)]];
  useEffect(() => { if (cur && state === "idle") { const t = setTimeout(() => say(cur.en, { sid: "quiz" }), 300); return () => clearTimeout(t); } /* eslint-disable-next-line */ }, [cur?.id]);
  if (!pool.length) return <Empty emoji="🎧" title="احفظ بعض الكلمات أولاً" text="اضغط على القلب بجانب أي كلمة لتبدأ اختبار الاستماع والكتابة." />;
  if (!cur) return null;
  const check = () => {
    const ok = val.trim().toLowerCase() === cur.en.trim().toLowerCase();
    setState(ok ? "ok" : "bad");
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }));
  };
  const next = () => { setI((x) => x + 1); setVal(""); setState("idle"); };
  return (
    <div className="card" style={{ maxWidth: 640, margin: "0 auto", textAlign: "center", display: "grid", gap: "1.1rem", padding: "2rem" }}>
      <span className="eyebrow" style={{ justifySelf: "center" }}>اختبار الاستماع والكتابة</span>
      <div className="row" style={{ justifyContent: "center" }}>
        <PlayBtn text={cur.en} sid="quiz" variant="round" title="اسمع الكلمة" />
        <PlayBtn text={cur.en} sid="quiz" speed="slow" variant="pill" icon="turtle" label="أبطأ" />
      </div>
      <p className="muted">اسمع الكلمة ثم اكتبها بالإنجليزية — المعنى: <b style={{ color: "var(--accent-text)" }}>{cur.ar}</b></p>
      <form className="field" onSubmit={(e) => { e.preventDefault(); state === "idle" ? check() : next(); }} style={{ direction: "ltr" }}>
        <input value={val} onChange={(e) => setVal(e.target.value)} disabled={state !== "idle"} placeholder="type what you hear…" autoFocus aria-label="اكتب الكلمة" style={{ textAlign: "center", fontFamily: "var(--font-en)", fontSize: "1.2rem" }} />
      </form>
      {state !== "idle" && <div className={`answer ${state}`} style={{ textAlign: "center" }}>{state === "ok" ? "✓ إجابة صحيحة!" : <>الإجابة الصحيحة: <b lang="en">{cur.en}</b></>}</div>}
      <div className="row" style={{ justifyContent: "center" }}>
        {state === "idle" ? <button className="btn btn-primary" onClick={check} disabled={!val.trim()}>تحقّق</button> : <button className="btn btn-primary" onClick={next}>التالي</button>}
        <span className="tag">النتيجة: {arNum(score.ok)} / {arNum(score.n)}</span>
      </div>
    </div>
  );
}

export function Saved() {
  const { saved, savedPhrases, savedRules, savedVerbs, toggleWord, togglePhrase, toggleRule, toggleVerb, openModal } = useStore();
  const [view, setView] = useState<"words" | "phrases" | "verbs" | "rules" | "quiz">("words");
  const items = useMemo(() => {
    if (view === "words") return [...saved].map((id) => getWord(id)).filter(Boolean).map((w) => ({ key: w!.id, en: w!.en, ar: w!.ar, group: w!.category.ar, open: () => openModal({ kind: "word", id: w!.id }), off: () => toggleWord(w!.id) }));
    if (view === "phrases") return [...savedPhrases].map((id) => getPhrase(id)).filter(Boolean).map((p) => ({ key: p!.id, en: p!.en, ar: p!.ar, group: p!.category.ar, open: () => openModal({ kind: "phrase", id: p!.id }), off: () => togglePhrase(p!.id) }));
    if (view === "rules") return [...savedRules].map((id) => getRule(id)).filter(Boolean).map((r) => ({ key: r!.id, en: r!.en, ar: r!.ar, group: r!.section.ar, open: () => openModal({ kind: "rule", id: r!.id }), off: () => toggleRule(r!.id) }));
    if (view === "verbs") return savedVerbs.map((v) => ({ key: v.v, en: v.v, ar: v.ar, group: "أفعال", open: () => openModal({ kind: "verb", v: v.v }), off: () => toggleVerb(v.v, v.ar) }));
    return [];
  }, [view, saved, savedPhrases, savedRules, savedVerbs]); // eslint-disable-line
  const counts = { words: saved.size, phrases: savedPhrases.size, verbs: savedVerbs.length, rules: savedRules.size };
  return (
    <div className="container page">
      <PageHead kicker="مكتبتي" title="كل ما" em="حفظته" lead="كلماتك وتعبيراتك وأفعالك وقواعدك المحفوظة — مع اختبار استماع وكتابة لتثبيت الحفظ." />
      <div className="seg" style={{ marginBottom: "1.4rem" }}>
        {([["words", "الكلمات"], ["phrases", "التعبيرات"], ["verbs", "الأفعال"], ["rules", "القواعد"]] as const).map(([k, l]) => <button key={k} aria-pressed={view === k} onClick={() => setView(k)}>{l} <small>{arNum(counts[k])}</small></button>)}
        <button aria-pressed={view === "quiz"} onClick={() => setView("quiz")}>🎧 اختبار كتابة</button>
      </div>
      {view === "quiz" ? <DictationQuiz /> : (
        <div className="grid-cards stagger">
          {items.map((it, i) => (
            <article key={it.key} className="card hover word-card" style={{ ["--i" as string]: i % 12, minHeight: 150 }} role="button" tabIndex={0} onClick={it.open} onKeyDown={(e) => e.key === "Enter" && it.open()}>
              <div className="word-top"><span className="tag">{it.group}</span><SaveHeart on label="إزالة من المحفوظات" onClick={it.off} /></div>
              <Speakable as="strong" className="word-en" text={it.en} sid={`s-${it.key}`} />
              <span className="word-ar">{it.ar}</span>
              <div className="card-tools"><PlayBtn text={it.en} sid={`s-${it.key}`} /><PlayBtn text={it.en} sid={`s-${it.key}`} speed="slow" icon="turtle" /></div>
            </article>
          ))}
          {!items.length && <Empty emoji="🤍" title="لا يوجد شيء محفوظ هنا بعد" text="اضغط على أيقونة القلب بجانب أي عنصر ليظهر هنا." />}
        </div>
      )}
    </div>
  );
}

/* ----------------------------------------------------------- speech practice */
const pickSentence = () => {
  const pool: { en: string; ar: string; kind: string }[] = [];
  allWords.slice(0, 2500).forEach((w) => { const ex = w.example || ""; if (ex && ex.length < 62 && ex.split(" ").length <= 9 && !/[A-Z][a-z]+/.test(ex.slice(1)) && !ex.includes(",")) pool.push({ en: ex, ar: w.exampleAr, kind: "جملة" }); });
  allPhrases.forEach((p) => { if (p.en.length < 60) pool.push({ en: p.en, ar: p.ar, kind: "تعبير" }); });
  return pool[Math.floor(Math.random() * pool.length)];
};
export function Speech() {
  const { openModal, mic } = useStore();
  const [s, setS] = useState(pickSentence);
  const best = mic[s.en] || 0;
  const attempts = Object.entries(mic).sort((a, b) => b[1] - a[1]).slice(0, 8);
  return (
    <div className="container page">
      <PageHead kicker="تدريب النطق" title="المايك" em="يسمعك ويقيّمك" lead="استمع للجملة مع تتبّع كلماتها، ثم اقرأها بصوتك وسنقيّم نطقك كلمةً كلمة." />
      <div className="card" style={{ padding: "2.2rem", display: "grid", gap: "1.2rem", textAlign: "center", maxWidth: 820, margin: "0 auto" }}>
        <span className="tag" style={{ justifySelf: "center" }}>{s.kind}</span>
        <Speakable as="p" text={s.en} sid="sp-main" className="m-title phrase" />
        <p className="muted" style={{ fontSize: "1.1rem" }}>{s.ar}</p>
        {best > 0 && <span className="tag gold" style={{ justifySelf: "center" }}>★ أفضل نتيجة: {arNum(Math.round(best))}%</span>}
        <div className="row" style={{ justifyContent: "center" }}>
          <PlayBtn text={s.en} sid="sp-main" variant="round" title="اسمع الجملة" />
          <PlayBtn text={s.en} sid="sp-main" speed="slow" variant="pill" icon="turtle" label="مبطّئ" />
          <button className="btn btn-primary" onClick={() => openModal({ kind: "mic", text: s.en, ar: s.ar, label: "تدريب النطق — جملة" })}><Icon name="mic" /> ابدأ التدريب</button>
          <button className="btn btn-ghost" onClick={() => setS(pickSentence())}><Icon name="refresh" /> جملة جديدة</button>
        </div>
      </div>
      {attempts.length > 0 && (
        <section className="section" style={{ maxWidth: 820, margin: "2.4rem auto 0" }}>
          <h2 className="h3" style={{ marginBottom: "1rem" }}>أفضل محاولاتك</h2>
          <div style={{ display: "grid", gap: ".6rem" }}>
            {attempts.map(([t, p]) => (
              <button key={t} className="colloc" onClick={() => openModal({ kind: "mic", text: t, label: "إعادة المحاولة" })} style={{ cursor: "pointer", textAlign: "start" }}>
                <b lang="en">{t}</b><span className="tag" style={{ background: p >= 78 ? "var(--ok-soft)" : "var(--gold-soft)", color: p >= 78 ? "var(--ok)" : "var(--gold)" }}>{arNum(Math.round(p))}%</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* -------------------------------------------------------------- translate */
const TAGS: Record<string, string> = { ar: "ar-SA", en: "en-US", fr: "fr-FR", es: "es-ES", de: "de-DE", tr: "tr-TR", ur: "ur-PK", id: "id-ID", ru: "ru-RU", zh: "zh-CN" };
export function Translate() {
  const { toast } = useStore();
  const say = useSay();
  const [tr, setTr] = useState<any>(null);
  const [from, setFrom] = useState(localStorage.getItem("lughaty-tr-from") || "ar");
  const [to, setTo] = useState(localStorage.getItem("lughaty-tr-to") || "en");
  const [text, setText] = useState("");
  const [out, setOut] = useState<{ text: string; note: string; src: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [topic, setTopic] = useState("greet");
  useEffect(() => { loadTranslate().then(setTr); }, []);
  useEffect(() => { localStorage.setItem("lughaty-tr-from", from); localStorage.setItem("lughaty-tr-to", to); }, [from, to]);
  const seq = useRef(0);

  const run = useCallback(async (t = text) => {
    const clean = t.trim();
    if (!clean || !tr) { setOut(null); return; }
    const my = ++seq.current;
    let local: any = { text: "", kind: "none", note: "" };
    try { local = tr.trTranslate(clean, from, to); } catch { /* ignore */ }
    const localText: string = local.text || local.textMap?.[to] || "";
    if (localText && local.kind !== "composed") { setOut({ text: localText, note: local.note || "من قاموس لُغتي", src: "القاموس المحلي" }); return; }
    setBusy(true);
    const online = await translateOnline(clean, from, to);
    if (my !== seq.current) return;
    setBusy(false);
    if (online) setOut({ text: online, note: "ترجمة آلية عبر الإنترنت", src: "أونلاين" });
    else if (localText) setOut({ text: localText, note: local.note, src: "القاموس المحلي" });
    else setOut({ text: "", note: "تعذّرت الترجمة — تحقق من الاتصال أو جرّب كلمة أبسط.", src: "" });
  }, [text, tr, from, to]);
  useEffect(() => { const t = setTimeout(() => run(), 450); return () => clearTimeout(t); }, [text, from, to, tr]); // eslint-disable-line

  const swap = () => { setFrom(to); setTo(from); if (out?.text) setText(out.text); };
  const langs: any[] = tr?.TR_LANGS || [];
  const rows = tr?.TR_ROWS?.[topic] || {};
  const order: string[] = tr?.TR_ORDER || [];
  const Sel = ({ v, on }: { v: string; on: (v: string) => void }) => <select className="lang-sel" value={v} onChange={(e) => on(e.target.value)} aria-label="اللغة">{langs.map((l) => <option key={l.code} value={l.code}>{l.flag} {l.name} — {l.native}</option>)}</select>;
  const dirOf = (c: string) => (c === "ar" || c === "ur" ? "rtl" : "ltr");
  return (
    <div className="container page">
      <PageHead kicker="ترجمة فورية" title="ترجمة بين" em="١٠ لغات" lead="قاموس محلي سريع للجمل الشائعة، ويُكمله الاتصال بالإنترنت تلقائياً عند الحاجة." />
      <div className="tr-panels">
        <div className="card">
          <Sel v={from} on={setFrom} />
          <label className="field"><textarea value={text} onChange={(e) => setText(e.target.value)} dir={dirOf(from)} placeholder="اكتب أو الصق النص هنا…" aria-label="النص المراد ترجمته" /></label>
          <div className="row" style={{ marginTop: ".7rem" }}>
            <button className="btn btn-ghost btn-sm" onClick={() => say(text, { lang: TAGS[from], sid: "tr-in" })} disabled={!text}><Icon name="speaker" /> استمع</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setText("")} disabled={!text}><Icon name="close" /> مسح</button>
          </div>
        </div>
        <button className="icon-btn swap" onClick={swap} aria-label="تبديل اللغتين"><Icon name="swap" /></button>
        <div className="card">
          <Sel v={to} on={setTo} />
          <div className="field" style={{ minHeight: 150, alignItems: "flex-start", padding: "1rem", background: "var(--surface-2)" }} aria-live="polite">
            {busy ? <span className="muted">جارٍ الترجمة…</span> : out?.text ? <Speakable as="p" text={out.text} sid="tr-out" lang={to} dir={dirOf(to)} className="" /> : <span className="muted">{out?.note || "الترجمة ستظهر هنا"}</span>}
          </div>
          <div className="row" style={{ marginTop: ".7rem" }}>
            <button className="btn btn-primary btn-sm" disabled={!out?.text} onClick={() => say(out!.text, { lang: TAGS[to], sid: "tr-out" })}><Icon name="speaker" /> استمع</button>
            <button className="btn btn-ghost btn-sm" disabled={!out?.text} onClick={async () => { try { await navigator.clipboard.writeText(out!.text); toast("تم النسخ"); } catch { toast("تعذّر النسخ"); } }}><Icon name="copy" /> نسخ</button>
            {out?.src && <span className="tag">{out.src}</span>}
          </div>
          {out?.text && out.note && <p className="muted" style={{ fontSize: ".85rem", marginTop: ".5rem" }}>{out.note}</p>}
        </div>
      </div>
      <section className="section">
        <h2 className="h3" style={{ marginBottom: "1rem" }}>عبارات جاهزة بحسب الموضوع</h2>
        <div className="topic-tabs" role="tablist">{(tr?.TR_TOPICS || []).map((t: any) => <button key={t.id} role="tab" aria-selected={topic === t.id} onClick={() => setTopic(t.id)}>{t.icon} {t.ar}</button>)}</div>
        <div className="grid-2" style={{ marginTop: "1rem" }}>
          {Object.entries(rows).map(([k, line]) => {
            const cols = String(line).split("|");
            const idx = (c: string) => cols[order.indexOf(c)] || "";
            return (
              <button key={k} className="card hover" style={{ textAlign: "start", display: "grid", gap: ".3rem", cursor: "pointer", font: "inherit", color: "inherit" }} onClick={() => { setText(idx(from)); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                <b dir={dirOf(from)}>{idx(from)}</b><span className="muted" dir={dirOf(to)} lang={to}>{idx(to)}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------- dictionary */
const DLANGS = [["ar", "العربية", "🇸🇦"], ["fr", "الفرنسية", "🇫🇷"], ["es", "الإسبانية", "🇪🇸"], ["de", "الألمانية", "🇩🇪"], ["tr", "التركية", "🇹🇷"], ["ur", "الأردية", "🇵🇰"], ["id", "الإندونيسية", "🇮🇩"], ["ru", "الروسية", "🇷🇺"], ["zh", "الصينية", "🇨🇳"]] as const;
interface Entry { en: string; ar: string; kind: "w" | "v"; ex: string; exAr: string; emoji: string; cat: string; sub: string; id?: string; n: number }
const ENTRIES: Entry[] = (() => {
  const seen = new Set<string>(); const out: Entry[] = [];
  const push = (e: Omit<Entry, "n">) => { const k = e.en.toLowerCase().trim(); if (!k || seen.has(k)) return; seen.add(k); out.push({ ...e, n: out.length + 1 }); };
  allWords.forEach((w) => push({ en: w.en, ar: w.ar, kind: "w", ex: w.example || "", exAr: w.exampleAr || "", emoji: w.emoji || "📘", cat: w.category.ar, sub: "", id: w.id }));
  allVerbs.forEach((v) => push({ en: v.v, ar: v.ar, kind: "v", ex: "", exAr: "", emoji: "🏃", cat: "الأفعال", sub: [v.ps, v.pp].filter(Boolean).join(" · ") }));
  return out;
})();
export function Dict() {
  const { saved, toggleWord, isVerbSaved, toggleVerb, openModal } = useStore();
  const say = useSay();
  const [gl, setGl] = useState<Record<string, Record<string, string>> | null>(null);
  const [q, setQ] = useState("");
  const [type, setType] = useState<"all" | "w" | "v">("all");
  const [live, setLive] = useState<Record<string, Record<string, string>>>({});
  const [busy, setBusy] = useState<string>("");
  useEffect(() => { loadGlosses().then(setGl); }, []);
  const items = useMemo(() => {
    const n = q.trim().toLowerCase();
    return ENTRIES.filter((e) => {
      if (type !== "all" && e.kind !== type) return false;
      if (!n) return true;
      if (e.en.toLowerCase().includes(n) || (e.ar || "").includes(n)) return true;
      if (extraMeanings(e.en, e.kind === "v" ? "verb" : "word").some((t) => String(t).toLowerCase().includes(n))) return true;
      if (n.length > 2 && gl) { const g = gl[e.en.toLowerCase()]; if (g && Object.values(g).some((t) => String(t).toLowerCase().includes(n))) return true; }
      return false;
    });
  }, [q, type, gl]);
  const win = useWindowed(items, 10, q + type);
  const translateAll = async (e: Entry) => {
    setBusy(e.en);
    const res: Record<string, string> = {};
    await Promise.all(DLANGS.filter(([c]) => c !== "ar").map(async ([c]) => { const r = await translateOnline(e.en, "en", c); if (r) res[c] = r; }));
    setLive((p) => ({ ...p, [e.en.toLowerCase()]: res })); setBusy("");
  };
  const val = (e: Entry, c: string) => (c === "ar" ? e.ar : live[e.en.toLowerCase()]?.[c] || gl?.[e.en.toLowerCase()]?.[c] || "");
  return (
    <div className="container page">
      <PageHead kicker="قاموسي الشامل" title="قاموس" em="بعشر لغات" lead={`${arNum(ENTRIES.length.toLocaleString("en-US").replace(/,/g, "٬"))} مدخل بين كلمات وأفعال — بالمعنى والنطق والترجمة إلى ٩ لغات.`} />
      <div className="toolbar">
        <label className="field"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بأي لغة…" aria-label="ابحث في القاموس" /></label>
        <div className="seg">{([["all", "الكل"], ["w", "كلمات"], ["v", "أفعال"]] as const).map(([k, l]) => <button key={k} aria-pressed={type === k} onClick={() => setType(k)}>{l}</button>)}</div>
      </div>
      {!gl && <p className="muted" style={{ marginBottom: "1rem" }}>جارٍ تحميل ترجمات اللغات…</p>}
      <div style={{ display: "grid", gap: "1rem" }} className="stagger">
        {win.slice.map((e, k) => {
          const isSaved = e.kind === "w" ? !!e.id && saved.has(e.id) : isVerbSaved(e.en);
          return (
            <article key={e.en + e.n} className="card" style={{ ["--i" as string]: k, display: "grid", gap: ".8rem" }}>
              <div className="row">
                <span className="num">{arNum(e.n)}</span><span style={{ fontSize: "1.8rem" }}>{e.emoji}</span>
                <div className="grow" style={{ minWidth: 160 }}>
                  <Speakable as="h3" className="word-en" text={e.en} sid={`d-${e.n}`} /><p className="word-ar" style={{ fontSize: "1.05rem" }}>{e.ar}</p>
                  <Sense word={e.en} kind={e.kind === "v" ? "verb" : "word"} />
                </div>
                <PlayBtn text={e.en} sid={`d-${e.n}`} /><PlayBtn text={e.en} sid={`d-${e.n}`} speed="slow" icon="turtle" />
                <button className="mini" aria-label="تدريب بالمايك" onClick={() => openModal({ kind: "mic", text: e.en, ar: e.ar, label: "تدريب النطق" })}><Icon name="mic" /></button>
                <SaveHeart on={isSaved} label="حفظ في مكتبتي" onClick={() => (e.kind === "w" && e.id ? toggleWord(e.id) : toggleVerb(e.en, e.ar))} />
              </div>
              <div className="chips"><span className="tag">{e.kind === "v" ? "فعل" : "كلمة"}</span><span className="tag gold">{e.cat}</span>{e.sub && <span className="tag" lang="en">{e.sub}</span>}</div>
              {e.ex && <div><p lang="en" dir="ltr" style={{ fontFamily: "var(--font-en)", fontSize: "1.05rem" }}>{e.ex}</p><p className="muted">{e.exAr}</p></div>}
              <div className="matrix">
                {DLANGS.map(([c, name, flag]) => { const v = val(e, c); return (
                  <div key={c} className={`cell ${v ? "" : "empty"}`} dir={c === "ar" || c === "ur" ? "rtl" : "ltr"} lang={TAGS[c]}>
                    <span title={name}>{flag} {v || "…"}</span>
                    {v && <button className="mini" style={{ width: 30, height: 30 }} aria-label={`نطق ${name}`} onClick={() => say(v, { lang: TAGS[c], sid: `dl-${e.n}-${c}` })}><Icon name="speaker" style={{ width: 15, height: 15 }} /></button>}
                  </div>); })}
              </div>
              <div><button className="btn btn-soft btn-sm" disabled={busy === e.en} onClick={() => translateAll(e)}>🌐 {busy === e.en ? "جارٍ الترجمة…" : "ترجم أونلاين لكل اللغات"}</button></div>
            </article>
          );
        })}
        {!win.slice.length && <Empty title="لا توجد نتائج" text="جرّب كلمة أخرى أو لغة مختلفة." />}
        {win.slice.length > 0 && <ListFoot w={win} noun="مدخل" onMore={win.more} />}
      </div>
    </div>
  );
}
void allRules;
