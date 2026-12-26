/** Cursor styles. "classic" is the original dot + ring; the rest are crisp, zero-lag SVG cursors. */
export interface CursorStyle { id: string; name: string; svg: string; x: number; y: number }

const wrap = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${body}</svg>`;
const O = 'stroke="#fff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';
const arrow = "M3 2l8 25 4.5-10L26 13z";

export const CURSORS: CursorStyle[] = [
  { id: "classic", name: "الكلاسيكي", x: 16, y: 16, svg: wrap('<circle cx="16" cy="16" r="11" fill="none" stroke="#13907c" stroke-width="2"/><circle cx="16" cy="16" r="3.5" fill="#0b6b5d"/>') },
  { id: "emerald", name: "سهم زمردي", x: 3, y: 2, svg: wrap(`<path d="${arrow}" fill="#0b6b5d" ${O}/>`) },
  { id: "sunset", name: "سهم الغروب", x: 3, y: 2, svg: wrap(`<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f59e0b"/><stop offset="1" stop-color="#e11d48"/></linearGradient></defs><path d="${arrow}" fill="url(#g)" ${O}/>`) },
  { id: "neon", name: "نيون", x: 3, y: 2, svg: wrap(`<path d="${arrow}" fill="#111827" stroke="#22d3ee" stroke-width="2.4" stroke-linejoin="round"/>`) },
  { id: "pencil", name: "قلم رصاص", x: 2, y: 30, svg: wrap(`<path d="M2 30l3-9L21 5l6 6-16 16z" fill="#fbbf24" stroke="#1f2937" stroke-width="1.6" stroke-linejoin="round"/><path d="M21 5l3-3 6 6-3 3z" fill="#fb7185" stroke="#1f2937" stroke-width="1.6"/><path d="M2 30l3-9 6 6z" fill="#fde9c8" stroke="#1f2937" stroke-width="1.4"/><path d="M2 30l1.3-4 2.7 2.7z" fill="#1f2937"/>`) },
  { id: "quill", name: "ريشة الكاتب", x: 2, y: 30, svg: wrap(`<path d="M2 30C8 14 16 4 30 2c-1 12-8 20-20 21z" fill="#6366f1" ${O}/><path d="M2 30L22 9" stroke="#fff" stroke-width="1.6"/>`) },
  { id: "wand", name: "العصا السحرية", x: 6, y: 6, svg: wrap(`<path d="M10 10l18 18" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M10 10l18 18" stroke="#4c1d95" stroke-width="4" stroke-linecap="round"/><path d="M7 0l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#facc15" stroke="#854d0e" stroke-width="1"/>`) },
  { id: "star", name: "نجمة", x: 16, y: 3, svg: wrap(`<path d="M16 3l3.8 8.4 9.2 1-6.9 6.2 2 9.1L16 23l-8.1 4.7 2-9.1L3 12.400l9.2-1z" fill="#f59e0b" ${O}/>`) },
  { id: "heart", name: "قلب", x: 16, y: 8, svg: wrap(`<path d="M16 28S3 20 3 11.5C3 7 6.5 4 10 4c3 0 5 2 6 4 1-2 3-4 6-4 3.500 0 7 3 7 7.500C29 20 16 28 16 28z" fill="#e11d48" ${O}/>`) },
  { id: "rocket", name: "صاروخ", x: 4, y: 4, svg: wrap(`<g transform="rotate(-45 16 16)"><path d="M16 1c6 5 7 13 4 21h-8C9 14 10 6 16 1z" fill="#e5e7eb" stroke="#1f2937" stroke-width="1.5"/><circle cx="16" cy="11" r="3" fill="#38bdf8" stroke="#1f2937"/><path d="M12 17l-5 8 6-3zm8 0l5 8-6-3z" fill="#ef4444"/><path d="M13 23l3 8 3-8z" fill="#f59e0b"/></g>`) },
  { id: "leaf", name: "ورقة خضراء", x: 3, y: 3, svg: wrap(`<path d="M3 3c18 0 26 8 25 23-15 2-25-5-25-23z" fill="#22c55e" ${O}/><path d="M4 4l22 21" stroke="#14532d" stroke-width="1.6"/>`) },
  { id: "bolt", name: "برق", x: 8, y: 30, svg: wrap(`<path d="M19 2L5 18h8l-5 12 18-18h-9l6-10z" fill="#facc15" stroke="#713f12" stroke-width="1.6" stroke-linejoin="round"/>`) },
  { id: "crystal", name: "كريستالة", x: 3, y: 2, svg: wrap(`<path d="M3 2l20 8-5 4 8 9-5 5-8-9-4 6z" fill="#a5f3fc" stroke="#0e7490" stroke-width="1.8" stroke-linejoin="round"/>`) },
  { id: "target", name: "هدف", x: 16, y: 16, svg: wrap(`<circle cx="16" cy="16" r="10" fill="none" stroke="#fff" stroke-width="5"/><circle cx="16" cy="16" r="10" fill="none" stroke="#dc2626" stroke-width="2.4"/><path d="M16 1v9M16 22v9M1 16h9M22 16h9" stroke="#dc2626" stroke-width="2.2"/><circle cx="16" cy="16" r="2" fill="#dc2626"/>`) },
  { id: "book", name: "كتاب", x: 3, y: 3, svg: wrap(`<path d="M2 2l12 3-9 9z" fill="#111827" stroke="#fff"/><path d="M9 14q6-3 10 1 4-4 11-2v15q-7-2-11 2-4-4-10-1z" fill="#2563eb" ${O}/><path d="M19 15v15" stroke="#fff" stroke-width="1.4"/>`) },
  { id: "paw", name: "بصمة قط", x: 16, y: 14, svg: wrap(`<g fill="#92400e" stroke="#fff" stroke-width="1.4"><ellipse cx="7" cy="13" rx="3.500" ry="4.500"/><ellipse cx="13" cy="7" rx="3.500" ry="4.500"/><ellipse cx="21" cy="7" rx="3.500" ry="4.500"/><ellipse cx="26" cy="14" rx="3.500" ry="4.500"/><path d="M16 14c5 0 9 7 8 11-1 4-5 2-8 2s-7 2-8-2 3-11 8-11z"/></g>`) },
];

