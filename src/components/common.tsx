import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { extraMeanings, lexicalAlternatives } from "../data/core";
import { arNum } from "../lib/store";
import { Icon } from "./Icons";

/* ---- extra Arabic senses + English alternatives (data preserved from the original) ---- */
export function Sense({ word, kind }: { word: string; kind: "word" | "verb" | "phrase" }) {
  const more = kind === "phrase" ? [] : extraMeanings(word, kind);
  const alts = lexicalAlternatives(word, kind);
  const count = alts.reduce((n, g) => n + g.terms.length, 0);
  if (!more.length && !alts.length) return null;
  return (
    <>
      {more.length > 0 && (
        <details className="sense" onClick={(e) => e.stopPropagation()}>
          <summary>معانٍ عربية محتملة أخرى ({arNum(more.length)})</summary>
          <span>{more.join(" · ")}</span>
          <small>المعنى يتحدد من سياق الجملة.</small>
        </details>
      )}
      {alts.length > 0 && (
        <details className="sense" onClick={(e) => e.stopPropagation()}>
          <summary>بدائل بحسب المعنى والصياغة ({arNum(count)})</summary>
          {alts.map((g, i) => (
            <span key={i}>
              {g.context && <small style={{ display: "inline", marginInlineEnd: ".4rem" }} lang="en">{g.context}:</small>}
              <b lang="en" dir="ltr" style={{ fontFamily: "var(--font-en)", fontWeight: 600 }}>{g.terms.join(" · ")}</b>
            </span>
          ))}
          <small>قد يختلف الاستعمال بحسب السياق؛ لا تستبدل البدائل آلياً في كل جملة.</small>
        </details>
      )}
    </>
  );
}

/* ---- searchable dropdown ---- */
export interface DDItem { id: string; icon?: string; title: string; sub?: string; count?: string }
export function Dropdown({ items, value, onChange, label, placeholder = "ابحث…", footer }: {
  items: DDItem[]; value: string; onChange: (id: string) => void; label: string; placeholder?: string; footer?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const cur = items.find((i) => i.id === value) || items[0];
  useEffect(() => {
    if (!open) return;
    const on = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", on);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", on); document.removeEventListener("keydown", key); };
  }, [open]);
  const shown = useMemo(() => { const n = q.trim().toLowerCase(); return n ? items.filter((i) => (i.title + " " + (i.sub || "") + " " + i.id).toLowerCase().includes(n)) : items; }, [items, q]);
  return (
    <div className="dd" ref={ref}>
      <button type="button" className="dd-trigger" aria-expanded={open} aria-haspopup="listbox" aria-label={label} onClick={() => { setOpen(!open); setQ(""); }}>
        <span style={{ fontSize: "1.5rem" }}>{cur?.icon}</span>
        <span className="t"><b>{cur?.title}</b><small>{cur?.sub || label}</small></span>
        {cur?.count && <span className="tag">{cur.count}</span>}
        <Icon name="chev" className="chev" />
      </button>
      {open && (
        <div className="dd-panel" role="listbox">
          <label className="field"><Icon name="search" /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} /></label>
          <div className="dd-list">
            {shown.map((i) => (
              <button key={i.id} type="button" role="option" aria-selected={i.id === value} className={`dd-item ${i.id === value ? "on" : ""}`} onClick={() => { onChange(i.id); setOpen(false); }}>
                <span className="di">{i.icon}</span>
                <span className="dt">{i.title}{i.sub && <small>{i.sub}</small>}</span>
                {i.count && <span className="dn">{i.count}</span>}
                {i.id === value && <Icon name="check" style={{ width: 18, height: 18 }} />}
              </button>
            ))}
            {!shown.length && <div className="empty" style={{ padding: "1.5rem" }}>لم نعثر على نتيجة</div>}
          </div>
          {footer && <div className="muted" style={{ fontSize: ".78rem", padding: ".6rem .6rem .2rem", fontWeight: 600 }}>{footer}</div>}
        </div>
      )}
    </div>
  );
}

