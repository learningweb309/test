import { useEffect, useMemo, useState, type ReactNode } from "react";
import { allPhrases, allRules, allVerbs, allWords } from "../data/core";
import { PTE_STAGE_TASKS, PTE_TASKS, classifyLevel, levelNames, levels, order } from "../data/levels";
import { loadPte } from "../data/lazy";
import { PlayBtn, Speakable } from "../components/Audio";
import { Empty, ListFoot, useWindowed } from "../components/common";
import { Icon } from "../components/Icons";
import { arNum, useStore } from "../lib/store";

/* ------------------------------------------------------------ helpers */
const LS = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) || "") as T; } catch { return d; } };
const useLS = <T,>(k: string, d: T) => { const [v, setV] = useState<T>(() => LS(k, d)); useEffect(() => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* quota */ } }, [k, v]); return [v, setV] as const; };
type Pte = { resources: any; handouts: any; bank: any[] };
function usePte() { const [d, setD] = useState<Pte | null>(null); useEffect(() => { loadPte().then(setD); }, []); return d; }

/** Opens the original PDF (placed in /pdfs next to the site). If the file isn't deployed yet, falls back to the in-app copy. */
function usePdfOpener(inApp: (file: string) => void) {
  const { toast } = useStore();
  return async (file: string, page?: number) => {
    const url = `./pdfs/${file}${page ? `#page=${page}` : ""}`;
    try {
      const r = await fetch(`./pdfs/${file}`, { method: "HEAD" });
      const ct = r.headers.get("content-type") || "";
      if (r.ok && /pdf/i.test(ct)) { window.open(url, "_blank", "noopener"); return; }
    } catch { /* offline / file:// */ }
    toast("الملف الأصلي غير مرفوع على الخادم بعد — نعرض لك محتواه داخل الموقع");
    inApp(file);
  };
}

const PDF_META: Record<string, { tab: string; cls: string; label: string }> = {
  "collocations.pdf": { tab: "colloc", cls: "c1", label: "التلازمات" },
  "academic-vocabulary.pdf": { tab: "vocab", cls: "c2", label: "المفردات" },
  "grammar-workbook.pdf": { tab: "grammar", cls: "c3", label: "القواعد" },
  "speaking-writing-templates.pdf": { tab: "templates", cls: "c4", label: "القوالب" },
  "weekly-practice-07-13-dec-2026.pdf": { tab: "weekly", cls: "c5", label: "أسبوعي ١" },
  "weekly-practice-14-20-dec-2026.pdf": { tab: "weekly", cls: "c6", label: "أسبوعي ٢" },
};

