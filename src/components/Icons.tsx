import type { SVGProps } from "react";

const P: Record<string, string> = {
  search: "M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm10 2-4.3-4.3",
  heart: "M12 20.5s-7.5-4.6-9.2-9.4C1.7 8 3.6 4.8 6.9 4.8c1.9 0 3.5 1 5.1 3 1.6-2 3.2-3 5.1-3 3.3 0 5.2 3.2 4.1 6.3-1.7 4.8-9.2 9.4-9.2 9.4Z",
  speaker: "M4 9.5v5h3.6L12.5 19V5L7.6 9.5H4Zm12 .2a4 4 0 0 1 0 4.6m2.5-7.1a7.5 7.5 0 0 1 0 9.6",
  turtle: "M3 15c0-4 3.6-7 8-7s8 3 8 7H3Zm14-3 3.5-2m-14.5 5v3m9-3v3M20 14.5l1.5.5",
  rabbit: "M9 4c-1 0-1.6 1.6-1.6 3.6S8 11 9 11m5-7c1 0 1.6 1.6 1.6 3.6S15 11 14 11M6 15a5.5 5.5 0 0 1 11 0c0 3-2.5 5-5.5 5S6 18 6 15Z",
  mic: "M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 0 0-7 0v6A3.5 3.5 0 0 0 12 15Zm-7-3.5a7 7 0 0 0 14 0M12 18.5V22",
  close: "M6 6l12 12M18 6 6 18",
  chev: "m6 9 6 6 6-6",
  arrow: "M19 12H5m6-6-6 6 6 6",
  arrowDown: "M12 5v14m-6-6 6 6 6-6",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-15v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z",
  settings: "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7.4-2.5c.1-.3.1-.7.1-1s0-.7-.1-1l2-1.6-2-3.4-2.4 1a7 7 0 0 0-1.7-1l-.4-2.6h-4l-.4 2.6a7 7 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.6c-.1.3-.1.7-.1 1s0 .7.1 1l-2 1.6 2 3.4 2.4-1c.5.4 1.1.7 1.7 1l.4 2.6h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.4 1 2-3.4-2-1.6Z",
  menu: "M4 7h16M4 12h16M4 17h16",
  check: "m5 12.5 4.5 4.5L19 7.5",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9a8 8 0 0 1 16 0",
  book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Zm0 16A2.5 2.5 0 0 1 6.5 19H20",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-9-9h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z",
  copy: "M9 9h10v12H9V9Zm-4 6V3h10",
  swap: "M7 4 3 8l4 4M3 8h14m0 12 4-4-4-4m4 4H7",
  up: "M12 19V5m-6 6 6-6 6 6",
  pdf: "M7 3h7l5 5v13H7V3Zm7 0v5h5M10 14h4m-4 3h6",
  external: "M14 4h6v6m0-6L10 14M18 14v6H4V6h6",
  play: "M8 5v14l11-7L8 5Z",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-9v5m0-8.5v.01",
  home: "M3 11 12 3l9 8v10h-6v-6H9v6H3V11Z",
  grid: "M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z",
  trash: "M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3",
  download: "M12 4v12m-5-5 5 5 5-5M4 20h16",
  upload: "M12 20V8m-5 5 5-5 5 5M4 4h16",
  refresh: "M20 11a8 8 0 0 0-14.5-3.5M4 5v4h4m-4 4a8 8 0 0 0 14.5 3.5M20 19v-4h-4",
  filter: "M4 5h16l-6 8v6l-4-2v-4L4 5Z",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-5a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-3a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  cap: "M2 9l10-5 10 5-10 5L2 9Zm5 3v5c0 1.5 2.2 3 5 3s5-1.5 5-3v-5",
  list: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
};

export type IconName = keyof typeof P | "heartFill" | "google";

export function Icon({ name, ...rest }: { name: IconName } & SVGProps<SVGSVGElement>) {
  if (name === "heartFill")
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...rest}>
        <path d={P.heart} />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      <path d={P[name as string]} />
    </svg>
  );
}

export function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

export function BrandMark({ className = "brand-mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="bm-bg" x1="6" y1="4" x2="58" y2="62" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1DB894" /><stop offset=".55" stopColor="#0B6B5D" /><stop offset="1" stopColor="#053B34" />
        </linearGradient>
        <linearGradient id="bm-gold" x1="38" y1="12" x2="52" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFE7AE" /><stop offset="1" stopColor="#F0A63A" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="19" fill="url(#bm-bg)" />
      <path d="M22 17v23c0 3 2 5 5 5h13" stroke="#fff" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M44.5 15.5a8 8 0 1 0 5.2 13.9 6.4 6.4 0 1 1-5.2-13.9Z" fill="url(#bm-gold)" />
    </svg>
  );
}