const KEY = "lughaty-cursor";
const byId = (id: string) => CURSORS.find((c) => c.id === id) ?? CURSORS[0];
export const dataURL = (c: CursorStyle) => `data:image/svg+xml,${encodeURIComponent(c.svg)}`;
let current = byId(localStorage.getItem(KEY) || "classic").id;
const subs = new Set<() => void>();
export const getCursor = () => current;
export const subscribeCursor = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export function setCursor(id: string) {
  current = byId(id).id;
  localStorage.setItem(KEY, current);
  document.documentElement.dataset.cursor = current;
  subs.forEach((f) => f());
}

const cursorEnabled = () => {
  try { return JSON.parse(localStorage.getItem("lughaty-settings") || "{}").cursor !== false; } catch { return true; }
};

export function installCursors() {
  if (document.getElementById("lg-cursors")) return;
  const css = CURSORS.filter((c) => c.id !== "classic").map((c) => {
    const root = `html.has-cursor[data-cursor="${c.id}"]`;
    const url = `url("${dataURL(c)}") ${c.x} ${c.y}`;
    // hover state: same artwork with a soft halo so clickable items stay obvious
    const hover = `url("${dataURL({ ...c, svg: c.svg.replace(/(<svg[^>]*>)/, `$1<circle cx="${Math.max(8, Math.min(24, c.x))}" cy="${Math.max(8, Math.min(24, c.y))}" r="8" fill="#13907c" opacity=".35"/>`) })}") ${c.x} ${c.y}`;
    return `${root}, ${root} * { cursor: ${url}, auto !important; }
${root} :is(a,button,[role="button"],summary,label,select,.card.hover,.chip,.switch), ${root} :is(a,button,[role="button"],summary,label,.card.hover) * { cursor: ${hover}, pointer !important; }
${root} :is(input:not([type="checkbox"]),textarea) { cursor: text !important; }
${root} :is(.cur-dot,.cur-ring) { display: none !important; }`;
  }).join("\n");
  const style = document.createElement("style");
  style.id = "lg-cursors";
  style.textContent = css;
  document.head.appendChild(style);
  document.documentElement.dataset.cursor = current;

  // Touch devices have no pointer: show the chosen design at the tap point.
  window.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch" || !cursorEnabled()) return;
    const img = document.createElement("img");
    img.className = "lg-tap";
    img.alt = "";
    img.src = dataURL(byId(current));
    img.style.left = `${e.clientX - byId(current).x}px`;
    img.style.top = `${e.clientY - byId(current).y}px`;
    document.body.appendChild(img);
    setTimeout(() => img.remove(), 600);
  }, { passive: true });
}
