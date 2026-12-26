/* UI additions rendered with the original app's React instance and components. */
import { CURSORS, dataURL, getCursor, setCursor, subscribeCursor } from "../lg/cursors";
import { CEFR_EXTRA } from "../lg/cefr";
import { parsePage, parseBank, sentences } from "../lg/format";
import { speakWordAt } from "../lg/engine";

export default function install({ i, S, He, ne, nd, od, J, we }) {
  const h = (type, props, key) =>
    Array.isArray(props?.children) ? i.jsxs(type, props, key) : i.jsx(type, props || {}, key);
  const clean = (t) => String(t).replace(/[[\]]/g, "");
  const latin = (t) => /[A-Za-z]{2}/.test(t);

  /* ───── cursors ───── */
  function CursorGrid() {
    const { settings, setSetting } = we();
    const active = S.useSyncExternalStore(subscribeCursor, getCursor);
    return h("div", {
      className: "lg-cursor-box",
      children: [
        h("div", { className: "lg-cursor-note", children: settings.cursor ? "اختر شكل المؤشر — يتغيّر فوراً. مرّر فوق أي بطاقة للمعاينة." : "المؤشر المخصّص متوقف — اختيار أي شكل يشغّله." }),
        h("div", {
          className: "lg-cursor-grid",
          children: CURSORS.map((c) =>
            h("button", {
              type: "button",
              className: "lg-cursor-item",
              "aria-pressed": active === c.id,
              style: { cursor: `url("${dataURL(c)}") ${c.x} ${c.y}, pointer` },
              onClick: () => {
                setCursor(c.id);
                if (!settings.cursor) setSetting("cursor", true);
              },
              children: [h("img", { src: dataURL(c), alt: "", width: 32, height: 32 }), h("span", { children: c.name })],
            }, c.id),
          ),
        }),
      ],
    });
  }

  function CursorButton() {
    const { settings, setSetting } = we();
    const [open, setOpen] = S.useState(false);
    const ref = S.useRef(null);
    S.useEffect(() => {
      if (!open) return;
      const close = (e) => { if (e.type === "keydown" ? e.key === "Escape" : !ref.current?.contains(e.target)) setOpen(false); };
      document.addEventListener("pointerdown", close);
      document.addEventListener("keydown", close);
      return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
    }, [open]);
    return h("div", {
      ref,
      className: "lg-cursor-wrap",
      children: [
        h("button", { type: "button", className: "icon-btn", "aria-label": "أشكال المؤشر", title: "أشكال المؤشر", "aria-expanded": open, onClick: () => setOpen(!open), children: h("img", { src: dataURL(CURSORS[1]), alt: "", width: 20, height: 20 }) }),
        open && h("div", {
          className: "lg-cursor-pop card",
          children: [
            h("button", { type: "button", className: "chip " + (settings.cursor ? "on" : ""), "aria-pressed": settings.cursor, onClick: () => setSetting("cursor", !settings.cursor), children: settings.cursor ? "المؤشر المخصّص: يعمل" : "المؤشر المخصّص: متوقف" }),
            h(CursorGrid, {}),
          ],
        }),
      ],
    });
  }

  /* ───── shared ───── */
  function Drop({ label, value, onChange, items }) {
    return h("div", { className: "lg-drop", children: h(nd, { items, value, onChange, label, placeholder: "ابحث…" }) });
  }
  const item = (id, icon, title, sub, count) => ({ id, icon, title, sub, count });
  function jumpTo(id, open) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (!el) return;
      if (open) el.open = true;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.classList.remove("lg-flash");
      void el.offsetWidth;
      el.classList.add("lg-flash");
    }));
  }

  function Mic({ text, ar, label = "تدريب النطق" }) {
    const { openModal } = we();
    return h("button", {
      type: "button", className: "mini", "aria-label": label, title: "المايك — تدريب النطق",
      onClick: (e) => { e.stopPropagation(); openModal({ kind: "mic", text: clean(text), ar, label }); },
      children: h(J, { name: "mic" }),
    });
  }

  /** A sentence with highlight target, listen and microphone buttons. */
  function Say({ text, sid, as = "span", className = "", mic = true }) {
    const spoken = clean(text).replace(/^[•✓✗]\s*/, "");
    return h("div", {
      className: "lg-say " + className, dir: "ltr",
      children: [
        h(He, { as, text, sid }),
        latin(spoken) && h("span", {
          className: "lg-say-tools",
          children: [h(ne, { text: spoken, sid, title: "استمع" }), mic && h(Mic, { text: spoken })],
        }),
      ],
    });
  }

  /* ───── grammar ───── */
  function GrammarNav({ sections, value, onSelect }) {
    const [topic, setTopic] = S.useState("none");
    const cats = S.useMemo(() => [item("all", "📚", "كل الأبواب", "عرض جميع القواعد"), ...sections.map((s) => item(s.id, s.icon, s.ar, s.en, String(s.items.length)))], [sections]);
    const topics = S.useMemo(() => [item("none", "🎯", "انتقل إلى درس محدد", "كل موضوعات القواعد"), ...sections.flatMap((s) => s.items.map((r, n) => item(`${s.id}-${n}`, s.icon, r.en, r.ar, r.level)))], [sections]);
    return h("div", {
      className: "lg-drops",
      children: [
        h(Drop, { label: "باب القواعد", items: cats, value, onChange: (id) => { onSelect(id); setTopic("none"); } }),
        h(Drop, {
          label: "الموضوع", items: topics, value: topic,
          onChange: (id) => {
            setTopic(id);
            if (id === "none") return;
            onSelect(id.slice(0, id.lastIndexOf("-")));
            jumpTo("rule-" + id);
          },
        }),
      ],
    });
  }

  function SinceFor() {
    const block = (word, ar, en, tr, sid) =>
      h("div", {
        className: "lg-sf",
        children: [
          h("p", { children: [h("b", { dir: "ltr", lang: "en", children: word }), " ", ar] }),
          h("div", { className: "lg-say", dir: "ltr", children: [h(He, { as: "span", text: en, sid }), h(ne, { text: en, sid })] }),
          h("small", { className: "muted", children: tr }),
        ],
      });
    return h("div", {
      children: [
        h("strong", { children: "الفرق بين Since و For:" }),
        block("Since", "تدلّ على نقطة بداية الفعل أو الفترة الزمنية.", "I have lived here since 2019.", "أعيش هنا منذ عام 2019.", "sf-since"),
        block("For", "تدلّ على مدة الفعل أو طول الفترة الزمنية.", "She has studied English for five years.", "تدرس الإنجليزية منذ خمس سنوات.", "sf-for"),
      ],
    });
  }

  /* ───── CEFR extra material ───── */
  function CefrExtra({ level }) {
    const data = CEFR_EXTRA[level];
    const [tab, setTab] = S.useState("words");
    if (!data) return null;
    const sid = (k, n) => `cx-${level}-${k}-${n}`;
    const tabs = [["words", "مفردات", data.words.length], ["verbs", "أفعال", data.verbs.length], ["grammar", "قواعد", data.grammar.length]];
    return h("section", {
      className: "lg-cefr",
      children: [
        h("h3", { className: "h3", children: `أمثلة موسّعة — المستوى ${level}` }),
        h("div", { className: "seg", children: tabs.map(([id, name, n]) => h("button", { type: "button", "aria-pressed": tab === id, onClick: () => setTab(id), children: `${name} (${n})` }, id)) }),
        tab === "words" && h("div", {
          className: "grid-cards",
          children: data.words.map(([w, ar, ex], n) => h("article", {
            className: "card lg-mini-card",
            children: [
              h("div", { className: "lg-say", dir: "ltr", children: [h(He, { as: "strong", className: "word-en", text: w, sid: sid("w", n) }), h(ne, { text: w, sid: sid("w", n) })] }),
              h("span", { className: "word-ar", children: ar }),
              h(Say, { text: ex, sid: sid("we", n), mic: false }),
            ],
          }, w)),
        }, level + "w"),
        tab === "verbs" && h("div", {
          className: "grid-cards",
          children: data.verbs.map(([v, ps, pp, ar, ex], n) => h("article", {
            className: "card lg-mini-card",
            children: [
              h("div", {
                className: "lg-forms", dir: "ltr",
                children: [
                  ...[v, ps, pp].map((f, k) => h(He, { as: k ? "span" : "strong", text: f, sid: sid("v" + k, n) }, k)),
                  h(ne, { text: `${v}, ${ps.replace("/", ",")}, ${pp}`, sid: sid("va", n), icon: "book", title: "اسمع التصريفات" }),
                ],
              }),
              h("span", { className: "word-ar", children: ar }),
              h(Say, { text: ex, sid: sid("ve", n), mic: false }),
            ],
          }, v)),
        }, level + "v"),
        tab === "grammar" && h("div", {
          className: "grid-2",
          children: data.grammar.map((g, n) => h("article", {
            className: "card lg-mini-card",
            children: [
              h("strong", { lang: "en", dir: "ltr", children: g.t }),
              h("p", { children: g.x }),
              ...g.ex.map((e, k) => h(Say, { text: e, sid: sid("g" + n, k), mic: false }, k)),
            ],
          }, g.t)),
        }, level + "g"),
      ],
    });
  }

  /* ───── BTE (PTE) centre ───── */
  function BteShell({ children }) {
    const { settings, setSetting } = we();
    return h("div", {
      "data-bte": true,
      onClick: (e) => {
        if (e.target.closest("button, a, summary, input, textarea, select, label, [role=button], .dd")) return;
        if (!window.getSelection()?.isCollapsed) return;
        speakWordAt(e.clientX, e.clientY, settings.accent, settings.speed);
      },
      children: [
        h("div", {
          className: "lg-bte-bar",
          children: [
            h("div", { className: "seg", role: "group", "aria-label": "لهجة النطق", children: [["US", "🇺🇸 أمريكي"], ["UK", "🇬🇧 بريطاني"]].map(([id, name]) => h("button", { type: "button", "aria-pressed": settings.accent === id, onClick: () => setSetting("accent", id), children: name }, id)) }),
            h(od, {}),
          ],
        }),
        h("p", { className: "muted lg-hint", children: "اضغط على أي كلمة إنجليزية لسماعها، أو استخدم زر السماعة للجملة كاملة." }),
        children,
      ],
    });
  }

  function VocabFilters({ list, theme, setTheme, pos, setPos }) {
    const count = (f) => String(list.filter(f).length);
    const themes = [item("all", "🗂️", "كل الموضوعات", "التصنيف حسب الموضوع", count(() => true)), ...[...new Set(list.map((x) => x.theme))].map((t) => item(t, "📘", t, "موضوع", count((x) => x.theme === t)))];
    const names = { noun: "الأسماء · Nouns", verb: "الأفعال · Verbs", adjective: "الصفات · Adjectives", adverb: "الظروف · Adverbs" };
    const kinds = [item("all", "🔤", "كل أنواع الكلمات", "التصنيف حسب النوع", count(() => true)), ...[...new Set(list.map((x) => x.pos))].map((p) => item(p, "🏷️", names[p] || p, "نوع الكلمة", count((x) => x.pos === p)))];
    return h("div", { className: "lg-drops", children: [h(Drop, { label: "الموضوع", items: themes, value: theme, onChange: setTheme }), h(Drop, { label: "نوع الكلمة", items: kinds, value: pos, onChange: setPos })] });
  }

  const headWord = (x) => x.en.split(" ")[0].toLowerCase();
  function CollocFilters({ list, letter, setLetter, head, setHead }) {
    const { letters, heads } = S.useMemo(() => {
      const L = {}, H = {};
      list.forEach((x) => { L[x.letter] = (L[x.letter] || 0) + 1; H[headWord(x)] = (H[headWord(x)] || 0) + 1; });
      return {
        letters: [item("all", "🔠", "كل الحروف", "التصنيف حسب الحرف"), ...Object.keys(L).sort().map((k) => item(k, "🔤", k, "حرف", String(L[k])))],
        heads: [item("all", "🔗", "كل الكلمات الأساسية", "التصنيف حسب الكلمة الأولى"), ...Object.keys(H).filter((k) => H[k] > 1).sort().map((k) => item(k, "•", k, "مجموعة تلازمات", String(H[k])))],
      };
    }, [list]);
    return h("div", {
      className: "lg-drops",
      children: [
        h(Drop, { label: "الحرف", items: letters, value: letter, onChange: (v) => { setLetter(v); setHead("all"); } }),
        h(Drop, { label: "الكلمة الأساسية", items: heads, value: head, onChange: (v) => { setHead(v); setLetter("all"); } }),
      ],
    });
  }

  function TopicJump({ label, entries }) {
    const [value, setValue] = S.useState("none");
    const items = [item("none", "🧭", label, "انتقال مباشر"), ...entries.map((e) => item(e.id, "📄", e.title, e.sub))];
    return h("div", { className: "lg-drops", children: h(Drop, { label, items, value, onChange: (id) => { setValue(id); if (id !== "none") jumpTo(id, true); } }) });
  }

  function PageBody({ page, sid }) {
    const [raw, setRaw] = S.useState(false);
    const sections = S.useMemo(() => parsePage(page.text), [page.text]);
    let n = 0;
    const next = () => `${sid}-${n++}`;
    const block = (b, k) => {
      switch (b.t) {
        case "label": return h("div", { className: "lg-label", dir: "ltr", children: b.text }, k);
        case "marker": return h("span", { className: "lg-marker m" + (b.text === "+" ? "p" : b.text === "?" ? "q" : "n"), children: b.text }, k);
        case "step": return h("span", { className: "num lg-step", children: b.text }, k);
        case "ar": return h("div", { className: "lg-ar", dir: "rtl", children: b.lines.map((l, x) => h("div", { dir: "auto", children: l }, x)) }, k);
        case "formula": return h(Say, { text: b.text, sid: next(), as: "code", className: "lg-formula" }, k);
        case "table": return h("div", {
          className: "lg-table", dir: "ltr",
          children: h("table", {
            children: [
              h("thead", { children: h("tr", { children: b.head.map((t, x) => h("th", { children: t }, x)) }) }),
              h("tbody", { children: b.rows.map((r, x) => h("tr", { children: [
                h("td", { className: "bad", children: h(Say, { text: r.wrong, sid: next() }) }),
                h("td", { className: "good", children: h(Say, { text: r.right, sid: next() }) }),
                h("td", { dir: "rtl", children: r.ar.map((l, y) => h("div", { dir: "auto", children: l }, y)) }),
              ] }, x)) }),
            ],
          }),
        }, k);
        default: return h("div", { className: "lg-para", children: sentences(b.text).map((s, x) => h(Say, { text: s, sid: next() }, x)) }, k);
      }
    };
    return h("div", {
      className: "lg-page",
      children: [
        h("button", { type: "button", className: "chip lg-raw", "aria-pressed": raw, onClick: () => setRaw(!raw), children: raw ? "العرض المنظّم" : "النص الأصلي كما في الملف" }),
        raw
          ? h(He, { as: "div", className: "page-text", text: page.text, sid: sid + "-raw" })
          : sections.map((s, x) => h("section", {
              className: "lg-sec",
              children: [s.title && h("div", { className: "lg-sec-head", children: h(Say, { text: s.title, sid: next(), as: "h4" }) }), ...s.blocks.map(block)],
            }, x)),
      ],
    });
  }

  /** PDF pages: built only once their accordion is actually opened (faster tab switching). */
  function Pages({ pages, file, open }) {
    const ref = S.useRef(null);
    const [show, setShow] = S.useState(false);
    S.useEffect(() => {
      const d = ref.current?.closest("details");
      if (!d) return setShow(true);
      const on = () => d.open && setShow(true);
      on();
      d.addEventListener("toggle", on);
      return () => d.removeEventListener("toggle", on);
    }, []);
    return h("div", {
      ref, style: { display: "grid", gap: ".8rem" },
      children: show && pages.map((p) => h("div", {
        children: [
          h("div", { className: "row", style: { marginBottom: ".4rem" }, children: [
            h("span", { className: "tag", children: `صفحة ${p.page}` }),
            h("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: () => open(file, p.page), children: [h(J, { name: "pdf" }), " افتح الصفحة في الملف الأصلي"] }),
          ] }),
          h(PageBody, { page: p, sid: `hb-${file}-${p.page}` }),
        ],
      }, p.page)),
    });
  }

  function BankText({ text, sid }) {
    const items = S.useMemo(() => parseBank(text), [text]);
    let n = 0;
    return h("div", {
      className: "lg-bank", dir: "ltr", "data-sid": sid,
      children: items.map((it, x) => h("section", {
        children: [
          it.title && h("h4", { className: "lg-bank-title", children: h(Say, { text: it.title, sid: `${sid}-t${x}`, mic: false }) }),
          ...it.paragraphs.map((p, y) => h("p", {
            children: sentences(p).map((s) => {
              const id = `${sid}-s${n++}`;
              return h("span", { className: "lg-sent", children: [h(He, { text: s, sid: id }), latin(s) && h(ne, { text: s, sid: id, title: "استمع للجملة" }), latin(s) && h(Mic, { text: s }), " "] }, id);
            }),
          }, y)),
        ],
      }, x)),
    });
  }

  function WeeklyFilters({ weeks, week, setWeek, skills, skill, setSkill, tasks, task, setTask }) {
    return h("div", {
      className: "lg-drops",
      children: [
        h(Drop, { label: "الأسبوع", value: week, onChange: setWeek, items: [item("all", "🗓️", "الأسبوعان", "كل المراجعات"), ...weeks.map((w, n) => item(String(n), "📅", w.range, "أسبوع"))] }),
        h(Drop, { label: "المهارة", value: skill, onChange: (v) => { setSkill(v); setTask("all"); }, items: [item("all", "🎯", "كل المهارات", "المهارة"), ...skills.map((s) => item(s, "✳️", s, "مهارة"))] }),
        h(Drop, { label: "نوع المهمة", value: task, onChange: setTask, items: [item("all", "📝", "كل المهام", "نوع المهمة"), ...tasks.map((t) => item(t, "•", t, "مهمة"))] }),
      ],
    });
  }

  /** Listen + mic next to a task option or prompt. */
  function Listen({ text, sid }) {
    if (!latin(String(text))) return null;
    return h("span", { className: "lg-say-tools", dir: "ltr", children: [h(ne, { text: clean(text), sid, title: "استمع" }), h(Mic, { text: String(text) })] });
  }

  return { CursorGrid, CursorButton, GrammarNav, SinceFor, CefrExtra, BteShell, VocabFilters, CollocFilters, headWord, TopicJump, Pages, BankText, WeeklyFilters, Mic, Listen, jumpTo };
}