/* ============================================================== CEFR */
function CefrTrack() {
  const { toast } = useStore();
  const [cur, setCur] = useState(() => (order.includes(localStorage.getItem("lughaty-cefr-level") || "") ? localStorage.getItem("lughaty-cefr-level")! : "A1"));
  const [prog, setProg] = useLS<Record<string, boolean>>("lughaty-learning-progress", {});
  const [view, setView] = useState<"lesson" | "library">("lesson");
  const [pick, setPick] = useState<number | null>(null);
  const [type, setType] = useState("all");
  const [q, setQ] = useState("");
  const d = levels[cur];
  useEffect(() => { localStorage.setItem("lughaty-cefr-level", cur); setPick(null); }, [cur]);

  const library = useMemo(() => {
    const out: { id: string; type: string; en: string; ar: string; category: string; level: string }[] = [];
    allWords.forEach((w) => out.push({ id: "w-" + w.id, type: "كلمة", en: w.en, ar: w.ar, category: w.category.ar, level: classifyLevel(w.en, w.category.en || w.category.ar, "كلمة") }));
    allPhrases.forEach((p) => out.push({ id: "p-" + p.id, type: "تعبير", en: p.en, ar: p.ar, category: p.category.ar, level: classifyLevel(p.en, p.category.en || p.category.ar, "تعبير") }));
    allRules.forEach((r) => out.push({ id: "r-" + r.id, type: "قاعدة", en: r.en, ar: r.ar, category: r.section.ar, level: classifyLevel(r.en, r.section.en || r.section.ar, "قاعدة", (r as any).level) }));
    allVerbs.forEach((v) => out.push({ id: "v-" + v.cat + "-" + v.v, type: "فعل", en: v.v, ar: v.ar, category: v.catAr, level: classifyLevel(v.v, v.catAr, "فعل") }));
    return out;
  }, []);
  const byLevel = useMemo(() => Object.fromEntries(order.map((l) => [l, library.filter((x) => x.level === l)])), [library]);
  const items = useMemo(() => { const n = q.trim().toLowerCase(); return byLevel[cur].filter((x) => (type === "all" || x.type === type) && (!n || [x.en, x.ar, x.category].some((v) => v.toLowerCase().includes(n)))); }, [byLevel, cur, type, q]);
  const win = useWindowed(items, 36, cur + type + q);
  const done = Object.values(prog).filter(Boolean).length;

  return (
    <div>
      <div className="section-head" style={{ marginTop: "1.6rem" }}>
        <div><span className="eyebrow">مسار الإنجليزية العامة</span><h2 className="h2" style={{ marginTop: ".4rem" }}>اختر <em>مستواك</em></h2></div>
        <span className="tag gold">أنجزت {arNum(done)} من {arNum(order.length)} مستويات — تقدّمك محفوظ</span>
      </div>
      <div className="level-rail" role="tablist" aria-label="مستويات CEFR">
        {order.map((l) => (
          <button key={l} role="tab" aria-selected={cur === l} className={`level ${cur === l ? "on" : ""}`} onClick={() => setCur(l)}>
            {prog[l] && <span className="done">✓</span>}<b>{l}</b><small>{levelNames[l]}</small>
          </button>
        ))}
      </div>
      <div className="seg" style={{ marginBottom: "1.2rem" }}>
        <button aria-pressed={view === "lesson"} onClick={() => setView("lesson")}>الدرس والتدريب</button>
        <button aria-pressed={view === "library"} onClick={() => setView("library")}>مكتبة الكلمات <small>{arNum(byLevel[cur].length)}</small></button>
      </div>
      {view === "lesson" ? (
        <article key={cur} style={{ animation: "pageIn .45s var(--ease) both" }}>
          <div className="card" style={{ marginBottom: "1rem", background: "linear-gradient(135deg,var(--accent-soft),var(--surface))" }}>
            <span className="tag">CEFR · {cur} · درس تمهيدي</span>
            <h2 className="h2" style={{ marginTop: ".6rem" }}>{d.title}</h2><p className="muted">{d.goal}</p>
          </div>
          <div className="lesson-grid">
            <section className="card"><h3 className="h3" style={{ marginBottom: ".6rem" }}>كلمات المستوى</h3>
              {d.words.map(([en, ar]: string[]) => <div className="term" key={en}><b lang="en">{en}</b><span>{ar}</span><PlayBtn text={en} sid={`lw-${cur}-${en}`} /></div>)}</section>
            <section className="card"><h3 className="h3" style={{ marginBottom: ".6rem" }}>أفعال مهمة</h3>
              {d.verbs.map(([en, ar]: string[]) => <div className="term" key={en}><b lang="en">{en}</b><span>{ar}</span><PlayBtn text={en} sid={`lv-${cur}-${en}`} /></div>)}</section>
            <section className="card wide" style={{ display: "grid", gap: ".8rem" }}><h3 className="h3">تعبير + قاعدة</h3>
              <Speakable as="blockquote" className="quote" text={d.phrase[0]} sid={`lp-${cur}`} />
              <div className="audio-bar"><PlayBtn text={d.phrase[0]} sid={`lp-${cur}`} accent="US" variant="pill" flag="🇺🇸" label="أمريكي" /><PlayBtn text={d.phrase[0]} sid={`lp-${cur}`} accent="UK" variant="pill" flag="🇬🇧" label="بريطاني" /></div>
              <p>{d.phrase[1]}</p>
              <div className="note"><Icon name="info" style={{ width: 22, height: 22, flex: "none", color: "var(--gold)" }} /><span><b lang="en">{d.grammar[0]}</b> — {d.grammar[1]}</span></div></section>
            <section className="card wide" style={{ display: "grid", gap: ".6rem" }}><h3 className="h3">قراءة قصيرة</h3>
              <Speakable as="p" text={d.reading} sid={`lr-${cur}`} className="quote" />
              <div className="audio-bar"><PlayBtn text={d.reading} sid={`lr-${cur}`} variant="pill" label="استمع للقراءة" /><PlayBtn text={d.reading} sid={`lr-${cur}`} speed="slow" icon="turtle" title="مبطّئ" /></div>
              <b style={{ marginTop: ".6rem" }} lang="en" dir="ltr">{d.question}</b>
              <div>{d.options.map((o: string, i: number) => <button key={i} className={`answer ${pick === null ? "" : i === d.answer ? "ok" : pick === i ? "bad" : ""}`} style={{ direction: "ltr", textAlign: "start" }} onClick={() => { setPick(i); toast(i === d.answer ? "إجابة صحيحة 🎉" : "حاول مرة أخرى"); }}>{o}</button>)}</div>
              <button className="btn btn-primary" style={{ justifySelf: "start", marginTop: ".6rem" }} onClick={() => { setProg({ ...prog, [cur]: true }); toast(`أنجزت درس ${cur}`); }}>{prog[cur] ? "راجع الدرس مرة أخرى ✓" : "أنهيت الدرس"}</button>
            </section>
          </div>
        </article>
      ) : (
        <div>
          <div className="toolbar">
            <label className="field"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`ابحث في مكتبة ${cur}…`} aria-label="بحث" /></label>
            <div className="seg">{["all", "كلمة", "فعل", "تعبير", "قاعدة"].map((t) => <button key={t} aria-pressed={type === t} onClick={() => setType(t)}>{t === "all" ? "الكل" : t}</button>)}</div>
          </div>
          <div className="grid-cards" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))" }}>
            {win.slice.map((x) => (
              <div key={x.id} className="colloc"><span style={{ display: "grid", gap: ".1rem" }}><b lang="en">{x.en}</b><span style={{ textAlign: "start" }}>{x.ar}</span><small className="muted">{x.type} · {x.category}</small></span><PlayBtn text={x.en} sid={`lib-${x.id}`} /></div>
            ))}
            {!win.slice.length && <Empty title="لا توجد نتائج" />}
            {win.slice.length > 0 && <ListFoot w={win} noun="عنصراً" onMore={win.more} />}
          </div>
        </div>
      )}
    </div>
  );
}

