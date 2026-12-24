import { useEffect, useMemo, useRef, useState } from "react";
import { allWords, categories, getWord, stats } from "../data/core";
import { Speakable } from "../components/Audio";
import { PlayBtn } from "../components/Audio";
import { Icon } from "../components/Icons";
import { go, href } from "../lib/router";
import { arNum, useStore } from "../lib/store";

function useCountUp(target: number, ms = 1300) {
  const [v, setV] = useState(0);
  const started = useRef(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = document.documentElement.classList.contains("reduce-motion");
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started.current) return;
      started.current = true;
      if (reduced) return setV(target);
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / ms);
        setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [target, ms]);
  return [v, ref] as const;
}

function Stat({ n, label, plus }: { n: number; label: string; plus?: boolean }) {
  const [v, ref] = useCountUp(n);
  return (
    <div className="card stat" ref={ref as React.RefObject<HTMLDivElement>}>
      <strong>{arNum(v.toLocaleString("en-US").replace(/,/g, "٬"))}{plus ? "+" : ""}</strong>
      <span>{label}</span>
    </div>
  );
}

const TILES = [
  { p: "words", i: "📖", t: "الكلمات", d: `أكثر من ${arNum(Math.floor(stats.words / 1000))} ألف كلمة في ${arNum(stats.categories)} مجالاً` },
  { p: "verbs", i: "🏃", t: "الأفعال", d: `${arNum(stats.verbs.toLocaleString("en-US").replace(/,/g, "٬"))} فعل مع كل تصريفاته` },
  { p: "phrases", i: "💬", t: "التعبيرات", d: `${arNum(stats.phrases)} تعبيراً يومياً في ${arNum(stats.phraseGroups)} باباً` },
  { p: "grammar", i: "🧩", t: "القواعد", d: `${arNum(stats.rules)} قاعدة مشروحة بالأمثلة` },
  { p: "learning", i: "🎓", t: "مركز التعلّم", d: "مستويات CEFR ومسار PTE Academic مع ملفات PDF" },
  { p: "speech", i: "🎤", t: "تدريب النطق", d: "المايك يسمعك ويقيّم نطقك" },
  { p: "dict", i: "🔎", t: "القاموس الشامل", d: "كلمات وأفعال بعشر لغات" },
  { p: "translate", i: "🌐", t: "الترجمة", d: "ترجمة فورية بين ١٠ لغات" },
  { p: "saved", i: "❤️", t: "مكتبتي", d: "كل ما حفظته + استماع واختبار كتابة" },
];

