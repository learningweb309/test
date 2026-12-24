import { useEffect, useMemo, useState } from "react";
import { allPhrases, allRules, allVerbs, allWords, categories, extraMeanings, grammarSections, makeMatcher, phraseGroups, stats, verbsData } from "../data/core";
import { formulaArabic } from "../data/formula";
import { PlayBtn, Speakable } from "../components/Audio";
import { Dropdown, Empty, ListFoot, PageHead, ProgressBar, SaveHeart, Sense, progSet, useWindowed } from "../components/common";
import { Icon } from "../components/Icons";
import type { Route } from "../lib/router";
import { arNum, useStore } from "../lib/store";

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="field">
      <Icon name="search" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} autoComplete="off" />
      {value && <button className="icon-btn clear" style={{ width: 34, height: 34 }} onClick={() => onChange("")} aria-label="مسح"><Icon name="close" style={{ width: 16, height: 16 }} /></button>}
    </label>
  );
}

/* ------------------------------------------------------------------ words */
export function Words({ route }: { route: Route }) {
  const { saved, toggleWord, openModal } = useStore();
  const [q, setQ] = useState(route.params.get("q") || "");
  const [cat, setCat] = useState(route.params.get("cat") || "all");
  const [filter, setFilter] = useState<"all" | "saved">("all");
  useEffect(() => { setQ(route.params.get("q") || ""); setCat(route.params.get("cat") || "all"); }, [route.params]);

  const catItems = useMemo(() => [{ id: "all", icon: "📚", title: "كل المجالات", sub: "عرض القاموس بالكامل", count: arNum(allWords.length) }, ...categories.map((c) => ({ id: c.id, icon: c.icon, title: c.ar, sub: c.en, count: arNum(c.wordList.length) }))], []);
  const items = useMemo(() => {
    const m = makeMatcher(q);
    const pool = cat === "all" ? allWords : categories.find((c) => c.id === cat)?.wordList || [];
    return pool.filter((w) => (filter === "all" || saved.has(w.id)) && (!q || m(w.en, w.ar, ...extraMeanings(w.en, "word"))));
  }, [q, cat, filter, saved]);
  const win = useWindowed(items, 24, q + cat + filter);
  const unfiltered = !q && cat === "all" && filter === "all";
  useEffect(() => { if (unfiltered && win.to) progSet("words", win.to, win.total); }, [win.to, win.total, unfiltered]);
  const curCat = categories.find((c) => c.id === cat);

  return (
    <div className="container page">
      <PageHead kicker="قاموس الكلمات" title="تصفّح" em="الكلمات" lead={`${arNum(allWords.length)} كلمة في ${arNum(stats.categories)} مجالاً. اضغط على أي بطاقة لترى المعنى والجملة والنطق.`} />
      <div className="toolbar">
        <SearchBox value={q} onChange={setQ} placeholder="ابحث بالعربية أو الإنجليزية…" />
        <div style={{ minWidth: 280, flex: "0 1 340px" }}><Dropdown items={catItems} value={cat} onChange={setCat} label="اختر المجال" placeholder="ابحث عن مجال…" footer={`${arNum(stats.categories)} مجالاً`} /></div>
        <div className="seg"><button aria-pressed={filter === "all"} onClick={() => setFilter("all")}>الكل</button><button aria-pressed={filter === "saved"} onClick={() => setFilter("saved")}>❤ المحفوظة <small>{arNum(saved.size)}</small></button></div>
      </div>
      {(curCat || q) && (
        <div className="chips" style={{ marginBottom: "1rem" }}>
          <span className="tag">النتائج: {arNum(items.length)}</span>
          {curCat && <button className="chip on" onClick={() => setCat("all")}>{curCat.icon} {curCat.ar} <Icon name="close" style={{ width: 14, height: 14 }} /></button>}
          {q && <button className="chip on" onClick={() => setQ("")}>«{q}» <Icon name="close" style={{ width: 14, height: 14 }} /></button>}
        </div>
      )}
      {unfiltered && <ProgressBar kind="words" total={win.total} label="كلمة" current={win.to} onJump={win.jump} />}
      <div className="grid-cards stagger">
        {win.slice.map((w, k) => (
          <article key={w.id} className="card hover word-card" style={{ ["--i" as string]: k % 12 }} role="button" tabIndex={0} aria-label={`تفاصيل كلمة ${w.en}`}
            onClick={() => openModal({ kind: "word", id: w.id })} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), openModal({ kind: "word", id: w.id }))}>
            <div className="word-top"><span className="num">{arNum(win.from + k)}</span><span className="word-emoji">{w.emoji}</span><SaveHeart on={saved.has(w.id)} onClick={() => toggleWord(w.id)} label={saved.has(w.id) ? "إزالة من المحفوظات" : "حفظ الكلمة"} /></div>
            <Speakable as="strong" className="word-en" text={w.en} sid={`c-${w.id}`} />
            <span className="word-ar">{w.ar}</span>
            <Sense word={w.en} kind="word" />
            <span className="tag" style={{ width: "fit-content" }}>{w.category.icon} {w.category.ar}</span>
            <div className="card-tools">
              <PlayBtn text={w.en} sid={`c-${w.id}`} accent="US" flag="🇺🇸" label="" title="نطق أمريكي" />
              <PlayBtn text={w.en} sid={`c-${w.id}`} accent="UK" flag="🇬🇧" label="" title="نطق بريطاني" />
              <PlayBtn text={w.en} sid={`c-${w.id}`} speed="slow" icon="turtle" title="مبطّئ" />
              <PlayBtn text={w.en} sid={`c-${w.id}`} speed="fast" icon="rabbit" title="مسرّع" />
              <button className="mini" aria-label="تدريب النطق" title="تدريب النطق" onClick={(e) => { e.stopPropagation(); openModal({ kind: "mic", text: w.en, ar: w.ar, label: "تدريب النطق — كلمة" }); }}><Icon name="mic" /></button>
            </div>
          </article>
        ))}
        {!win.slice.length && <Empty title={filter === "saved" ? "لا توجد كلمات محفوظة بعد" : "لم نعثر على كلمات مطابقة"} text={filter === "saved" ? "اضغط على القلب بجانب أي كلمة لإضافتها هنا." : "جرّب كلمة أخرى أو استكشف المجالات."} action={<button className="btn btn-primary" onClick={() => { setQ(""); setCat("all"); setFilter("all"); }}>استكشف جميع الكلمات</button>} />}
        {win.slice.length > 0 && <ListFoot w={win} noun="كلمة" onMore={win.more} />}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- phrases */