/* ====================================================== PTE task player */
function TaskPlayer({ task, done, onDone }: { task: any; done: boolean; onDone: () => void }) {
  const { openModal, toast } = useStore();
  const [sel, setSel] = useState<number[]>([]);
  const [gaps, setGaps] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [order, setOrder] = useState<number[]>([]);
  const [marks, setMarks] = useState<string[]>([]);
  const [res, setRes] = useState<null | boolean>(null);
  const k = task.kind;
  const finish = (ok: boolean) => { setRes(ok); toast(ok ? "إجابة صحيحة ✓" : "راجع الإجابة وحاول مرة أخرى"); if (ok) onDone(); };
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="card" style={{ display: "grid", gap: "1rem", background: "var(--surface-2)" }}>
      <p>{task.prompt}</p>
      {task.script && ["speak", "text", "multi", "single", "fill", "cloze", "dictation", "highlight"].includes(k) && (k === "speak" || (task.section === "listening") || k === "text" && task.id === "summarize-written" || k === "multi" && task.section === "reading") && (
        k === "dictation" || task.section === "listening" ? (
          <div className="audio-bar"><PlayBtn text={task.script} sid={`t-${task.id}`} variant="round" title="استمع" /><PlayBtn text={task.script} sid={`t-${task.id}`} speed="slow" variant="pill" icon="turtle" label="أبطأ" /><span className="muted">استمع إلى المقطع — لن يظهر النص قبل الحل</span></div>
        ) : (
          <>
            <Speakable as="p" text={task.script} sid={`t-${task.id}`} className="quote" />
            <div className="audio-bar"><PlayBtn text={task.script} sid={`t-${task.id}`} variant="pill" label="استمع" />
              {k === "speak" && <button className="pill-btn" onClick={() => openModal({ kind: "mic", text: task.script, label: task.name.split("·")[0] })}><Icon name="mic" /> سجّل نطقك</button>}</div>
          </>
        )
      )}
      {task.chart && <div className="chart" aria-label="رسم بياني تدريبي">{[["Reading club", 24], ["Walking group", 18], ["Gardening workshop", 12]].map(([n, v]) => <div className="bar" key={n as string}><span>{n}</span><i style={{ width: `${(v as number) * 3.4}%` }} /><b>{v}</b></div>)}</div>}

      {k === "speak" && !task.script && <button className="pill-btn" style={{ justifySelf: "start" }} onClick={() => openModal({ kind: "mic", text: task.prompt.slice(0, 80), label: task.name.split("·")[0] })}><Icon name="mic" /> سجّل إجابتك</button>}

      {(k === "single" || k === "multi") && (
        <div>{task.options.map((o: string, i: number) => {
          const on = sel.includes(i); const correct = k === "multi" ? task.answers.includes(i) : task.answer === i;
          const cls = res === null ? (on ? "sel" : "") : correct ? "ok" : on ? "bad" : "";
          return <button key={i} className={`answer ${cls}`} onClick={() => { if (res !== null) return; setSel(k === "multi" ? (on ? sel.filter((x) => x !== i) : [...sel, i]) : [i]); }}>{k === "multi" ? (on ? "☑ " : "☐ ") : (on ? "◉ " : "○ ")}{o}</button>;
        })}</div>
      )}
      {k === "cloze" && (
        <div style={{ display: "grid", gap: ".8rem" }}>
          <p lang="en" dir="ltr" style={{ fontFamily: "var(--font-en)", fontSize: "1.1rem", textAlign: "start" }}>{task.prompt}</p>
          {task.gaps.map((opts: string[], gi: number) => (
            <div key={gi} className="row"><b>{arNum(gi + 1)}</b>{opts.map((o) => { const on = gaps[gi] === o; const cls = res === null ? (on ? "on" : "") : o === task.answers[gi] ? "on" : ""; return <button key={o} className={`chip ${cls}`} style={on && res !== null && o !== task.answers[gi] ? { borderColor: "var(--bad)", color: "var(--bad)" } : {}} onClick={() => res === null && setGaps((g) => { const n = [...g]; n[gi] = o; return n; })}>{o}</button>; })}</div>
          ))}
        </div>
      )}
      {k === "fill" && <label className="field" style={{ direction: "ltr" }}><input value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب الإجابة…" aria-label="الإجابة" style={{ fontFamily: "var(--font-en)" }} /></label>}
      {(k === "text" || k === "dictation") && <><textarea className="hub-textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder={k === "dictation" ? "اكتب ما تسمعه…" : "اكتب إجابتك هنا…"} aria-label="إجابتك" />{k === "text" && <small className="muted">عدد الكلمات: {arNum(wordCount)}</small>}</>}
      {k === "order" && (
        <div style={{ display: "grid", gap: ".5rem" }}>
          {task.items.map((it: string, i: number) => { const pos = order.indexOf(i); return <button key={i} className="order-item" style={pos >= 0 ? { borderColor: "var(--accent)", background: "var(--accent-soft)" } : {}} onClick={() => res === null && setOrder(pos >= 0 ? order.filter((x) => x !== i) : [...order, i])}><b>{pos >= 0 ? arNum(pos + 1) : "•"}</b>{it}</button>; })}
          <button className="btn btn-ghost btn-sm" style={{ justifySelf: "start" }} onClick={() => { setOrder([]); setRes(null); }}>إعادة الترتيب</button>
        </div>
      )}
      {k === "highlight" && (
        <p dir="ltr" lang="en" style={{ fontFamily: "var(--font-en)", fontSize: "1.15rem", lineHeight: 2.2, textAlign: "start" }}>
          {String(task.display).split(" ").map((w, i) => { const clean = w.replace(/[.,]/g, ""); const on = marks.includes(clean); return <span key={i}><button className={`word-pick ${on ? "on" : ""}`} onClick={() => res === null && setMarks(on ? marks.filter((x) => x !== clean) : [...marks, clean])} style={res !== null && task.wrong.includes(clean) ? { outline: "2px solid var(--ok)" } : {}}>{w}</button>{" "}</span>; })}
        </p>
      )}

      <div className="row">
        {k === "speak" || (k === "text" && false) ? <button className="btn btn-primary btn-sm" onClick={() => { onDone(); toast("تم تسجيل التدريب ✓"); }}>أنهيت التدريب</button> : (
          <button className="btn btn-primary btn-sm" onClick={() => {
            if (k === "single") finish(sel[0] === task.answer);
            else if (k === "multi") finish(sel.length === task.answers.length && task.answers.every((a: number) => sel.includes(a)));
            else if (k === "cloze") finish(task.answers.every((a: string, i: number) => gaps[i] === a));
            else if (k === "fill") finish((task.accept || [task.answer]).some((a: string) => norm(a) === norm(text)));
            else if (k === "order") finish(order.length === task.answer.length && task.answer.every((a: number, i: number) => order[i] === a));
            else if (k === "highlight") finish(marks.length === task.wrong.length && task.wrong.every((x: string) => marks.includes(x)));
            else if (k === "dictation") finish(norm(text) === norm(task.answer));
            else { onDone(); toast("تم تسجيل التدريب ✓"); }
          }}>{k === "text" ? "أنهيت الكتابة" : "تحقّق من الإجابة"}</button>
        )}
        {done && <span className="tag" style={{ background: "var(--ok-soft)", color: "var(--ok)" }}>✓ أنجزت هذه المهمة</span>}
        {res === false && k === "dictation" && <span className="tag" lang="en">{task.answer}</span>}
        {res === false && k === "fill" && <span className="tag" lang="en">{task.answer}</span>}
      </div>
      <div className="note"><Icon name="info" style={{ width: 20, height: 20, flex: "none", color: "var(--gold)" }} /><span>{task.tip}</span></div>
    </div>
  );
}

/* ================================================================ PTE */
const SKILLS: [string, string, string][] = [["all", "كل المهارات", "🎯"], ["speaking-writing", "التحدث والكتابة", "🎤"], ["reading", "القراءة", "📖"], ["listening", "الاستماع", "🎧"]];
const STAGES: { id: string; name: string; sub: string; color: string }[] = [
  { id: "foundation", name: "تأسيس", sub: "ابدأ بالأساسيات واستراتيجيات المهام", color: "var(--accent)" },
  { id: "intermediate", name: "متوسط", sub: "وسّع المهارات وتدرّب على أنواع أكثر", color: "#D69E2E" },
  { id: "advanced", name: "متقدم", sub: "مهام متقدمة وتطبيقات مركّبة", color: "#DD6B20" },
  { id: "mock", name: "محاكاة كاملة", sub: "تتابع تدريبي يمرّ على كل أنواع المهام", color: "#C53030" },
];

function PteTrack() {
  const d = usePte();
  const [tab, setTab] = useState<"map" | "tasks" | "colloc" | "vocab" | "grammar" | "templates" | "weekly">("map");
  const [weeklyWeek, setWeeklyWeek] = useState("all");
  const open = usePdfOpener((file) => { const m = PDF_META[file]; if (m) { setTab(m.tab as any); if (m.tab === "weekly") setWeeklyWeek(file.includes("07-13") ? "0" : "1"); window.scrollTo({ top: 0, behavior: "smooth" }); } });
  const tabs: [typeof tab, string, string][] = [["map", "خريطة المسار", "🧭"], ["tasks", "تدريب المهام", "🎯"], ["colloc", "التلازمات", "🔗"], ["vocab", "المفردات", "📚"], ["grammar", "القواعد", "🧩"], ["templates", "القوالب", "📝"], ["weekly", "المراجعة الأسبوعية", "🗓️"]];
  return (
    <div>
      <div className="section-head" style={{ marginTop: "1.6rem" }}>
        <div><span className="eyebrow">PTE Academic</span><h2 className="h2" style={{ marginTop: ".4rem" }}>مسار <em>التحضير للاختبار</em></h2></div>
        <span className="tag gold">٦ ملفات PDF · موزّعة على المستويات والمهارات</span>
      </div>
      <div className="topic-tabs" role="tablist" aria-label="أقسام PTE">
        {tabs.map(([k, l, i]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}><span>{i}</span>{l}</button>)}
      </div>
      <div key={tab} style={{ marginTop: "1.4rem", animation: "pageIn .4s var(--ease) both" }}>
        {!d ? <p className="muted">جارٍ تحميل مواد PTE…</p> : (
          <>
            {tab === "map" && <PteMap d={d} open={open} go={(t) => setTab(t as any)} />}
            {tab === "tasks" && <PteTasks />}
            {tab === "colloc" && <Collocations d={d} open={open} />}
            {tab === "vocab" && <Vocabulary d={d} open={open} />}
            {tab === "grammar" && <GrammarHandouts d={d} open={open} />}
            {tab === "templates" && <Templates d={d} open={open} />}
            {tab === "weekly" && <Weekly d={d} open={open} week={weeklyWeek} setWeek={setWeeklyWeek} />}
          </>
        )}
      </div>
    </div>
  );
}

type OpenFn = (file: string, page?: number) => void;

function PdfCard({ file, title, en, pages, summary, open, go, extra }: { file: string; title: string; en: string; pages: number; summary: string; open: OpenFn; go: () => void; extra?: ReactNode }) {
  const m = PDF_META[file];
  return (
    <article className="card hover pdf-card">
      <div className="pdf-top">
        <span className={`pdf-ico ${m?.cls || ""}`} aria-hidden="true"><Icon name="pdf" />PDF</span>
        <div><h3>{title}</h3><small className="muted" lang="en">{en}</small><div className="pdf-meta" style={{ marginTop: ".4rem" }}><span className="tag">{arNum(pages)} صفحة</span><span className="tag gold" lang="en" style={{ direction: "ltr" }}>{file}</span></div></div>
      </div>
      <p className="muted" style={{ fontSize: ".93rem" }}>{summary}</p>
      {extra}
      <div className="pdf-actions">
        <button className="btn btn-primary btn-sm" onClick={() => open(file)} aria-label={`افتح الملف الأصلي ${file}`}><Icon name="pdf" /> فتح الملف الأصلي</button>
        <button className="btn btn-ghost btn-sm" onClick={go}>تصفّح محتواه <Icon name="arrow" className="flip" /></button>
      </div>
    </article>
  );
}

function PteMap({ d, open, go }: { d: Pte; open: OpenFn; go: (t: string) => void }) {
  const R = d.resources;
  const docs: any[] = [
    ...R.docs.map((x: any) => ({ file: x.file, title: x.title, en: x.en, pages: x.pages, summary: x.summary })),
    ...R.predictionWeeks.map((w: any) => ({ file: w.file, title: w.title, en: "Weekly Practice", pages: w.pages, summary: `${arNum(w.totalTasks)} نوع مهمة موزّعة على التحدث والكتابة والقراءة والاستماع — مع أرقام الصفحات.` })),
  ];
  const order6 = ["collocations.pdf", "academic-vocabulary.pdf", "grammar-workbook.pdf", "speaking-writing-templates.pdf", ...R.predictionWeeks.map((w: any) => w.file)];
  docs.sort((a, b) => order6.indexOf(a.file) - order6.indexOf(b.file));
  const plan: Record<string, { grammar: string; vocab: string; colloc: string; tpl: string; weekly: string }> = {
    foundation: { grammar: "المضارع، الماضي، المستقبل، أدوات التعريف (ص ٣–٩)", vocab: "Education & Research · Science & Technology · Environment & Climate", colloc: "A – F", tpl: "نصائح سريعة · الرد على موقف", weekly: "Read Aloud · Repeat Sentence · Answer Short Question" },
    intermediate: { grammar: "الأفعال الناقصة، الشرط، المبني للمجهول (ص ١٠–١٣)", vocab: "Society & Culture · Business & Economics", colloc: "G – P", tpl: "إعادة سرد المحاضرة · تلخيص مناقشة جماعية", weekly: "Re-tell Lecture · Group Discussion · Fill in the Blanks" },
    advanced: { grammar: "الجمل الموصولة، حروف الجر للبيانات (ص ١٤–١٦)", vocab: "Health & Psychology · Data & Trends", colloc: "Q – Z", tpl: "وصف الصورة · تلخيص نص · كتابة مقال", weekly: "Describe Image · Summarize Text · Write Essay · Re-order" },
    mock: { grammar: "تمارين ومفتاح الإجابات (ص ١٧–١٨)", vocab: "مراجعة المفردات السبع", colloc: "كل الحروف", tpl: "قائمة يوم الاختبار (ص ١٨–٢٠)", weekly: "الحزمتان الأسبوعيتان كاملتين (٦٧٢ صفحة)" },
  };
  return (
    <div style={{ display: "grid", gap: "2rem" }}>
      <section>
        <h3 className="h3" style={{ marginBottom: ".4rem" }}>ملفات PTE الستة</h3>
        <p className="muted" style={{ marginBottom: "1rem" }}>اضغط أيقونة <b>PDF</b> لفتح الملف الأصلي، أو «تصفّح محتواه» لقراءته منظّماً داخل الموقع.</p>
        <div className="grid-cards stagger" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(310px,1fr))" }}>
          {docs.map((x, i) => <div key={x.file} style={{ ["--i" as string]: i }}><PdfCard {...x} open={open} go={() => go(PDF_META[x.file].tab)} /></div>)}
        </div>
      </section>
      <section>
        <h3 className="h3" style={{ marginBottom: "1rem" }}>الخطة التدريجية: كل مستوى وما يناسبه</h3>
        <div className="roadmap">
          {STAGES.map((s) => (
            <div className="card stage" key={s.id} style={{ borderTopColor: s.color }}>
              <h3>{s.name}</h3><p className="muted" style={{ fontSize: ".88rem" }}>{s.sub}</p>
              <span className="tag">{arNum(PTE_STAGE_TASKS[s.id].length)} مهمة تدريب</span>
              <ul>
                <li><span><b>قواعد:</b> {plan[s.id].grammar}</span></li><li><span><b>مفردات:</b> {plan[s.id].vocab}</span></li>
                <li><span><b>تلازمات:</b> {plan[s.id].colloc}</span></li><li><span><b>قوالب:</b> {plan[s.id].tpl}</span></li><li><span><b>أسبوعي:</b> {plan[s.id].weekly}</span></li>
              </ul>
              <button className="btn btn-soft btn-sm" style={{ marginTop: "auto" }} onClick={() => { localStorage.setItem("lughaty-pte-stage", s.id); go("tasks"); }}>ابدأ هذا المستوى</button>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h3 className="h3" style={{ marginBottom: "1rem" }}>حسب المهارة</h3>
        <div className="grid-cards" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))" }}>
          {[["🎤", "التحدث", "Read Aloud · Repeat · Describe Image · Re-tell · Respond", ["templates", "weekly"]], ["✍️", "الكتابة", "Summarize Written Text · Write Essay", ["templates", "colloc", "grammar"]], ["📖", "القراءة", "Fill in the Blanks · Re-order · Multiple Choice", ["vocab", "weekly"]], ["🎧", "الاستماع", "Summarize Spoken · Fill in Blanks · Dictation", ["weekly", "tasks"]]].map(([ic, t, s, links]) => (
            <div className="card" key={t as string}><span style={{ fontSize: "1.8rem" }}>{ic}</span><h3 className="h3" style={{ margin: ".4rem 0" }}>{t}</h3><p className="muted" style={{ fontSize: ".88rem", direction: "ltr", textAlign: "start" }}>{s}</p>
              <div className="chips" style={{ marginTop: ".7rem" }}>{(links as string[]).map((l) => <button key={l} className="chip" onClick={() => go(l)}>{({ templates: "القوالب", weekly: "الأسبوعي", colloc: "التلازمات", grammar: "القواعد", vocab: "المفردات", tasks: "التدريب" } as any)[l]}</button>)}</div></div>
          ))}
        </div>
      </section>
    </div>
  );
}

function PteTasks() {
  const [stage, setStage] = useState(() => localStorage.getItem("lughaty-pte-stage") || "foundation");
  const [skill, setSkill] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [prog, setProg] = useLS<Record<string, boolean>>("lughaty-pte-progress", {});
  const tasks = PTE_TASKS.filter((t) => PTE_STAGE_TASKS[stage].includes(t.id) && (skill === "all" || t.section === skill));
  const doneN = PTE_STAGE_TASKS[stage].filter((id) => prog[id]).length;
  return (
    <div style={{ display: "grid", gap: "1.2rem" }}>
      <div className="toolbar" style={{ marginBottom: 0 }}>
        <div className="seg">{STAGES.map((s) => <button key={s.id} aria-pressed={stage === s.id} onClick={() => { setStage(s.id); localStorage.setItem("lughaty-pte-stage", s.id); }}>{s.name}</button>)}</div>
        <div className="seg">{SKILLS.map(([k, l, i]) => <button key={k} aria-pressed={skill === k} onClick={() => setSkill(k)}>{i} {l}</button>)}</div>
        <span className="tag gold">أنجزت {arNum(doneN)} / {arNum(PTE_STAGE_TASKS[stage].length)}</span>
      </div>
      <p className="muted">{STAGES.find((s) => s.id === stage)?.sub}. تدريبات أصلية غير رسمية — النتائج للتعلّم فقط.</p>
      <div style={{ display: "grid", gap: ".7rem" }}>
        {tasks.map((t) => (
          <div key={t.id}>
            <button className="card hover" style={{ width: "100%", textAlign: "start", display: "flex", alignItems: "center", gap: "1rem", font: "inherit", color: "inherit", cursor: "pointer" }} onClick={() => setOpenId(openId === t.id ? null : t.id)} aria-expanded={openId === t.id}>
              <span className="tag">{SKILLS.find((s) => s[0] === t.section)?.[2]} {t.skill}</span>
              <b style={{ flex: 1 }} lang="en">{t.name}</b>
              {prog[t.id] && <span className="tag" style={{ background: "var(--ok-soft)", color: "var(--ok)" }}>✓</span>}
              <Icon name="chev" style={{ width: 18, height: 18, transform: openId === t.id ? "rotate(180deg)" : "none", transition: "transform .3s" }} />
            </button>
            {openId === t.id && <div style={{ marginTop: ".5rem", animation: "pageIn .35s var(--ease) both" }}><TaskPlayer key={t.id} task={t} done={!!prog[t.id]} onDone={() => setProg({ ...prog, [t.id]: true })} /></div>}
          </div>
        ))}
        {!tasks.length && <Empty title="لا مهام لهذه المهارة في هذا المستوى" text="اختر مهارة أخرى أو مستوى «محاكاة كاملة»." />}
      </div>
    </div>
  );
}

function SourceBar({ file, label, pages, open }: { file: string; label: string; pages: number; open: OpenFn }) {
  const m = PDF_META[file];
  return (
    <div className="card" style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap", padding: "1rem 1.2rem" }}>
      <span className={`pdf-ico ${m?.cls}`} style={{ width: 44, height: 54, fontSize: ".6rem" }}>PDF</span>
      <div style={{ flex: 1, minWidth: 200 }}><b>{label}</b><small className="muted" style={{ display: "block", direction: "ltr", textAlign: "start" }}>{file} · {pages} pages</small></div>
      <button className="btn btn-primary btn-sm" onClick={() => open(file)}><Icon name="external" /> الملف الأصلي</button>
    </div>
  );
}

function Collocations({ d, open }: { d: Pte; open: OpenFn }) {
  const all: any[] = d.resources.collocations;
  const [q, setQ] = useState(""); const [letter, setLetter] = useState("all");
  const letters = useMemo(() => [...new Set(all.map((x) => x.letter))].sort(), [all]);
  const items = useMemo(() => { const n = q.trim().toLowerCase(); return all.filter((x) => (letter === "all" || x.letter === letter) && (!n || x.en.toLowerCase().includes(n) || x.ar.includes(n))); }, [all, q, letter]);
  const win = useWindowed(items, 60, q + letter);
  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <SourceBar file="collocations.pdf" label="التلازمات الأكاديمية — Academic Collocations" pages={78} open={open} />
      <div className="toolbar" style={{ marginBottom: 0 }}><label className="field"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`ابحث في ${arNum(all.length)} تلازماً…`} aria-label="بحث" /></label></div>
      <div className="az"><button className={letter === "all" ? "on" : ""} onClick={() => setLetter("all")} style={{ width: "auto", padding: "0 .8rem" }}>الكل</button>{letters.map((l) => <button key={l} className={letter === l ? "on" : ""} onClick={() => setLetter(l)}>{l}</button>)}</div>
      <div className="grid-cards" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))" }}>
        {win.slice.map((x) => <div className="colloc" key={x.n}><span className="num">{arNum(x.n)}</span><b style={{ flex: 1 }}>{x.en}</b><span>{x.ar}</span><PlayBtn text={String(x.en).replace(/[()]/g, "")} sid={`co-${x.n}`} /></div>)}
        {win.slice.length > 0 ? <ListFoot w={win} noun="تلازماً" onMore={win.more} /> : <Empty title="لا نتائج" />}
      </div>
    </div>
  );
}