/* ---- numbered progress (continue from my number / jump to number) — same storage as the original ---- */
const PROG_KEY = "lughaty-progress";
const progLoad = (): Record<string, { num?: number; total?: number }> => { try { return JSON.parse(localStorage.getItem(PROG_KEY) || "{}"); } catch { return {}; } };
export const progGet = (kind: string) => progLoad()[kind]?.num || 0;
export const progSet = (kind: string, num: number, total: number) => { const p = progLoad(); p[kind] = { num, total }; try { localStorage.setItem(PROG_KEY, JSON.stringify(p)); } catch { /* quota */ } };

export function ProgressBar({ kind, total, label, current, onJump }: { kind: string; total: number; label: string; current: number; onJump: (n: number) => void }) {
  const [jump, setJump] = useState("");
  const last = progGet(kind);
  const pct = total ? Math.min(100, Math.round((Math.max(last, current) / total) * 100)) : 0;
  return (
    <div className="card progress-bar">
      <span style={{ fontSize: "1.4rem" }}>📍</span>
      <div style={{ minWidth: 190 }}>
        <strong style={{ display: "block" }}>{last ? `وصلت إلى ${arNum(last)} من ${arNum(total)} ${label}` : `لم تبدأ بعد — ${arNum(total)} ${label}`}</strong>
        <small className="muted">{last ? "آخر نقطة وقفت عندها محفوظة على هذا الجهاز" : "يتم تسجيل تقدّمك تلقائياً أثناء التصفح"}</small>
      </div>
      <div className="track" aria-label={`${pct}%`}><span style={{ width: `${pct}%` }} /></div>
      <b style={{ fontVariantNumeric: "tabular-nums" }}>{arNum(pct)}٪</b>
      <button className="btn btn-soft btn-sm" onClick={() => onJump(last || 1)}>كمّل من رقم {arNum(last || 1)}</button>
      <form className="row" onSubmit={(e) => { e.preventDefault(); const n = parseInt(jump.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))), 10); if (n) onJump(Math.min(Math.max(1, n), total)); }}>
        <input className="num-in" type="number" min={1} max={total} value={jump} onChange={(e) => setJump(e.target.value)} placeholder="رقم…" aria-label="اذهب إلى رقم" style={{ width: 90, height: 40 }} />
        <button className="btn btn-ghost btn-sm" type="submit">انتقال</button>
      </form>
    </div>
  );
}

export function PageHead({ kicker, title, em, lead, children }: { kicker: string; title: string; em?: string; lead?: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      <span className="eyebrow">{kicker}</span>
      <h1 className="h1">{title} {em && <em>{em}</em>}</h1>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </header>
  );
}

export function Empty({ emoji = "🔍", title, text, action }: { emoji?: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="empty"><span className="e">{emoji}</span><strong>{title}</strong>{text && <p>{text}</p>}{action && <div style={{ marginTop: "1rem" }}>{action}</div>}</div>
  );
}

export function SaveHeart({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" className={`heart ${on ? "saved" : ""}`} aria-label={label} aria-pressed={on} title={label} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <Icon name={on ? "heartFill" : "heart"} />
    </button>
  );
}

/** "show N, load more" helper that keeps the same numbering as the original lists */
export function useWindowed<T>(items: T[], step = 24, resetKey: unknown = "") {
  const [start, setStart] = useState(1);
  const [count, setCount] = useState(step);
  useEffect(() => { setStart(1); setCount(step); }, [resetKey, step]);
  const from = Math.min(Math.max(1, start), Math.max(1, items.length));
  const to = Math.min(items.length, from + count - 1);
  return { slice: items.slice(from - 1, to), from, to, total: items.length, hasMore: to < items.length, more: () => setCount((c) => c + step), jump: (n: number) => { setStart(n); setCount(step); window.scrollTo({ top: 0, behavior: "smooth" }); } };
}

export function ListFoot({ w, noun, onMore }: { w: { from: number; to: number; total: number; hasMore: boolean }; noun: string; onMore: () => void }) {
  return (
    <div className="list-foot">
      <span>تعرض من {arNum(w.from)} إلى {arNum(w.to)} من {arNum(w.total)} {noun}</span>
      {w.hasMore ? <button className="btn btn-ghost" onClick={onMore}>عرض المزيد <Icon name="arrowDown" /></button> : <span className="tag">✓ وصلت إلى النهاية</span>}
    </div>
  );
}