export default function Home() {
  const { saved, savedPhrases, savedRules, savedVerbs, openModal } = useStore();
  const [q, setQ] = useState("");
  const [allCats, setAllCats] = useState(false);
  const showcase = useMemo(() => ["Hello", "Family", "Journey", "Knowledge"].map((en) => allWords.find((w) => w.en === en)).filter(Boolean) as typeof allWords, []);
  const marquee = useMemo(() => allWords.slice(0, 40).map((w) => w.en), []);
  const savedTotal = saved.size + savedPhrases.size + savedRules.size + savedVerbs.length;
  const recent = [...saved].slice(-6).reverse().map((id) => getWord(id)).filter(Boolean);
  const cats = allCats ? categories : categories.slice(0, 12);

  return (
    <div className="page">
      <section className="container hero" aria-labelledby="hero-title">
        <div className="hero-grid">
          <div>
            <span className="eyebrow">قاموس عربي–إنجليزي ومساحة تعلّم متكاملة</span>
            <h1 id="hero-title">عبّر بالإنجليزية<br /><em className="grad" style={{ fontStyle: "normal" }}>بثقة ووضوح.</em></h1>
            <p className="lead">اعثر على المعنى في سياقه، واستمع للنطق مع تتبّع الكلمات لحظة بلحظة، وتعلّم استخدام الكلمة — كل ذلك في تجربة واحدة صُمّمت للمتعلّم العربي.</p>
            <form className="hero-search" onSubmit={(e) => { e.preventDefault(); go("words", q ? { q } : undefined); }}>
              <label className="field">
                <Icon name="search" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بالعربية أو الإنجليزية… مثل: سفر، doctor" aria-label="ابحث في القاموس" />
                <button className="btn btn-primary" type="submit">بحث</button>
              </label>
            </form>
            <div className="try-row"><span>جرّب البحث:</span>
              {["hello", "سفر", "doctor", "طعام", "environment"].map((s) => <button key={s} className="chip" onClick={() => go("words", { q: s })}>{s}</button>)}
            </div>
          </div>
          <div className="hero-art" aria-hidden="false">
            <div className="hero-orb" />
            {showcase.map((w) => (
              <div className="float-card" key={w.id} style={{ cursor: "pointer" }} onClick={() => openModal({ kind: "word", id: w.id })} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && openModal({ kind: "word", id: w.id })}>
                <span className="em">{w.emoji}</span>
                <div><Speakable as="b" text={w.en} sid={`hero-${w.id}`} /><small>{w.ar}</small></div>
                <PlayBtn text={w.en} sid={`hero-${w.id}`} />
              </div>
            )).slice(0, 3)}
          </div>
        </div>
        <div className="stat-row">
          <Stat n={stats.words} label="كلمة ومصطلح" plus />
          <Stat n={stats.categories} label="مجالاً منظّماً" />
          <Stat n={stats.phraseGroups} label="باباً للتعبيرات" />
          <Stat n={stats.rules} label="قاعدة مشروحة" />
        </div>
      </section>

      <div className="marquee" aria-hidden="true"><div className="marquee-track">{[...marquee, ...marquee].map((w, i) => <span className="chip" key={i}>{w}</span>)}</div><div className="marquee-track">{[...marquee, ...marquee].map((w, i) => <span className="chip" key={i}>{w}</span>)}</div></div>

      <section className="container section" id="categories">
        <div className="section-head">
          <div><span className="eyebrow">ابدأ رحلتك من هنا</span><h2 className="h2" style={{ marginTop: ".4rem" }}>استكشف حسب <em>المجال</em></h2><p className="muted">{arNum(stats.categories)} مجالاً منظّماً — اختر مجالاً لتظهر كلماته فوراً.</p></div>
          <button className="btn btn-ghost" onClick={() => setAllCats(!allCats)}>{allCats ? "عرض أقل" : `عرض كل المجالات (${arNum(stats.categories)})`}</button>
        </div>
        <div className="grid-cards stagger" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))" }}>
          {cats.map((c, i) => (
            <button key={c.id} className="card hover cat-card" style={{ ["--i" as string]: i % 12 }} onClick={() => go("words", { cat: c.id })}>
              <span className="ci">{c.icon}</span>
              <span><b>{c.ar}</b><small lang="en">{c.en} · {arNum(c.wordList.length)}</small></span>
            </button>
          ))}
        </div>
      </section>

      <section className="container section" aria-label="مكتبتي">
        <div className="card" style={{ display: "flex", gap: "1.4rem", alignItems: "center", flexWrap: "wrap", padding: "1.6rem" }}>
          <div style={{ flex: 1, minWidth: 240 }}>
            <span className="eyebrow">مكتبتي</span>
            <h2 className="h2" style={{ marginTop: ".4rem" }}>كلماتك <em>المحفوظة</em> في مكان واحد</h2>
            {recent.length > 0 && <div className="related" style={{ marginTop: "1rem" }}>{recent.map((w) => w && <button key={w.id} onClick={() => openModal({ kind: "word", id: w.id })} lang="en">{w.en}</button>)}</div>}
          </div>
          <div style={{ textAlign: "center" }}><b style={{ fontFamily: "var(--font-display)", fontSize: "3rem", display: "block", lineHeight: 1 }}>{arNum(savedTotal)}</b><small className="muted">عنصر محفوظ</small></div>
          <a className="btn btn-primary" href={href("saved")}>افتح مكتبتي <Icon name="arrow" className="flip" /></a>
        </div>
      </section>

      <section className="container section" aria-label="أقسام الموقع">
        <div className="section-head"><div><span className="eyebrow">كل ما تحتاجه</span><h2 className="h2" style={{ marginTop: ".4rem" }}>أقسام <em>لُغتي</em></h2></div></div>
        <div className="grid-cards stagger" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(270px,1fr))" }}>
          {TILES.map((t, i) => (
            <a key={t.p} href={href(t.p)} className="card hover tile" style={{ ["--i" as string]: i }}>
              <span className="ico">{t.i}</span>
              <h3>{t.t}</h3><p>{t.d}</p>
              <span className="go">افتح القسم <Icon name="arrow" /></span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