function Vocabulary({ d, open }: { d: Pte; open: OpenFn }) {
  const all: any[] = d.resources.vocabulary;
  const themes = useMemo(() => [...new Set(all.map((v) => v.theme))], [all]);
  const [theme, setTheme] = useState("all"); const [q, setQ] = useState("");
  const items = all.filter((v) => (theme === "all" || v.theme === theme) && (!q || (v.word + v.ar + v.definition).toLowerCase().includes(q.toLowerCase())));
  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <SourceBar file="academic-vocabulary.pdf" label="مفردات أكاديمية — Academic Vocabulary" pages={11} open={open} />
      <div className="toolbar" style={{ marginBottom: 0 }}><label className="field"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث في المفردات…" aria-label="بحث" /></label></div>
      <div className="chips"><button className={`chip ${theme === "all" ? "on" : ""}`} onClick={() => setTheme("all")}>الكل ({arNum(all.length)})</button>{themes.map((t) => <button key={t} className={`chip ${theme === t ? "on" : ""}`} onClick={() => setTheme(t)} lang="en">{t}</button>)}</div>
      <div className="grid-cards stagger">
        {items.map((v, i) => (
          <article className="card hover" key={v.theme + v.n} style={{ ["--i" as string]: i % 12, display: "grid", gap: ".5rem" }}>
            <div className="row"><span className="num">{arNum(v.n)}</span><span className="tag" lang="en">{v.pos}</span></div>
            <Speakable as="strong" className="word-en" text={v.word} sid={`pv-${v.theme}-${v.n}`} />
            <span className="word-ar">{v.ar}</span>
            <p className="muted" lang="en" dir="ltr" style={{ textAlign: "start", fontSize: ".92rem" }}>{v.definition}</p>
            <Speakable as="p" text={v.example} sid={`pve-${v.theme}-${v.n}`} className="quote" />
            <div className="card-tools"><PlayBtn text={v.word} sid={`pv-${v.theme}-${v.n}`} /><PlayBtn text={v.example} sid={`pve-${v.theme}-${v.n}`} variant="mini" label="المثال" /></div>
          </article>
        ))}
      </div>
    </div>
  );
}

