import { memo, useCallback, useEffect, useMemo, useRef, useSyncExternalStore, type ElementType, type ReactNode } from "react";
import { getSpeechState, speak, speechSupported, stopSpeech, subscribeSpeech, tokenize, type Accent, type SpeedKey, SPEEDS } from "../lib/speech";
import { useStore } from "../lib/store";
import { Icon } from "./Icons";

/** Returns say(text, opts) with the user's default accent / speed applied. Toggles off when the same sid is playing. */
export function useSay() {
  const { settings, toast } = useStore();
  return useCallback(
    (text: string, o: { sid?: string; accent?: Accent; speed?: SpeedKey; rate?: number; lang?: string } = {}) => {
      if (!speechSupported) {
        toast("ميزة النطق غير متاحة في هذا المتصفح");
        return;
      }
      const st = getSpeechState();
      if (o.sid && st.sid === o.sid && (st.playing || st.pending)) {
        stopSpeech();
        return;
      }
      speak(text, { sid: o.sid, accent: o.accent || settings.accent, speed: o.speed || settings.speed, rate: o.rate, lang: o.lang });
    },
    [settings.accent, settings.speed, toast]
  );
}

export function usePlaying(sid: string) {
  return useSyncExternalStore(
    subscribeSpeech,
    () => {
      const s = getSpeechState();
      return s.sid === sid && (s.playing || s.pending);
    },
    () => false
  );
}

/**
 * Text whose words light up in perfect step with the audio.
 * Painting is imperative (classList) and happens synchronously from the speech
 * engine's boundary event — React is not in the hot path, so there is no lag.
 */
export const Speakable = memo(function Speakable({
  text, sid, as, className, lang = "en", dir = "ltr",
}: { text: string; sid?: string; as?: ElementType; className?: string; lang?: string; dir?: "ltr" | "rtl" }) {
  const Tag = (as || "span") as ElementType;
  const ref = useRef<HTMLElement>(null);
  const parts = useMemo(() => {
    const toks = tokenize(text);
    const out: { t: string; i: number }[] = [];
    let pos = 0;
    toks.forEach((tk, i) => {
      if (tk.start > pos) out.push({ t: text.slice(pos, tk.start), i: -1 });
      out.push({ t: tk.text, i });
      pos = tk.end;
    });
    if (pos < text.length) out.push({ t: text.slice(pos), i: -1 });
    return out;
  }, [text]);

  useEffect(() => {
    if (!sid || !ref.current) return;
    const root = ref.current;
    const spans = Array.from(root.querySelectorAll<HTMLElement>("[data-i]"));
    let last = -1;
    const apply = () => {
      const st = getSpeechState();
      const idx = st.sid === sid ? st.index : -1;
      if (idx === last) return;
      if (last >= 0) spans[last]?.classList.remove("on");
      if (idx >= 0) spans[idx]?.classList.add("on");
      last = idx;
      root.dataset.speaking = st.sid === sid ? "1" : "0";
    };
    apply();
    const unsub = subscribeSpeech(apply);
    return () => {
      unsub();
      if (last >= 0) spans[last]?.classList.remove("on");
    };
  }, [sid, parts]);

  return (
    <Tag ref={ref} className={`speakable ${className || ""}`} lang={lang} dir={dir}>
      {parts.map((p, k) => (p.i >= 0 ? <span key={k} data-i={p.i} className="tok">{p.t}</span> : p.t))}
    </Tag>
  );
});

export function Equalizer() {
  return (
    <span className="eq" aria-hidden="true">
      <i /><i /><i /><i />
    </span>
  );
}

/** Generic play button. variant: mini (square), round (big), pill (labelled) */
export function PlayBtn({
  text, sid, accent, speed, variant = "mini", label, icon = "speaker", title, flag, stop, lang,
}: {
  text: string; sid: string; accent?: Accent; speed?: SpeedKey; variant?: "mini" | "round" | "pill"; label?: ReactNode;
  icon?: "speaker" | "turtle" | "rabbit" | "book"; title?: string; flag?: string; stop?: boolean; lang?: string;
}) {
  const say = useSay();
  const playing = usePlaying(sid);
  const cls = variant === "round" ? `round primary ${playing ? "playing" : ""}` : variant === "pill" ? `pill-btn ${playing ? "playing" : ""}` : `mini ${playing ? "playing" : ""} ${label ? "txt" : ""}`;
  return (
    <button
      type="button"
      className={cls}
      title={title || (speed ? SPEEDS[speed].hint : "استمع للنطق")}
      aria-label={title || "استمع للنطق"}
      aria-pressed={playing}
      onClick={(e) => {
        e.stopPropagation();
        say(text, { sid, accent, speed, lang });
      }}
      data-stop={stop}
    >
      {flag && <span aria-hidden="true">{flag}</span>}
      {playing ? <Equalizer /> : <Icon name={icon} />}
      {label}
    </button>
  );
}
