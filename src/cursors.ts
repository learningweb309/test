// Cursor definitions (same as the original "lughaty" site) — with the pencil,
// quill and bolt re-oriented to match the direction of the green leaf.
//
// The leaf: hotspot at the top-left (3,3), body extends to the bottom-right.
//  - pencil : tip (head) is now on top-left, eraser to bottom-right
//  - bolt   : pointed tip (head) is now on top-left
//  - quill  : feather TAIL is on top-left, nib to bottom-right
// Shapes themselves are untouched – they are only rotated around the centre
// of the 32x32 canvas and the hotspot is rotated with them.

export type CursorDef = {
  id: string;
  name: string;
  x: number;
  y: number;
  svg: string;
  /** original (un-rotated) svg, only used for the before/after preview */
  legacySvg?: string;
  legacyX?: number;
  legacyY?: number;
  note?: string;
};

const wrap = (inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${inner}</svg>`;

const STROKE = 'stroke="#fff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';
const ARROW = "M3 2l8 25 4.5-10L26 13z";

/** rotate a point around the canvas centre (16,16) */
const rotatePoint = (x: number, y: number, deg: number): [number, number] => {
  const r = (deg * Math.PI) / 180;
  const dx = x - 16;
  const dy = y - 16;
  return [
    Math.round(16 + dx * Math.cos(r) - dy * Math.sin(r)),
    Math.round(16 + dx * Math.sin(r) + dy * Math.cos(r)),
  ];
};

const rotated = (
  base: { x: number; y: number; svgInner: string },
  deg: number,
): { x: number; y: number; svg: string } => {
  const [x, y] = rotatePoint(base.x, base.y, deg);
  return { x, y, svg: wrap(`<g transform="rotate(${deg} 16 16)">${base.svgInner}</g>`) };
};

// ---------- originals of the three that changed ----------
const PENCIL_INNER =
  '<path d="M2 30l3-9L21 5l6 6-16 16z" fill="#fbbf24" stroke="#1f2937" stroke-width="1.6" stroke-linejoin="round"/><path d="M21 5l3-3 6 6-3 3z" fill="#fb7185" stroke="#1f2937" stroke-width="1.6"/><path d="M2 30l3-9 6 6z" fill="#fde9c8" stroke="#1f2937" stroke-width="1.4"/><path d="M2 30l1.3-4 2.7 2.7z" fill="#1f2937"/>';

const QUILL_INNER = `<path d="M2 30C8 14 16 4 30 2c-1 12-8 20-20 21z" fill="#6366f1" ${STROKE}/><path d="M2 30L22 9" stroke="#fff" stroke-width="1.6"/>`;

const BOLT_INNER =
  '<path d="M19 2L5 18h8l-5 12 18-18h-9l6-10z" fill="#facc15" stroke="#713f12" stroke-width="1.6" stroke-linejoin="round"/>';

// pencil: tip (2,30) was bottom-left  -> rotate 90°  -> tip top-left
const pencil = rotated({ x: 2, y: 30, svgInner: PENCIL_INNER }, 90);
// bolt: tip (8,30) was at the bottom   -> rotate 108° -> tip top-left, axis ≈ leaf axis
const bolt = rotated({ x: 8, y: 30, svgInner: BOLT_INNER }, 108);
// quill: feather tail (30,2) was top-right -> rotate -90° -> tail top-left, nib bottom-right
const quillRot = rotated({ x: 30, y: 2, svgInner: QUILL_INNER }, -90);

export const CURSORS: CursorDef[] = [
  {
    id: "classic",
    name: "الكلاسيكي",
    x: 16,
    y: 16,
    svg: wrap(
      '<circle cx="16" cy="16" r="11" fill="none" stroke="#13907c" stroke-width="2"/><circle cx="16" cy="16" r="3.5" fill="#0b6b5d"/>',
    ),
  },
  {
    id: "emerald",
    name: "سهم زمردي",
    x: 3,
    y: 2,
    svg: wrap(`<path d="${ARROW}" fill="#0b6b5d" ${STROKE}/>`),
  },
  {
    id: "sunset",
    name: "سهم الغروب",
    x: 3,
    y: 2,
    svg: wrap(
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f59e0b"/><stop offset="1" stop-color="#e11d48"/></linearGradient></defs><path d="${ARROW}" fill="url(#g)" ${STROKE}/>`,
    ),
  },
  {
    id: "neon",
    name: "نيون",
    x: 3,
    y: 2,
    svg: wrap(
      `<path d="${ARROW}" fill="#111827" stroke="#22d3ee" stroke-width="2.4" stroke-linejoin="round"/>`,
    ),
  },
  {
    id: "pencil",
    name: "قلم رصاص",
    x: pencil.x,
    y: pencil.y,
    svg: pencil.svg,
    legacySvg: wrap(PENCIL_INNER),
    legacyX: 2,
    legacyY: 30,
    note: "راس القلم بقى فوق",
  },
  {
    id: "quill",
    name: "ريشة الكاتب",
    x: quillRot.x,
    y: quillRot.y,
    svg: quillRot.svg,
    legacySvg: wrap(QUILL_INNER),
    legacyX: 2,
    legacyY: 30,
    note: "مؤخرة الريشة بقت فوق",
  },
  {
    id: "wand",
    name: "العصا السحرية",
    x: 6,
    y: 6,
    svg: wrap(
      '<path d="M10 10l18 18" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M10 10l18 18" stroke="#4c1d95" stroke-width="4" stroke-linecap="round"/><path d="M7 0l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#facc15" stroke="#854d0e" stroke-width="1"/>',
    ),
  },
  {
    id: "star",
    name: "نجمة",
    x: 16,
    y: 3,
    svg: wrap(
      `<path d="M16 3l3.8 8.4 9.2 1-6.9 6.2 2 9.1L16 23l-8.1 4.7 2-9.1L3 12.4l9.2-1z" fill="#f59e0b" ${STROKE}/>`,
    ),
  },
  {
    id: "heart",
    name: "قلب",
    x: 16,
    y: 8,
    svg: wrap(
      `<path d="M16 28S3 20 3 11.5C3 7 6.5 4 10 4c3 0 5 2 6 4 1-2 3-4 6-4 3.5 0 7 3 7 7.5C29 20 16 28 16 28z" fill="#e11d48" ${STROKE}/>`,
    ),
  },
  {
    id: "rocket",
    name: "صاروخ",
    x: 4,
    y: 4,
    svg: wrap(
      '<g transform="rotate(-45 16 16)"><path d="M16 1c6 5 7 13 4 21h-8C9 14 10 6 16 1z" fill="#e5e7eb" stroke="#1f2937" stroke-width="1.5"/><circle cx="16" cy="11" r="3" fill="#38bdf8" stroke="#1f2937"/><path d="M12 17l-5 8 6-3zm8 0l5 8-6-3z" fill="#ef4444"/><path d="M13 23l3 8 3-8z" fill="#f59e0b"/></g>',
    ),
  },
  {
    id: "leaf",
    name: "ورقة خضراء",
    x: 3,
    y: 3,
    svg: wrap(
      `<path d="M3 3c18 0 26 8 25 23-15 2-25-5-25-23z" fill="#22c55e" ${STROKE}/><path d="M4 4l22 21" stroke="#14532d" stroke-width="1.6"/>`,
    ),
    note: "المرجع",
  },
  {
    id: "bolt",
    name: "برق",
    x: bolt.x,
    y: bolt.y,
    svg: bolt.svg,
    legacySvg: wrap(BOLT_INNER),
    legacyX: 8,
    legacyY: 30,
    note: "راس البرق بقى فوق",
  },
  {
    id: "crystal",
    name: "كريستالة",
    x: 3,
    y: 2,
    svg: wrap(
      '<path d="M3 2l20 8-5 4 8 9-5 5-8-9-4 6z" fill="#a5f3fc" stroke="#0e7490" stroke-width="1.8" stroke-linejoin="round"/>',
    ),
  },
  {
    id: "target",
    name: "هدف",
    x: 16,
    y: 16,
    svg: wrap(
      '<circle cx="16" cy="16" r="10" fill="none" stroke="#fff" stroke-width="5"/><circle cx="16" cy="16" r="10" fill="none" stroke="#dc2626" stroke-width="2.4"/><path d="M16 1v9M16 22v9M1 16h9M22 16h9" stroke="#dc2626" stroke-width="2.2"/><circle cx="16" cy="16" r="2" fill="#dc2626"/>',
    ),
  },
  {
    id: "book",
    name: "كتاب",
    x: 3,
    y: 3,
    svg: wrap(
      `<path d="M2 2l12 3-9 9z" fill="#111827" stroke="#fff"/><path d="M9 14q6-3 10 1 4-4 11-2v15q-7-2-11 2-4-4-10-1z" fill="#2563eb" ${STROKE}/><path d="M19 15v15" stroke="#fff" stroke-width="1.4"/>`,
    ),
  },
  {
    id: "paw",
    name: "بصمة قط",
    x: 16,
    y: 14,
    svg: wrap(
      '<g fill="#92400e" stroke="#fff" stroke-width="1.4"><ellipse cx="7" cy="13" rx="3.5" ry="4.5"/><ellipse cx="13" cy="7" rx="3.5" ry="4.5"/><ellipse cx="21" cy="7" rx="3.5" ry="4.5"/><ellipse cx="26" cy="14" rx="3.5" ry="4.5"/><path d="M16 14c5 0 9 7 8 11-1 4-5 2-8 2s-7 2-8-2 3-11 8-11z"/></g>',
    ),
  },
];

export const svgUrl = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

/** CSS `cursor` value for a cursor definition */
export const cursorCss = (c: CursorDef) => `url("${svgUrl(c.svg)}") ${c.x} ${c.y}, auto`;