function PageTexts({ pages, file, open }: { pages: any[]; file: string; open: OpenFn }) {
  return <div style={{ display: "grid", gap: ".8rem" }}>{pages.map((p) => (
    <div key={p.page}><div className="row" style={{ marginBottom: ".4rem" }}><span className="tag">صفحة {arNum(p.page)}</span><button className="btn btn-ghost btn-sm" onClick={() => open(file, p.page)}><Icon name="pdf" /> افتح الصفحة في الملف الأصلي</button></div><div className="page-text">{p.text}</div></div>))}</div>;
}
function GrammarHandouts({ d, open }: { d: Pte; open: OpenFn }) {
  const topics: any[] = d.resources.grammarTopics; const hand: any[] = d.handouts.grammar;
  return (
    <div style={{ display: "grid", gap: ".8rem" }}>
      <SourceBar file="grammar-workbook.pdf" label="قواعد الإنجليزية الأكاديمية — Grammar Workbook" pages={18} open={open} />
      {topics.map((t, i) => (
        <details className="acc" key={i}>
          <summary><span className="num">{arNum(i + 1)}</span><span style={{ flex: 1 }}>{t.title} <small className="muted" lang="en" style={{ marginInlineStart: ".5rem" }}>{t.en}</small></span><span className="tag gold">ص {t.pages}</span></summary>
          <div className="acc-body"><p className="muted">{t.summary}</p>{hand[i] && <PageTexts pages={hand[i].pages} file="grammar-workbook.pdf" open={open} />}</div>
        </details>
      ))}
    </div>
  );
}