export function Phrases({ route }: { route: Route }) {
  const { savedPhrases, togglePhrase, openModal } = useStore();
  const [q, setQ] = useState(route.params.get("q") || "");
  const [g, setG] = useState("all");
  useEffect(() => { setQ(route.params.get("q") || ""); }, [route.params]);
  const items = useMemo(() => { const m = makeMatcher(q); return allPhrases.filter((p) => (g === "all" || p.category.id === g) && m(p.en, p.ar)); }, [q, g]);
  const groupItems = useMemo(() => [{ id: "all", icon: "📚", title: "كل الأبواب", sub: "عرض كل التعبيرات", count: arNum(allPhrases.length) }, ...phraseGroups.map((x) => ({ id: x.id, icon: x.icon, title: x.ar, sub: x.en, count: arNum(x.phrases.split("\n").filter(Boolean).length) }))], []);
  const win = useWindowed(items, 24, q + g);
  const unfiltered = !q && g === "all";
  useEffect(() => { if (unfiltered && win.to) progSet("phrases", win.to, win.total); }, [win.to, win.total, unfiltered]);
  return (
    <div className="container page">
      <PageHead kicker="الحياة اليومية" title="تعبيرات" em="يومية" lead={`${arNum(allPhrases.length)} تعبيراً في ${arNum(phraseGroups.length)} باباً — اسمعها، تتبّع كلماتها، ثم درّب نطقها.`} />
      <div className="toolbar">
        <SearchBox value={q} onChange={setQ} placeholder="ابحث في التعبيرات…" />
        <div style={{ minWidth: 280, flex: "0 1 340px" }}><Dropdown items={groupItems} value={g} onChange={setG} label="اختر الباب" placeholder="ابحث عن باب…" /></div>
      </div>
      <div className="chips" style={{ marginBottom: "1rem" }}>
        {["greet", "work", "travel", "food", "emergency"].map((id) => { const x = phraseGroups.find((p) => p.id === id); return x ? <button key={id} className={`chip ${g === id ? "on" : ""}`} onClick={() => setG(g === id ? "all" : id)}>{x.icon} {x.ar}</button> : null; })}
      </div>
      {unfiltered && <ProgressBar kind="phrases" total={win.total} label="تعبير" current={win.to} onJump={win.jump} />}
      <div className="grid-2 stagger">
        {win.slice.map((p, k) => (
          <article key={p.id} className="card hover" style={{ ["--i" as string]: k % 10, cursor: "pointer", display: "grid", gap: ".7rem" }} role="button" tabIndex={0}
            onClick={() => openModal({ kind: "phrase", id: p.id })} onKeyDown={(e) => e.key === "Enter" && openModal({ kind: "phrase", id: p.id })}>
            <div className="word-top"><span className="num">{arNum(win.from + k)}</span><span className="tag">{p.category.icon} {p.category.ar}</span><SaveHeart on={savedPhrases.has(p.id)} onClick={() => togglePhrase(p.id)} label="حفظ التعبير" /></div>
            <Speakable as="p" text={p.en} sid={`pc-${p.id}`} className="phrase-en" />
            <p className="word-ar" style={{ fontSize: "1.05rem" }}>{p.ar}</p>
            <div className="card-tools" style={{ paddingTop: 0 }}>
              <PlayBtn text={p.en} sid={`pc-${p.id}`} accent="US" flag="🇺🇸" title="نطق أمريكي" />
              <PlayBtn text={p.en} sid={`pc-${p.id}`} accent="UK" flag="🇬🇧" title="نطق بريطاني" />
              <PlayBtn text={p.en} sid={`pc-${p.id}`} speed="slow" icon="turtle" title="مبطّئ" />
              <PlayBtn text={p.en} sid={`pc-${p.id}`} speed="fast" icon="rabbit" title="مسرّع" />
              <button className="mini" aria-label="تدريب النطق" onClick={(e) => { e.stopPropagation(); openModal({ kind: "mic", text: p.en, ar: p.ar, label: "تدريب النطق — تعبير" }); }}><Icon name="mic" /></button>
              <span className="tag" style={{ marginInlineStart: "auto", background: "transparent" }}>التفاصيل <Icon name="arrow" className="flip" style={{ width: 14, height: 14 }} /></span>
            </div>
          </article>
        ))}
        {!win.slice.length && <Empty title="لا توجد تعبيرات مطابقة" text="جرّب باباً آخر أو كلمة مختلفة." action={<button className="btn btn-primary" onClick={() => { setQ(""); setG("all"); }}>اعرض كل التعبيرات</button>} />}
        {win.slice.length > 0 && <ListFoot w={win} noun="تعبير" onMore={win.more} />}
      </div>
    </div>
  );
}
/* ---------------------------------------------------------------- grammar */
export function Grammar() {
  const { savedRules, toggleRule, openModal } = useStore();
  const [sec, setSec] = useState("all");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const sections = sec === "all" ? grammarSections : grammarSections.filter((s) => s.id === sec);
  return (
    <div className="container page">
      <PageHead kicker="قواعد الإنجليزية" title="قواعد" em="مشروحة بالأمثلة" lead={`${arNum(allRules.length)} قاعدة موزّعة على ${arNum(grammarSections.length)} أبواب — الصيغة، والاستخدام، والأمثلة المترجمة، والتنبيهات.`} />
      <div className="chips" style={{ marginBottom: "1.6rem" }}>
        <button className={`chip ${sec === "all" ? "on" : ""}`} onClick={() => setSec("all")}>الكل</button>
        {grammarSections.map((s) => <button key={s.id} className={`chip ${sec === s.id ? "on" : ""}`} onClick={() => setSec(s.id)}>{s.icon} {s.ar}</button>)}
      </div>
      {sections.map((s) => {
        const isOpen = open.has(s.id) || sec === s.id;
        const shown = isOpen ? s.items : s.items.slice(0, 4);
        return (
          <section className="rule-block" key={s.id}>
            <div className="rule-block-head">
              <span className="ci">{s.icon}</span>
              <div style={{ flex: 1 }}><h2 className="h3">{s.ar}</h2><small className="muted" lang="en">{s.en} · {arNum(s.items.length)} قاعدة</small></div>
              <span className="tag gold" style={{ fontFamily: "var(--font-en)" }}>{[...new Set(s.items.map((i: any) => i.level))].join(" · ")}</span>
            </div>
            <p className="muted" style={{ marginBottom: "1rem", maxWidth: "75ch" }}>{s.intro}</p>
            <div className="grid-2 stagger">
              {shown.map((it: any, i: number) => {
                const id = `${s.id}-${i}`;
                return (
                  <article key={id} className="card hover rule-card" style={{ ["--i" as string]: i % 8 }} role="button" tabIndex={0} onClick={() => openModal({ kind: "rule", id })} onKeyDown={(e) => e.key === "Enter" && openModal({ kind: "rule", id })}>
                    <div className="word-top"><span className="num">{arNum(i + 1)}</span><span className="rule-lvl">{it.level}</span><SaveHeart on={savedRules.has(id)} onClick={() => toggleRule(id)} label="حفظ القاعدة" /></div>
                    <strong lang="en" dir="ltr" style={{ fontFamily: "var(--font-en)", fontSize: "1.15rem", textAlign: "start" }}>{it.en}</strong>
                    <span className="word-ar" style={{ fontSize: "1rem" }}>{it.ar}</span>
                    <Speakable as="code" className="fcode" text={it.formula} sid={`g-${id}`} />
                    <small className="muted">{formulaArabic(it.formula)}</small>
                    <div className="card-tools" style={{ paddingTop: ".2rem" }}>
                      <PlayBtn text={it.formula} sid={`g-${id}`} title="اسمع الصيغة" />
                      <button className="mini" aria-label="تدريب النطق" onClick={(e) => { e.stopPropagation(); openModal({ kind: "mic", text: it.examples?.[0]?.[0] || it.formula, ar: it.ar, label: "تدريب النطق — قاعدة" }); }}><Icon name="mic" /></button>
                    </div>
                  </article>
                );
              })}
            </div>
            {s.notes?.length > 0 && (
              <details className="acc" style={{ marginTop: "1rem" }}><summary><Icon name="info" style={{ width: 20, height: 20 }} /> ملاحظات سريعة ({arNum(s.notes.length)})</summary><div className="acc-body"><ul style={{ margin: 0, paddingInlineStart: "1.2rem", display: "grid", gap: ".4rem" }}>{s.notes.map((n: string, i: number) => <li key={i}>{n}</li>)}</ul></div></details>
            )}
            {s.items.length > 4 && sec !== s.id && (
              <div style={{ textAlign: "center", marginTop: "1rem" }}>
                <button className="btn btn-ghost" onClick={() => setOpen((p) => { const n = new Set(p); n.has(s.id) ? n.delete(s.id) : n.add(s.id); return n; })}>
                  {isOpen ? "عرض أقل" : `عرض كل ${s.ar} (${arNum(s.items.length)})`} <Icon name="chev" style={{ transform: isOpen ? "rotate(180deg)" : "none" }} />
                </button>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ verbs */
export function Verbs({ route }: { route: Route }) {
  const { isVerbSaved, toggleVerb, openModal } = useStore();
  const [q, setQ] = useState(route.params.get("q") || "");
  const [cat, setCat] = useState("motion");
  useEffect(() => { if (route.params.get("q")) setQ(route.params.get("q") || ""); }, [route.params]);
  const items = useMemo(() => { const m = makeMatcher(q); return allVerbs.filter((v) => (cat === "all" || v.cat === cat) && (!q || m(v.v, v.ar, ...extraMeanings(v.v, "verb")))); }, [q, cat]);
  const catItems = useMemo(() => [{ id: "all", icon: "📚", title: "كل الأفعال", sub: "عرض القاموس بالكامل", count: arNum(allVerbs.length) }, ...Object.entries(verbsData).map(([id, b]) => ({ id, icon: b.icon, title: b.ar, sub: "أفعال هذا المجال", count: arNum(b.items.length) }))], []);
  const win = useWindowed(items, 20, q + cat);
  const unfiltered = !q && cat === "all";
  useEffect(() => { if (unfiltered && win.to) progSet("verbs", win.to, win.total); }, [win.to, win.total, unfiltered]);
  return (
    <div className="container page">
      <PageHead kicker="الأفعال" title="قاموس" em="الأفعال" lead={`${arNum(allVerbs.length.toLocaleString("en-US").replace(/,/g, "٬"))} فعل في ${arNum(Object.keys(verbsData).length)} باباً — مع الماضي والتصريف الثالث وصيغة الغائب.`} />
      <div className="toolbar">
        <SearchBox value={q} onChange={setQ} placeholder="ابحث عن فعل بالعربية أو الإنجليزية…" />
        <div style={{ minWidth: 280, flex: "0 1 340px" }}><Dropdown items={catItems} value={cat} onChange={setCat} label="اختر مجال الأفعال" placeholder="ابحث عن مجال…" footer={`${arNum(Object.keys(verbsData).length)} مجالاً · ${arNum(allVerbs.length)} فعل`} /></div>
      </div>
      {unfiltered && <ProgressBar kind="verbs" total={win.total} label="فعل" current={win.to} onJump={win.jump} />}
      <div style={{ display: "grid", gap: ".8rem" }} className="stagger">
        {win.slice.map((v, k) => (
          <article key={v.cat + v.v + k} className="card hover verb-row" style={{ ["--i" as string]: k % 10 }} role="button" tabIndex={0} onClick={() => openModal({ kind: "verb", v: v.v })} onKeyDown={(e) => e.key === "Enter" && openModal({ kind: "verb", v: v.v })}>
            <span className="num">{arNum(win.from + k)}</span>
            <div>
              <div className="row"><Speakable as="strong" text={v.v} sid={`v-${v.cat}-${v.v}-${k}`} className="word-en" /><span className="word-ar">{v.ar}</span></div>
              <div className="verb-forms"><span>الماضي <i>{v.ps}</i></span><span>التصريف الثالث <i>{v.pp}</i></span><span>he/she <i>{v.s}</i></span></div>
              <Sense word={v.v} kind="verb" />
            </div>
            <div className="card-tools" style={{ paddingTop: 0, marginTop: 0, flexWrap: "nowrap" }}>
              <PlayBtn text={v.v} sid={`v-${v.cat}-${v.v}-${k}`} title="نطق عادي" />
              <PlayBtn text={v.v} sid={`v-${v.cat}-${v.v}-${k}`} speed="slow" icon="turtle" title="مبطّئ" />
              <PlayBtn text={`${v.v}, ${v.ps}, ${v.pp}`} sid={`vf-${v.cat}-${v.v}-${k}`} icon="book" title="اسمع التصريفات" />
              <SaveHeart on={isVerbSaved(v.v)} onClick={() => toggleVerb(v.v, v.ar)} label="احفظ الفعل" />
            </div>
          </article>
        ))}
        {!win.slice.length && <Empty title="لا يوجد فعل بهذا الاسم" text="جرّب كلمة أخرى بالإنجليزية أو بالعربية." />}
        {win.slice.length > 0 && <ListFoot w={win} noun="فعل" onMore={win.more} />}
      </div>
    </div>
  );
}
