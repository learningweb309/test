import { useEffect } from "react";
import { useStore } from "../lib/store";

const INTERACTIVE = 'a, button, [role="button"], summary, label, select, .card.hover, .switch, .chip, .level, .route, .word-pick';
const TEXTUAL = 'input:not([type="checkbox"]):not([type="number"]), textarea, [contenteditable="true"]';

/**
 * Signature cursor: a gradient "ink drop" dot that tracks the pointer 1:1 plus a soft
 * ring that glides behind it (critically-damped spring). The ring blooms over interactive
 * elements, pinches on press, turns into a caret over text fields, and emits a ripple on
 * click. Also drives the card spotlight and button ripples through one delegated listener.
 */
export function Cursor() {
  const { settings } = useStore();
  const enabled = settings.cursor && typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  useEffect(() => {
    const root = document.documentElement;
    if (!enabled) { root.classList.remove("has-cursor", "cur-on"); return; }
    const dot = document.querySelector<HTMLElement>(".cur-dot")!;
    const ring = document.querySelector<HTMLElement>(".cur-ring")!;
    if (!dot || !ring) return;
    root.classList.add("has-cursor");
    const reduced = root.classList.contains("reduce-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0, seen = false;

    const loop = () => {
      // dot: exact; ring: eased follow (frame-rate independent enough for 60–144Hz)
      rx += (x - rx) * (reduced ? 1 : 0.2);
      ry += (y - ry) * (reduced ? 1 : 0.2);
      dot.style.transform = `translate3d(${x}px,${y}px,0)`;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const set = (cls: string, on: boolean) => root.classList.toggle(cls, on);
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      x = e.clientX; y = e.clientY;
      if (!seen) { seen = true; rx = x; ry = y; set("cur-on", true); }
      const t = e.target as Element | null;
      if (t && t.closest) {
        set("cur-text", !!t.closest(TEXTUAL));
        set("cur-hover", !t.closest(TEXTUAL) && !!t.closest(INTERACTIVE));
        const card = t.closest<HTMLElement>(".card.hover");
        if (card) {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${e.clientX - r.left}px`);
          card.style.setProperty("--my", `${e.clientY - r.top}px`);
        }
      }
    };
    const down = (e: PointerEvent) => {
      set("cur-down", true);
      const b = document.createElement("span");
      b.className = "cur-burst";
      b.style.left = e.clientX + "px"; b.style.top = e.clientY + "px";
      document.body.appendChild(b);
      setTimeout(() => b.remove(), 650);
      const btn = (e.target as Element)?.closest?.<HTMLElement>(".btn, .icon-btn");
      if (btn && !reduced) {
        const r = btn.getBoundingClientRect();
        const s = Math.max(r.width, r.height);
        const rp = document.createElement("span");
        rp.className = "ripple";
        rp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
        btn.appendChild(rp);
        setTimeout(() => rp.remove(), 650);
      }
    };
    const up = () => set("cur-down", false);
    const leave = () => set("cur-on", false);
    const enter = () => seen && set("cur-on", true);

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    document.addEventListener("mouseleave", leave);
    document.addEventListener("mouseenter", enter);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.removeEventListener("mouseleave", leave);
      document.removeEventListener("mouseenter", enter);
      root.classList.remove("has-cursor", "cur-on", "cur-hover", "cur-down", "cur-text");
    };
  }, [enabled]);

  return (
    <>
      <div className="cur-ring" aria-hidden="true" />
      <div className="cur-dot" aria-hidden="true" />
    </>
  );
}