function Templates({ d, open }: { d: Pte; open: OpenFn }) {
  const { toast } = useStore();
  const tpls: any[] = d.resources.templates; const models: any[] = d.resources.templateModels; const hand: any[] = d.handouts.templates;
  return (
    <div style={{ display: "grid", gap: "1.4rem" }}>
      <SourceBar file="speaking-writing-templates.pdf" label="قوالب التحدث والكتابة — Speaking & Writing Templates" pages={20} open={open} />
      <section><h3 className="h3" style={{ marginBottom: ".8rem" }}>نماذج جاهزة للاستخدام</h3>
        <div style={{ display: "grid", gap: ".7rem" }}>{models.map((m) => (
          <details className="acc" key={m.en}><summary><b lang="en" style={{ flex: 1 }}>{m.en}</b><span className="tag">{arNum(m.variants.length)} قالب</span></summary>
            <div className="acc-body">{m.variants.map((v: any, i: number) => (
              <div className="template" key={i}><div className="row"><b>{v.name}</b><span style={{ marginInlineStart: "auto" }} className="row"><PlayBtn text={v.text.replace(/\[|\]/g, "")} sid={`tp-${m.en}-${i}`} /><button className="mini" aria-label="نسخ القالب" onClick={async () => { try { await navigator.clipboard.writeText(v.text); toast("تم نسخ القالب"); } catch { toast("تعذّر النسخ"); } }}><Icon name="copy" /></button></span></div>
                <Speakable as="p" text={v.text.replace(/\[|\]/g, "")} sid={`tp-${m.en}-${i}`} /></div>))}</div></details>))}</div></section>
      <section><h3 className="h3" style={{ marginBottom: ".8rem" }}>فهرس الملف وصفحاته</h3>
        <div style={{ display: "grid", gap: ".7rem" }}>{tpls.map((t, i) => (
          <details className="acc" key={i}><summary><span className="num">{arNum(i + 1)}</span><span style={{ flex: 1 }}>{t.title} <small className="muted" lang="en" style={{ marginInlineStart: ".5rem" }}>{t.en}</small></span><span className="tag gold">ص {t.pages}</span></summary>
            <div className="acc-body"><p className="muted">{t.focus}</p>{hand[i] && <PageTexts pages={hand[i].pages} file="speaking-writing-templates.pdf" open={open} />}</div></details>))}</div></section>
    </div>
  );
}

const LISTEN_TASKS = ["Read Aloud", "Repeat Sentence", "Re-tell Lecture", "Summarize Spoken Text", "Write From Dictation", "Answer Short Question", "Summarize Group Discussion"];
function Weekly({ d, open, week, setWeek }: { d: Pte; open: OpenFn; week: string; setWeek: (w: string) => void }) {
  const weeks: any[] = d.resources.predictionWeeks; const bank = d.bank;
  const [skill, setSkill] = useState("all"); const [task, setTask] = useState("all"); const [q, setQ] = useState("");
  const wk = week === "all" ? null : weeks[+week];
  const skills = [...new Set(bank.map((x) => x.skill))];
  const tasksList = [...new Set(bank.filter((x) => (skill === "all" || x.skill === skill) && (!wk || x.file === wk.file)).map((x) => x.task))];
  const items = useMemo(() => bank.filter((x) => (!wk || x.file === wk.file) && (skill === "all" || x.skill === skill) && (task === "all" || x.task === task) && (!q || x.text.toLowerCase().includes(q.toLowerCase()))), [bank, wk, skill, task, q]);
  const win = useWindowed(items, 8, week + skill + task + q);
  return (
    <div style={{ display: "grid", gap: "1.2rem" }}>
      <div className="grid-cards" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(340px,1fr))" }}>
        {weeks.map((w) => (
          <div key={w.file} className="card" style={{ display: "grid", gap: ".6rem" }}>
            <div className="row"><span className={`pdf-ico ${PDF_META[w.file].cls}`} style={{ width: 44, height: 54, fontSize: ".6rem" }}>PDF</span><div style={{ flex: 1 }}><b>{w.title}</b><small className="muted" style={{ display: "block" }}>{arNum(w.pages)} صفحة · {arNum(w.totalTasks)} نوع مهمة</small></div><button className="btn btn-primary btn-sm" onClick={() => open(w.file)}><Icon name="external" /> الأصلي</button></div>
            <details className="acc"><summary>فهرس المهام والصفحات</summary><div className="acc-body">{w.sections.map((s: any) => (<div key={s.name}><b>{s.name}</b>{s.items.map((it: any) => <div className="week-item" key={it.title}><b>{it.title}</b><button className="btn btn-ghost btn-sm pg" style={{ marginInlineStart: "auto" }} onClick={() => open(w.file, it.page)}>ص {arNum(it.page)}</button></div>)}</div>))}</div></details>
          </div>
        ))}
      </div>
      <div className="toolbar" style={{ marginBottom: 0 }}>
        <div className="seg"><button aria-pressed={week === "all"} onClick={() => setWeek("all")}>الأسبوعان</button>{weeks.map((w, i) => <button key={i} aria-pressed={week === String(i)} onClick={() => setWeek(String(i))}>{w.range}</button>)}</div>
        <div className="seg">{["all", ...skills].map((s) => <button key={s} aria-pressed={skill === s} onClick={() => { setSkill(s); setTask("all"); }}>{s === "all" ? "كل المهارات" : s}</button>)}</div>
      </div>
      <div className="toolbar" style={{ marginBottom: 0 }}>
        <label className="field"><Icon name="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`ابحث في ${arNum(items.length)} نصاً تدريبياً…`} aria-label="بحث" /></label>
        <div className="chips">{["all", ...tasksList].map((t) => <button key={t} className={`chip ${task === t ? "on" : ""}`} onClick={() => setTask(t)} lang="en">{t === "all" ? "كل المهام" : t}</button>)}</div>
      </div>
      <div style={{ display: "grid", gap: ".9rem" }}>
        {win.slice.map((x, i) => {
          const sid = `wk-${x.weekId}-${x.page}-${i}-${win.from}`;
          const speakable = LISTEN_TASKS.includes(x.task) || (x.task === "Fill in the Blanks" && x.skill === "الاستماع");
          return (
            <article className="card" key={sid} style={{ display: "grid", gap: ".7rem" }}>
              <div className="row"><span className="tag">{x.skill}</span><span className="tag gold" lang="en">{x.task}</span><span className="muted" style={{ fontSize: ".82rem", fontWeight: 600 }}>{x.week} · ص {arNum(x.page)}</span>
                <span style={{ marginInlineStart: "auto" }} className="row">{speakable && <PlayBtn text={x.text.replace(/#\d+/g, "")} sid={sid} variant="pill" label="استمع" />}<button className="btn btn-ghost btn-sm" onClick={() => open(x.file, x.page)}><Icon name="pdf" /> الصفحة الأصلية</button></span></div>
              <Speakable as="div" className="bank-text" text={x.text} sid={sid} />
            </article>
          );
        })}
        {win.slice.length > 0 ? <ListFoot w={win} noun="نصاً" onMore={win.more} /> : <Empty title="لا توجد نصوص مطابقة" />}
      </div>
    </div>
  );
}

/* ================================================================ page */
export default function Learning() {
  const [mode, setMode] = useState<"cefr" | "pte">(() => (location.hash.includes("mode=pte") ? "pte" : "cefr"));
  useEffect(() => { const on = () => location.hash.includes("mode=pte") && setMode("pte"); window.addEventListener("hashchange", on); return () => window.removeEventListener("hashchange", on); }, []);
  return (
    <div className="container page">
      <section className="hub-hero">
        <span className="eyebrow">تعلّم بخطوات واضحة</span>
        <h1 className="h1">مركز <em>التعلّم</em></h1>
        <p className="lead">اختر مستواك وتدرّب على الكلمات والقواعد والقراءة والنطق، أو ابدأ مسار PTE Academic بملفاته الستة المنظّمة على المستويات والمهارات.</p>
        <div className="route-switch" role="tablist" aria-label="اختيار مسار التعلّم">
          <button className="route" role="tab" aria-selected={mode === "cefr"} onClick={() => setMode("cefr")}><span className="mk">A–C</span><span><b>الإنجليزية العامة</b><small>مستويات CEFR من A1 إلى C2</small></span></button>
          <button className="route" role="tab" aria-selected={mode === "pte"} onClick={() => setMode("pte")}><span className="mk">PTE</span><span><b>التحضير لاختبار PTE</b><small>تدريب، مراجع، و٦ ملفات PDF</small></span></button>
        </div>
      </section>
      <div key={mode} style={{ animation: "pageIn .45s var(--ease) both" }}>{mode === "cefr" ? <CefrTrack /> : <PteTrack />}</div>
    </div>
  );
}
