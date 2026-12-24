// @ts-nocheck
import * as j from "react";
import * as a from "react/jsx-runtime";
import {
  ACCENTS as uy,
  SPEEDS as oa,
  tokenize as hp,
  speak as yy,
  stop as mi,
  getState as Pd,
  subscribe as cp,
  speechSupported as py,
  prefetch as prefetchTts,
} from "./audio.js";
import { playSfx } from "./sfx.js";
import * as F from "./features.jsx";
import RAW_Ay from "./data/Ay.txt?raw";
import RAW_Iy from "./data/Iy.txt?raw";
import RAW_jy from "./data/jy.txt?raw";
import RAW_Cy from "./data/Cy.txt?raw";
import RAW_Py from "./data/Py.txt?raw";
import RAW_My from "./data/My.txt?raw";
import RAW_By from "./data/By.txt?raw";
import RAW_Dy from "./data/Dy.txt?raw";
import RAW_Ey from "./data/Ey.txt?raw";
import RAW_qy from "./data/qy.txt?raw";
import RAW_Hy from "./data/Hy.txt?raw";
import RAW_Wy from "./data/Wy.txt?raw";
import RAW_$b from "./data/$b.txt?raw";
import RAW_tk from "./data/tk.txt?raw";
import RAW_rk from "./data/rk.txt?raw";
import RAW_ik from "./data/ik.txt?raw";
const Zm = () => {
  const l = (location.hash || "#/").replace(/^#\/?/, ""),
    [u, h] = l.split("?");
  return { path: u || "home", params: new URLSearchParams(h || "") };
};
function dy() {
  const [l, u] = j.useState(Zm);
  return (
    j.useEffect(() => {
      const h = () => u(Zm());
      return (window.addEventListener("hashchange", h), () => window.removeEventListener("hashchange", h));
    }, []),
    l
  );
}
const Xe = (l, u) => {
    const h = u ? "?" + new URLSearchParams(u).toString() : "";
    return `#/${l}${h}`;
  },
  bd = (l, u) => {
    ((location.hash = Xe(l, u).slice(1)), window.scrollTo({ top: 0, behavior: "smooth" }));
  };
const ii = "lughaty-settings",
  Ls = "lughaty-accounts",
  Ds = "lughaty-session",
  Es = "lughaty-mic-attempts",
  by = typeof window < "u" && window.matchMedia?.("(prefers-color-scheme: dark)").matches,
  Rs = {
    dark: !1,
    reduceMotion: !1,
    sounds: !0,
    fontSize: "md",
    accent: "US",
    lang: "ar",
    theme: "teal",
    density: "cozy",
    speed: "normal",
    micAuto: !0,
    autoSpeak: !1,
    cursor: !0,
  },
  mr = (l, u) => {
    try {
      const h = localStorage.getItem(l);
      return h ? JSON.parse(h) : u;
    } catch {
      return u;
    }
  },
  yn = (l, u) => {
    try {
      localStorage.setItem(l, JSON.stringify(u));
    } catch {}
  },
  mp = j.createContext(null),
  Ae = () => j.useContext(mp),
  kd = () => mr(Ls, {});
function ky({ children: l }) {
  const u = j.useRef(!!localStorage.getItem(ii)),
    [h, d] = j.useState(() => {
      const V = { ...Rs, ...mr(ii, {}) };
      return (u.current || (V.dark = by), oa[V.speed] || (V.speed = "normal"), V);
    }),
    [y, m] = j.useState(() => new Set(mr("lughaty-saved", []))),
    [k, g] = j.useState(() => new Set(mr("lughaty-saved-phrases", []))),
    [b, p] = j.useState(() => new Set(mr("lughaty-saved-rules", []))),
    [f, T] = j.useState(() => mr("lughaty-saved-verbs", [])),
    [z, v] = j.useState(() => mr(Es, {})),
    [D, H] = j.useState(() => localStorage.getItem(Ds)),
    [Q, I] = j.useState(0),
    [ne, G] = j.useState(""),
    [C, N] = j.useState(null),
    O = j.useRef(0),
    F = j.useMemo(() => {
      if (!D || D === "guest") return null;
      const V = kd()[D];
      return V ? { id: D, ...V } : null;
    }, [D, Q]),
    J = j.useCallback((V) => {
      (G(V), clearTimeout(O.current), (O.current = window.setTimeout(() => G(""), 3e3)));
    }, []);
  (j.useEffect(() => {
    const V = document.documentElement,
      ye = { sm: 0.92, md: 1, lg: 1.12, xl: 1.24 }[h.fontSize] || 1;
    ((V.dataset.theme = h.theme),
      (V.dataset.density = h.density),
      V.style.setProperty("--site-scale", String(ye)),
      V.classList.toggle("dark", !!h.dark),
      V.classList.toggle("reduce-motion", !!h.reduceMotion),
      (V.lang = "ar"),
      (V.dir = h.lang === "en" ? "ltr" : "rtl"),
      (V.style.colorScheme = h.dark ? "dark" : "light"));
    const oe = document.querySelector('meta[name="theme-color"]');
    (oe && oe.setAttribute("content", h.dark ? "#0A1110" : "#F6F5F0"),
      yn(ii, h),
      localStorage.setItem("lughaty-accent", h.accent),
      localStorage.setItem("lughaty-speed", h.speed),
      localStorage.setItem("lughaty-mic-autostart", h.micAuto ? "1" : "0"));
  }, [h]),
    j.useEffect(() => {
      const V = (ye) => {
        if (ye.key === ii)
          try {
            d({ ...Rs, ...JSON.parse(ye.newValue || "{}") });
          } catch {}
      };
      return (window.addEventListener("storage", V), () => window.removeEventListener("storage", V));
    }, []));
  const pe = j.useRef({ saved: y, savedPhrases: k, savedRules: b, mic: z, settings: h });
  pe.current = { saved: y, savedPhrases: k, savedRules: b, mic: z, settings: h };
  const ke = j.useCallback(() => {
      const V = pe.current;
      return {
        saved: [...V.saved],
        phrases: [...V.savedPhrases],
        rules: [...V.savedRules],
        mic: V.mic,
        settings: V.settings,
      };
    }, []),
    ve = j.useCallback(
      (V) => {
        if (!V || V === "guest") return;
        const ye = kd();
        ye[V] && ((ye[V].data = ke()), (ye[V].updatedAt = Date.now()), yn(Ls, ye));
      },
      [ke],
    );
  (j.useEffect(() => {
    (yn("lughaty-saved", [...y]),
      yn("lughaty-saved-phrases", [...k]),
      yn("lughaty-saved-rules", [...b]),
      yn(Es, z),
      ve(D));
  }, [y, k, b, z, h, D, ve]),
    j.useEffect(() => yn("lughaty-saved-verbs", f), [f]));
  const Ee = (V, ye, oe, Ne) =>
      V((it) => {
        const bn = new Set(it);
        return (bn.has(ye) ? (bn.delete(ye), J(Ne)) : (bn.add(ye), J(oe)), bn);
      }),
    It = (V) => Ee(m, V, "تم حفظ الكلمة في مكتبتك", "تم حذف الكلمة من المحفوظات"),
    Lt = (V) => Ee(g, V, "تم حفظ التعبير في مكتبتك", "تم حذف التعبير من المحفوظات"),
    ft = (V) => Ee(p, V, "تم حفظ القاعدة", "تم حذف القاعدة من المحفوظات"),
    q = (V, ye) =>
      T((oe) =>
        oe.some((Ne) => Ne.v === V)
          ? (J("أزلنا الفعل من المحفوظات: " + V), oe.filter((Ne) => Ne.v !== V))
          : (J("حفظنا الفعل: " + V), [{ v: V, ar: ye }, ...oe]),
      ),
    U = (V) => f.some((ye) => ye.v === V),
    ie = (V, ye) => v((oe) => ((oe[V] || 0) >= ye ? oe : { ...oe, [V]: ye })),
    Se = () => {
      (v({}), localStorage.removeItem(Es), J("مسحنا سجل نتائج النطق"));
    },
    Ie = j.useCallback(
      (V, ye) => {
        (d((oe) => ({ ...oe, [V]: ye })), J("تم حفظ الإعداد"));
      },
      [J],
    ),
    S = (V) => {
      V &&
        (m(new Set(V.saved || [])),
        g(new Set(V.phrases || [])),
        p(new Set(V.rules || [])),
        v(V.mic || {}),
        V.settings && d({ ...Rs, ...V.settings }));
    },
    L = (V, ye, oe = {}) => {
      const Ne = V + ":" + (oe.email || ye || "user").trim().toLowerCase().replace(/\s+/g, "-"),
        it = kd(),
        bn = !F;
      if (it[Ne])
        ((oe.picture || oe.email) &&
          ((it[Ne].picture = oe.picture || it[Ne].picture),
          (it[Ne].email = oe.email || it[Ne].email),
          yn(Ls, it)),
          J(`أهلاً بعودتك يا ${it[Ne].name}`));
      else {
        const vr = { saved: [], phrases: [], rules: [], mic: {}, settings: { ...h } };
        ((it[Ne] = {
          provider: V,
          name: ye || "مستخدم",
          email: oe.email || "",
          picture: oe.picture || "",
          data: bn ? ke() : vr,
          createdAt: Date.now(),
        }),
          yn(Ls, it),
          J(`أهلاً ${ye || "بك"}! أنشأنا حسابك — ابدأ بحفظ كلماتك وستُحفظ فيه`));
      }
      (localStorage.setItem(Ds, Ne), H(Ne), I((vr) => vr + 1), S(it[Ne].data));
    },
    _ = () => {
      (localStorage.setItem(Ds, "guest"), H("guest"), J("تابع كزائر — محفوظاتك تُحفظ في هذا المتصفح"));
    },
    $ = () => {
      (ve(D), localStorage.setItem(Ds, "guest"), H("guest"), J("خرجت من الحساب — بياناتك محفوظة داخله"));
    },
    se = () => {
      (ve(D), I((V) => V + 1), J("حفظنا كل بياناتك في حسابك"));
    },
    he = () => {
      const V = {
          exportedAt: new Date().toISOString(),
          settings: h,
          saved: [...y],
          phrases: [...k],
          rules: [...b],
          mic: z,
        },
        ye = new Blob([JSON.stringify(V, null, 2)], { type: "application/json" }),
        oe = document.createElement("a");
      ((oe.href = URL.createObjectURL(ye)),
        (oe.download = "lughaty-backup.json"),
        oe.click(),
        URL.revokeObjectURL(oe.href),
        J("نزّلنا نسخة احتياطية بكل بياناتك"));
    },
    we = (V) => {
      const ye = new FileReader();
      ((ye.onload = () => {
        try {
          const oe = JSON.parse(String(ye.result));
          (oe.settings && d({ ...Rs, ...oe.settings }),
            Array.isArray(oe.saved) && m(new Set(oe.saved)),
            Array.isArray(oe.phrases) && g(new Set(oe.phrases)),
            Array.isArray(oe.rules) && p(new Set(oe.rules)),
            J("استرجعنا بياناتك من الملف بنجاح"));
        } catch {
          J("الملف غير صالح");
        }
      }),
        ye.readAsText(V));
    },
    $e = () => {
      confirm("متأكد؟ سيُحذف كل المحفوظات والإعدادات من هذا المتصفح.") &&
        ([
          "lughaty-saved",
          "lughaty-saved-phrases",
          "lughaty-saved-rules",
          Es,
          "lughaty-speed",
          "lughaty-accent",
          ii,
          "lughaty-saved-verbs",
        ].forEach((V) => localStorage.removeItem(V)),
        location.reload());
    },
    Ke = (V) => {
      N(V);
    },
    _n = () => {
      (mi(), N(null));
    };
  j.useEffect(() => {
    document.body.style.overflow = C ? "hidden" : "";
  }, [C]);
  const kr = {
    settings: h,
    setSetting: Ie,
    saved: y,
    savedPhrases: k,
    savedRules: b,
    savedVerbs: f,
    toggleWord: It,
    togglePhrase: Lt,
    toggleRule: ft,
    toggleVerb: q,
    isVerbSaved: U,
    mic: z,
    recordMic: ie,
    clearMic: Se,
    user: F,
    signIn: L,
    signInGuest: _,
    signOut: $,
    syncNow: se,
    toast: J,
    toastMsg: ne,
    modal: C,
    openModal: Ke,
    closeModal: _n,
    resetAll: $e,
    exportData: he,
    importData: we,
  };
  return a.jsx(mp.Provider, { value: kr, children: l });
}
const Y = (l) =>
    (typeof l === "number" && Number.isInteger(l) && Math.abs(l) >= 1000
      ? l.toLocaleString("en-US").replace(/,/g, "٬")
      : String(l)
    ).replace(/\d/g, (u) => "٠١٢٣٤٥٦٧٨٩"[+u]),
  Qm = {
    search: "M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm10 2-4.3-4.3",
    heart:
      "M12 20.5s-7.5-4.6-9.2-9.4C1.7 8 3.6 4.8 6.9 4.8c1.9 0 3.5 1 5.1 3 1.6-2 3.2-3 5.1-3 3.3 0 5.2 3.2 4.1 6.3-1.7 4.8-9.2 9.4-9.2 9.4Z",
    speaker: "M4 9.5v5h3.6L12.5 19V5L7.6 9.5H4Zm12 .2a4 4 0 0 1 0 4.6m2.5-7.1a7.5 7.5 0 0 1 0 9.6",
    turtle: "M3 15c0-4 3.6-7 8-7s8 3 8 7H3Zm14-3 3.5-2m-14.5 5v3m9-3v3M20 14.5l1.5.5",
    rabbit:
      "M9 4c-1 0-1.6 1.6-1.6 3.6S8 11 9 11m5-7c1 0 1.6 1.6 1.6 3.6S15 11 14 11M6 15a5.5 5.5 0 0 1 11 0c0 3-2.5 5-5.5 5S6 18 6 15Z",
    mic: "M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 0 0-7 0v6A3.5 3.5 0 0 0 12 15Zm-7-3.5a7 7 0 0 0 14 0M12 18.5V22",
    close: "M6 6l12 12M18 6 6 18",
    chev: "m6 9 6 6 6-6",
    arrow: "M19 12H5m6-6-6 6 6 6",
    arrowDown: "M12 5v14m-6-6 6 6 6-6",
    sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-15v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
    moon: "M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z",
    settings:
      "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7.4-2.5c.1-.3.1-.7.1-1s0-.7-.1-1l2-1.6-2-3.4-2.4 1a7 7 0 0 0-1.7-1l-.4-2.6h-4l-.4 2.6a7 7 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.6c-.1.3-.1.7-.1 1s0 .7.1 1l-2 1.6 2 3.4 2.4-1c.5.4 1.1.7 1.7 1l.4 2.6h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.4 1 2-3.4-2-1.6Z",
    menu: "M4 7h16M4 12h16M4 17h16",
    check: "m5 12.5 4.5 4.5L19 7.5",
    user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9a8 8 0 0 1 16 0",
    book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Zm0 16A2.5 2.5 0 0 1 6.5 19H20",
    globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-9-9h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
    spark:
      "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z",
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
    target:
      "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-5a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-3a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
    cap: "M2 9l10-5 10 5-10 5L2 9Zm5 3v5c0 1.5 2.2 3 5 3s5-1.5 5-3v-5",
    list: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
  };
function Z({ name: l, ...u }) {
  return l === "heartFill"
    ? a.jsx("svg", {
        viewBox: "0 0 24 24",
        fill: "currentColor",
        "aria-hidden": "true",
        ...u,
        children: a.jsx("path", { d: Qm.heart }),
      })
    : a.jsx("svg", {
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.9,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true",
        ...u,
        children: a.jsx("path", { d: Qm[l] }),
      });
}
function vy() {
  return a.jsxs("svg", {
    viewBox: "0 0 48 48",
    "aria-hidden": "true",
    children: [
      a.jsx("path", {
        fill: "#EA4335",
        d: "M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z",
      }),
      a.jsx("path", {
        fill: "#4285F4",
        d: "M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z",
      }),
      a.jsx("path", {
        fill: "#FBBC05",
        d: "M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z",
      }),
      a.jsx("path", {
        fill: "#34A853",
        d: "M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z",
      }),
    ],
  });
}
function Md({ className: l = "brand-mark" }) {
  return a.jsxs("svg", {
    className: l,
    viewBox: "0 0 64 64",
    fill: "none",
    "aria-hidden": "true",
    children: [
      a.jsxs("defs", {
        children: [
          a.jsxs("linearGradient", {
            id: "bm-bg",
            x1: "6",
            y1: "4",
            x2: "58",
            y2: "62",
            gradientUnits: "userSpaceOnUse",
            children: [
              a.jsx("stop", { stopColor: "#1DB894" }),
              a.jsx("stop", { offset: ".55", stopColor: "#0B6B5D" }),
              a.jsx("stop", { offset: "1", stopColor: "#053B34" }),
            ],
          }),
          a.jsxs("linearGradient", {
            id: "bm-gold",
            x1: "38",
            y1: "12",
            x2: "52",
            y2: "32",
            gradientUnits: "userSpaceOnUse",
            children: [
              a.jsx("stop", { stopColor: "#FFE7AE" }),
              a.jsx("stop", { offset: "1", stopColor: "#F0A63A" }),
            ],
          }),
        ],
      }),
      a.jsx("rect", { x: "2", y: "2", width: "60", height: "60", rx: "19", fill: "url(#bm-bg)" }),
      a.jsx("path", {
        d: "M22 17v23c0 3 2 5 5 5h13",
        stroke: "#fff",
        strokeWidth: "5.2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
      }),
      a.jsx("path", { d: "M44.5 15.5a8 8 0 1 0 5.2 13.9 6.4 6.4 0 1 1-5.2-13.9Z", fill: "url(#bm-gold)" }),
    ],
  });
}
const Xm = [
    { path: "home", label: "الرئيسية", icon: "🏠" },
    { path: "words", label: "الكلمات", icon: "📖" },
    { path: "verbs", label: "الأفعال", icon: "🏃" },
    { path: "phrases", label: "التعبيرات", icon: "💬" },
    { path: "grammar", label: "القواعد", icon: "🧩" },
    { path: "learning", label: "مركز التعلّم", icon: "🎓" },
  ],
  si = [
    { path: "translate", label: "الترجمة", icon: "🌐" },
    { path: "speech", label: "تدريب النطق", icon: "🎤" },
    { path: "saved", label: "مكتبتي", icon: "❤️" },
  ];
function wy({ page: l }) {
  const {
      settings: u,
      setSetting: h,
      user: d,
      openModal: y,
      saved: m,
      savedPhrases: k,
      savedRules: g,
      savedVerbs: b,
    } = Ae(),
    [p, f] = j.useState(!1),
    [T, z] = j.useState(!1),
    [v, D] = j.useState(!1),
    H = j.useRef(null),
    Q = m.size + k.size + g.size + b.length;
  return (
    j.useEffect(() => {
      const I = () => f(window.scrollY > 8);
      return (
        I(),
        window.addEventListener("scroll", I, { passive: !0 }),
        () => window.removeEventListener("scroll", I)
      );
    }, []),
    j.useEffect(() => z(!1), [l]),
    j.useEffect(() => {
      document.body.style.overflow = T ? "hidden" : "";
    }, [T]),
    j.useEffect(() => {
      if (!v) return;
      const I = (ne) => {
        H.current?.contains(ne.target) || D(!1);
      };
      return (document.addEventListener("mousedown", I), () => document.removeEventListener("mousedown", I));
    }, [v]),
    a.jsxs(a.Fragment, {
      children: [
        a.jsx("header", {
          className: `header ${p ? "scrolled" : ""}`,
          children: a.jsxs("div", {
            className: "container header-inner",
            children: [
              a.jsxs("a", {
                className: "brand",
                href: Xe("home"),
                "aria-label": "لُغتي — الرئيسية",
                children: [a.jsx(Md, {}), a.jsx("span", { children: "لُغتي" })],
              }),
              a.jsxs("nav", {
                className: "nav",
                "aria-label": "التنقل الرئيسي",
                children: [
                  Xm.map((I) =>
                    a.jsx(
                      "a",
                      {
                        href: Xe(I.path),
                        className: l === I.path ? "active" : "",
                        "aria-current": l === I.path ? "page" : void 0,
                        children: I.label,
                      },
                      I.path,
                    ),
                  ),
                  a.jsxs("div", {
                    style: { position: "relative" },
                    ref: H,
                    children: [
                      a.jsxs("button", {
                        className: `nav-more ${si.some((I) => I.path === l) ? "active" : ""}`,
                        onClick: () => D(!v),
                        "aria-expanded": v,
                        style: {
                          padding: ".5rem .8rem",
                          borderRadius: 12,
                          border: 0,
                          background: si.some((I) => I.path === l) ? "var(--accent-soft)" : "transparent",
                          color: si.some((I) => I.path === l) ? "var(--accent-text)" : "var(--ink-2)",
                          fontWeight: 600,
                          fontSize: ".94rem",
                          display: "inline-flex",
                          gap: ".3rem",
                          alignItems: "center",
                        },
                        children: [
                          "المزيد ",
                          a.jsx(Z, {
                            name: "chev",
                            style: {
                              width: 15,
                              height: 15,
                              transform: v ? "rotate(180deg)" : "none",
                              transition: "transform .3s",
                            },
                          }),
                        ],
                      }),
                      v &&
                        a.jsx("div", {
                          className: "dd-panel",
                          style: { width: 230, top: "calc(100% + 10px)" },
                          children: a.jsx("div", {
                            className: "dd-list",
                            children: si.map((I) =>
                              a.jsxs(
                                "a",
                                {
                                  href: Xe(I.path),
                                  className: `dd-item ${l === I.path ? "on" : ""}`,
                                  onClick: () => D(!1),
                                  children: [
                                    a.jsx("span", { className: "di", children: I.icon }),
                                    a.jsx("span", { className: "dt", children: I.label }),
                                    I.path === "saved" &&
                                      Q > 0 &&
                                      a.jsx("span", { className: "dn", children: Y(Q) }),
                                  ],
                                },
                                I.path,
                              ),
                            ),
                          }),
                        }),
                    ],
                  }),
                ],
              }),
              a.jsxs("div", {
                className: "header-actions",
                children: [
                  a.jsxs("a", {
                    className: "icon-btn",
                    href: Xe("saved"),
                    "aria-label": "مكتبتي",
                    title: "مكتبتي",
                    style: { position: "relative" },
                    children: [
                      a.jsx(Z, { name: "heart" }),
                      Q > 0 &&
                        a.jsx("span", {
                          style: {
                            position: "absolute",
                            top: -5,
                            insetInlineEnd: -5,
                            minWidth: 19,
                            height: 19,
                            borderRadius: 99,
                            background: "var(--accent)",
                            color: "var(--on-accent)",
                            fontSize: ".66rem",
                            fontWeight: 800,
                            display: "grid",
                            placeItems: "center",
                            padding: "0 4px",
                          },
                          children: Y(Q),
                        }),
                    ],
                  }),
                  a.jsxs("button", {
                    className: "icon-btn",
                    onClick: () => h("accent", u.accent === "US" ? "UK" : "US"),
                    "aria-label": `لهجة النطق الافتراضية: ${u.accent === "US" ? "أمريكية" : "بريطانية"} — اضغط للتبديل`,
                    title: `لهجة النطق: ${u.accent === "US" ? "أمريكية 🇺🇸" : "بريطانية 🇬🇧"} — اضغط للتبديل`,
                    style: {
                      fontSize: ".78rem",
                      fontWeight: 800,
                      fontFamily: "var(--font-en)",
                      width: "auto",
                      padding: "0 .7rem",
                      gap: ".3rem",
                      display: "inline-flex",
                      alignItems: "center",
                    },
                    children: [
                      a.jsx("span", { "aria-hidden": "true", children: u.accent === "US" ? "🇺🇸" : "🇬🇧" }),
                      u.accent,
                    ],
                  }),
                  a.jsx("button", {
                    className: "icon-btn",
                    onClick: () => h("dark", !u.dark),
                    "aria-label": u.dark ? "الوضع النهاري" : "الوضع الليلي",
                    title: u.dark ? "الوضع النهاري" : "الوضع الليلي",
                    children: a.jsx(Z, { name: u.dark ? "sun" : "moon" }),
                  }),
                  a.jsx("button", {
                    className: "icon-btn",
                    onClick: () => y({ kind: "settings" }),
                    "aria-label": "الإعدادات",
                    title: "الإعدادات",
                    children: a.jsx(Z, { name: "settings" }),
                  }),
                  a.jsxs("button", {
                    className: "acct-btn",
                    onClick: () => y({ kind: "account" }),
                    "aria-label": "الحساب",
                    children: [
                      a.jsx("span", {
                        className: "avatar",
                        children: d?.picture
                          ? a.jsx("img", { src: d.picture, alt: "", referrerPolicy: "no-referrer" })
                          : d && d.provider === "Google"
                            ? "G"
                            : "👤",
                      }),
                      a.jsx("span", { className: "nm", children: d ? d.name : "حسابي" }),
                    ],
                  }),
                  a.jsx("button", {
                    className: "icon-btn burger",
                    onClick: () => z(!T),
                    "aria-label": "القائمة",
                    "aria-expanded": T,
                    children: a.jsx(Z, { name: T ? "close" : "menu" }),
                  }),
                ],
              }),
            ],
          }),
        }),
        T &&
          a.jsx("div", {
            className: "drawer",
            children: [...Xm, ...si].map((I) =>
              a.jsxs(
                "a",
                {
                  href: Xe(I.path),
                  className: l === I.path ? "active" : "",
                  children: [a.jsx("b", { children: I.icon }), I.label],
                },
                I.path,
              ),
            ),
          }),
      ],
    })
  );
}
function zy() {
  return a.jsx("footer", {
    className: "footer",
    children: a.jsxs("div", {
      className: "container",
      children: [
        a.jsxs("div", {
          className: "footer-main",
          children: [
            a.jsxs("div", {
              children: [
                a.jsxs("a", {
                  className: "brand",
                  href: Xe("home"),
                  children: [a.jsx(Md, {}), a.jsx("span", { children: "لُغتي" })],
                }),
                a.jsx("p", {
                  className: "muted",
                  style: { marginTop: ".9rem", maxWidth: 340 },
                  children:
                    "قاموس عربي–إنجليزي ومساحة تعلّم متكاملة: المعنى في سياقه، والنطق المسموع، والتدريب بالمايك.",
                }),
              ],
            }),
            a.jsxs("div", {
              children: [
                a.jsx("h4", { children: "تعلّم" }),
                a.jsxs("div", {
                  className: "footer-links",
                  children: [
                    a.jsx("a", { href: Xe("words"), children: "الكلمات" }),
                    a.jsx("a", { href: Xe("verbs"), children: "الأفعال" }),
                    a.jsx("a", { href: Xe("phrases"), children: "التعبيرات" }),
                    a.jsx("a", { href: Xe("grammar"), children: "القواعد" }),
                  ],
                }),
              ],
            }),
            a.jsxs("div", {
              children: [
                a.jsx("h4", { children: "أدوات" }),
                a.jsxs("div", {
                  className: "footer-links",
                  children: [
                    a.jsx("a", { href: Xe("learning"), children: "مركز التعلّم و PTE" }),
                    a.jsx("a", { href: Xe("translate"), children: "الترجمة" }),
                    a.jsx("a", { href: Xe("speech"), children: "تدريب النطق" }),
                    a.jsx("a", { href: Xe("saved"), children: "مكتبتي" }),
                  ],
                }),
              ],
            }),
          ],
        }),
        a.jsx("div", {
          className: "footer-bottom",
          children: a.jsxs("p", {
            className: "signature",
            lang: "ar",
            children: [
              a.jsx("span", { className: "gem", "aria-hidden": "true", children: "✦" }),
              a.jsx("span", { className: "txt", children: "صنع بإحسان في المدينة المنورة 2027" }),
              a.jsx("span", { className: "gem", "aria-hidden": "true", children: "✦" }),
            ],
          }),
        }),
      ],
    }),
  });
}
function xy() {
  const [l, u] = j.useState(0);
  j.useEffect(() => {
    const d = () => {
      const y = document.documentElement;
      u(Math.min(1, window.scrollY / Math.max(1, y.scrollHeight - y.clientHeight)));
    };
    return (
      d(),
      window.addEventListener("scroll", d, { passive: !0 }),
      () => window.removeEventListener("scroll", d)
    );
  }, []);
  const h = 2 * Math.PI * 22;
  return a.jsxs("button", {
    className: `to-top ${l < 0.06 ? "hide" : ""}`,
    "aria-label": "للأعلى",
    onClick: () => window.scrollTo({ top: 0, behavior: "smooth" }),
    children: [
      a.jsx("svg", {
        className: "pr",
        viewBox: "0 0 48 48",
        children: a.jsx("circle", {
          cx: "24",
          cy: "24",
          r: "22",
          strokeDasharray: h,
          strokeDashoffset: h * (1 - l),
        }),
      }),
      a.jsx(Z, { name: "up", style: { width: 20, height: 20 } }),
    ],
  });
}
const Ty =
    'a, button, [role="button"], summary, label, select, .card.hover, .switch, .chip, .level, .route, .word-pick',
  $m = 'input:not([type="checkbox"]):not([type="number"]), textarea, [contenteditable="true"]';
function Sy() {
  const { settings: l } = Ae(),
    u = l.cursor && typeof window < "u" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  return (
    j.useEffect(() => {
      const h = document.documentElement;
      if (!u) {
        h.classList.remove("has-cursor", "cur-on");
        return;
      }
      const d = document.querySelector(".cur-dot"),
        y = document.querySelector(".cur-ring");
      if (!d || !y) return;
      h.classList.add("has-cursor");
      const m =
        h.classList.contains("reduce-motion") ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let k = -100,
        g = -100,
        b = -100,
        p = -100,
        f = 0,
        T = !1;
      const z = () => {
        ((b += (k - b) * (m ? 1 : 0.2)),
          (p += (g - p) * (m ? 1 : 0.2)),
          (d.style.transform = `translate3d(${k}px,${g}px,0)`),
          (y.style.transform = `translate3d(${b}px,${p}px,0)`),
          (f = requestAnimationFrame(z)));
      };
      f = requestAnimationFrame(z);
      const v = (G, C) => h.classList.toggle(G, C),
        D = (G) => {
          if (G.pointerType === "touch") return;
          ((k = G.clientX), (g = G.clientY), T || ((T = !0), (b = k), (p = g), v("cur-on", !0)));
          const C = G.target;
          if (C && C.closest) {
            (v("cur-text", !!C.closest($m)), v("cur-hover", !C.closest($m) && !!C.closest(Ty)));
            const N = C.closest(".card.hover");
            if (N) {
              const O = N.getBoundingClientRect();
              (N.style.setProperty("--mx", `${G.clientX - O.left}px`),
                N.style.setProperty("--my", `${G.clientY - O.top}px`));
            }
          }
        },
        H = (G) => {
          v("cur-down", !0);
          const C = document.createElement("span");
          ((C.className = "cur-burst"),
            (C.style.left = G.clientX + "px"),
            (C.style.top = G.clientY + "px"),
            document.body.appendChild(C),
            setTimeout(() => C.remove(), 650));
          const N = G.target?.closest?.(".btn, .icon-btn");
          if (N && !m) {
            const O = N.getBoundingClientRect(),
              F = Math.max(O.width, O.height),
              J = document.createElement("span");
            ((J.className = "ripple"),
              (J.style.cssText = `width:${F}px;height:${F}px;left:${G.clientX - O.left - F / 2}px;top:${G.clientY - O.top - F / 2}px`),
              N.appendChild(J),
              setTimeout(() => J.remove(), 650));
          }
        },
        Q = () => v("cur-down", !1),
        I = () => v("cur-on", !1),
        ne = () => T && v("cur-on", !0);
      return (
        window.addEventListener("pointermove", D, { passive: !0 }),
        window.addEventListener("pointerdown", H, { passive: !0 }),
        window.addEventListener("pointerup", Q, { passive: !0 }),
        document.addEventListener("mouseleave", I),
        document.addEventListener("mouseenter", ne),
        () => {
          (cancelAnimationFrame(f),
            window.removeEventListener("pointermove", D),
            window.removeEventListener("pointerdown", H),
            window.removeEventListener("pointerup", Q),
            document.removeEventListener("mouseleave", I),
            document.removeEventListener("mouseenter", ne),
            h.classList.remove("has-cursor", "cur-on", "cur-hover", "cur-down", "cur-text"));
        }
      );
    }, [u]),
    a.jsxs(a.Fragment, {
      children: [
        a.jsx("div", { className: "cur-ring", "aria-hidden": "true" }),
        a.jsx("div", { className: "cur-dot", "aria-hidden": "true" }),
      ],
    })
  );
}
const Ay = RAW_Ay,
  Iy = RAW_Iy,
  jy = RAW_jy,
  Cy = RAW_Cy,
  Py = RAW_Py,
  My = RAW_My,
  By = RAW_By,
  Dy = RAW_Dy,
  Ey = RAW_Ey,
  Ry = `const verbsSection = [];
`,
  qy = RAW_qy,
  Hy = RAW_Hy,
  Wy = RAW_Wy,
  Ky = [Ay, Iy, jy, Cy, Py, My, By, Dy, Ey, Ry, qy, Hy, Wy],
  Ly = `
;return {baseCategories, extraCategories, moreCategories, extraWordsByCategory,
  words10kByCategory: (typeof words10kByCategory !== 'undefined' ? words10kByCategory : {}),
  phrasebook, morePhrasebook, phrasebook2: (typeof phrasebook2 !== 'undefined' ? phrasebook2 : []),
  grammarSections, verbsData};`,
  Bd = {},
  Jt = new Function(
    "window",
    Ky.join(`
;
`) + Ly,
  )(Bd),
  ep = Bd.LUGHATY_SENSES || { words: {}, verbs: {} },
  vd = Bd.LUGHATY_ALTERNATIVES || { words: {}, verbs: {}, phrases: {} },
  Vs = (l, u) => {
    const h = u === "verb" ? ep.verbs : ep.words;
    return (h && h[String(l || "").toLowerCase()]) || [];
  },
  pp = (l, u) => {
    const h = u === "verb" ? vd.verbs : u === "phrase" ? vd.phrases : vd.words;
    return (
      (h &&
        h[
          String(l || "")
            .trim()
            .toLowerCase()
        ]) ||
      []
    ).map((y) =>
      typeof y == "string" ? { terms: [y], context: "" } : { terms: y.terms || [], context: y.context || "" },
    );
  },
  Zt = [...Jt.baseCategories, ...(Jt.extraCategories || []), ...(Jt.moreCategories || [])];
Object.entries(Jt.extraWordsByCategory || {}).forEach(([l, u]) => {
  const h = Zt.find((d) => d.id === l);
  h &&
    (h.words =
      h.words +
      `
` +
      u);
});
Object.entries(Jt.words10kByCategory || {}).forEach(([l, u]) => {
  const h = Zt.find((d) => d.id === l);
  h &&
    (h.words =
      h.words +
      `
` +
      u);
});
Zt.forEach((l) => {
  const u = new Set();
  ((l.wordList = []),
    l.words
      .split(
        `
`,
      )
      .filter(Boolean)
      .forEach((h, d) => {
        const [y, m, k, g, b, p] = h.split("|");
        if (!y) return;
        const f = y.trim().toLowerCase();
        u.has(f) ||
          (u.add(f),
          l.wordList.push({
            id: l.id + "-" + d,
            en: y,
            ar: m,
            pron: k,
            emoji: g,
            example: b,
            exampleAr: p,
            category: l,
          }));
      }));
});
const Nt = Zt.flatMap((l) => l.wordList),
  Gy = new Map(Nt.map((l) => [l.id, l])),
  Us = (l) => Gy.get(l),
  ui = [...Jt.phrasebook, ...Jt.morePhrasebook, ...(Jt.phrasebook2 || [])].reduce(
    (l, u) => (l.some((h) => h.id === u.id) || l.push(u), l),
    [],
  ),
  Vn = ui.flatMap((l) =>
    l.phrases
      .split(
        `
`,
      )
      .filter(Boolean)
      .map((u, h) => {
        const [d, y] = u.split("|");
        return { id: l.id + "-" + h, en: d, ar: y, category: l };
      }),
  ),
  Fy = new Map(Vn.map((l) => [l.id, l])),
  gp = (l) => Fy.get(l),
  di = Jt.grammarSections,
  _s = di.flatMap((l) => l.items.map((u, h) => ({ ...u, id: l.id + "-" + h, section: l }))),
  Oy = new Map(_s.map((l) => [l.id, l])),
  fp = (l) => Oy.get(l),
  Gs = Jt.verbsData || {},
  Nn = Object.entries(Gs).flatMap(([l, u]) =>
    u.items.map((h) => ({ ...h, cat: l, catAr: u.ar, icon: u.icon })),
  ),
  yp = (l) =>
    String(l ?? "")
      .toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[\u200c\u200d\u200e\u200f]/g, "")
      .replace(/[-_\u2010-\u2015]/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  bp = (l) => {
    const u = yp(l),
      h = new Set([u]),
      d = u
        .split(" ")
        .map((m) => (m.length > 3 && m.startsWith("ال") ? m.slice(2) : m))
        .join(" ");
    h.add(d);
    const y = u
      .split(" ")
      .map((m) => (m.length > 3 && m.endsWith("s") && !m.endsWith("ss") ? m.slice(0, -1) : m))
      .join(" ");
    return (h.add(y), h.add(d.replace(/ /g, "")), h.add(y.replace(/ /g, "")), [...h].filter(Boolean));
  },
  wd = new Map(),
  Ny = (l) => {
    const u = String(l ?? "");
    let h = wd.get(u);
    return h || ((h = bp(u)), wd.size < 2e4 && wd.set(u, h), h);
  },
  Dd = (l) => {
    const u = bp(l);
    return yp(l)
      ? (...h) => {
          const d = new Set();
          h.forEach((m) => Ny(m).forEach((k) => d.add(k)));
          const y = [...d];
          return u.some((m) => y.some((k) => k.includes(m)));
        }
      : (...h) => !0;
  },
  gt = {
    words: Nt.length,
    categories: Zt.length,
    phrases: Vn.length,
    rules: _s.length,
    verbs: Nn.length,
    phraseGroups: ui.length,
  },
  Yy = {
    "Subject + V1 / V1+s":
      "الفاعل + الفعل في صورته الأساسية؛ ونضيف s للفعل مع he / she / it في المضارع البسيط.",
    "Subject + am/is/are + V-ing":
      "الفاعل + am أو is أو are حسب الفاعل + الفعل مضافاً إليه ing؛ للتعبير عن حدث مستمر.",
    "Subject + have/has + V3": "الفاعل + have أو has حسب الفاعل + التصريف الثالث للفعل.",
    "Subject + have/has been + V-ing":
      "الفاعل + have أو has + been + الفعل مضافاً إليه ing؛ لفعل بدأ سابقاً وما زال مستمراً.",
    "Subject + V2 (ed / irregular)":
      "الفاعل + التصريف الثاني للفعل: نضيف ed للفعل المنتظم أو نستخدم شكله الشاذ.",
    "Subject + was/were + V-ing":
      "الفاعل + was أو were حسب الفاعل + الفعل مضافاً إليه ing؛ لحدث كان مستمراً في الماضي.",
    "Subject + had + V3": "الفاعل + had + التصريف الثالث؛ لحدث وقع قبل حدث ماضٍ آخر.",
    "Subject + had been + V-ing": "الفاعل + had been + الفعل مضافاً إليه ing؛ لفعل استمر قبل نقطة ماضية.",
    "Subject + will + V(base)": "الفاعل + will + الفعل في المصدر دون to؛ للتعبير عن المستقبل.",
    "Subject + am/is/are + going to + V(base)":
      "الفاعل + am أو is أو are + going to + الفعل في المصدر؛ لنية أو خطة مستقبلية.",
    "Subject + will be + V-ing": "الفاعل + will be + الفعل مضافاً إليه ing؛ لحدث سيكون جارياً في وقت مستقبلي.",
    "Subject + will have + V3": "الفاعل + will have + التصريف الثالث؛ لحدث سيكتمل قبل وقت مستقبلي.",
    "object + be + V3 (+ by agent)":
      "المفعول به + تصريف be المناسب + التصريف الثالث؛ ويمكن إضافة الفاعل بعد by.",
    "If + present, present": "إذا جاء فعل الشرط في المضارع، يأتي جواب الشرط في المضارع أيضاً؛ للحقائق العامة.",
    "If + present, will + V":
      "إذا جاء فعل الشرط في المضارع، نستخدم will مع المصدر في جواب الشرط؛ لاحتمال مستقبلي.",
    "If + past simple, would + V":
      "إذا جاء فعل الشرط في الماضي البسيط، نستخدم would مع المصدر في جواب الشرط؛ لافتراض غير واقعي.",
    "If + had + V3, would have + V3":
      "إذا جاء الشرط بـ had والتصريف الثالث، يأتي الجواب بـ would have والتصريف الثالث؛ لافتراض ماضٍ لم يحدث.",
    "Subject + Verb + Object + Manner + Place + Time":
      "ترتيب الجملة: فاعل + فعل + مفعول به + كيفية الفعل + المكان + الزمان.",
    "Aux + Subject + Verb (?) · Wh- + Aux + Subject + Verb":
      "السؤال: أداة مساعدة + فاعل + فعل؟ أو أداة استفهام + أداة مساعدة + فاعل + فعل.",
    "V + V-ing · V + to + V": "بعض الأفعال يأتي بعدها فعل منتهٍ بـ ing، وأفعال أخرى يأتي بعدها to ثم المصدر.",
    "person · place · thing · idea": "الاسم: كلمة تدل على شخص أو مكان أو شيء أو فكرة.",
    "I · you · he · she · it · we · they": "الضمائر: أنا، أنت، هو، هي، هو/هي لغير العاقل، نحن، هم.",
    "action (run) · state (know) · auxiliary (be, do, have)":
      "الفعل قد يدل على حركة، أو حالة، أو يعمل فعلاً مساعداً مثل be وdo وhave.",
    "before noun · after be/seem/look": "تأتي الصفة غالباً قبل الاسم، أو بعد أفعال الربط مثل be وseem وlook.",
    "quickly · very · always · here · yesterday":
      "الظرف يوضح كيفية الفعل أو درجته أو تكراره أو مكانه أو زمنه.",
    "in · on · at · to · with · for · by":
      "حروف جر شائعة: في، على، عند، إلى، مع، من أجل، بواسطة؛ ويحدد السياق الاختيار.",
    "and · but · because · although · so": "روابط بمعنى: و، لكن، لأن، رغم أن، لذلك.",
    "a/an + countable singular · the + known / unique":
      "نستخدم a أو an مع اسم مفرد معدود غير محدد، وthe مع المعروف أو الفريد.",
    "+s · +es · irregular (child → children)":
      "الجمع غالباً بإضافة s أو es، وبعض الأسماء لها جمع شاذ مثل child تصبح children.",
    "much + uncountable · many + countable": "much مع الاسم غير المعدود، وmany مع الاسم المعدود الجمع.",
    "'s for people · of for things": "نستخدم ’s غالباً للملكية مع الأشخاص، وof كثيراً مع الأشياء.",
    "some / any / few / little / a lot of":
      "محددات كمية: some بعض، any أيّ/بعض في السؤال والنفي، few للقليل المعدود، little للقليل غير المعدود، وa lot of للكثير.",
    "my/your/his · this/that/these/those":
      "صفات ملكية مثل my وyour وhis، وأسماء إشارة مثل this وthat وthese وthose.",
    "adj + er + than · more + adj + than":
      "للمقارنة: صفة قصيرة + er + than، أو more قبل الصفة الأطول + than.",
    "the + adj + est · the most + adj": "للتفضيل: the + صفة قصيرة + est، أو the most قبل الصفة الأطول.",
    "opinion + size + age + shape + color + origin + material":
      "ترتيب الصفات عادةً: رأي، حجم، عمر، شكل، لون، منشأ، ثم مادة.",
    "always > usually > often > sometimes > rarely > never":
      "ترتيب ظروف التكرار من الأكثر إلى الأقل: دائماً، عادةً، غالباً، أحياناً، نادراً، أبداً.",
    "too + adj · adj + enough · very + adj":
      "too قبل الصفة للمبالغة، enough بعدها للدلالة على الكفاية، وvery قبلها للتأكيد.",
    "so + adj · such + (a/an) + noun": "so يأتي قبل الصفة، وsuch قبل الاسم أو (a/an + صفة + اسم).",
    "can + V(base) · could for past/polite":
      "can + مصدر للتعبير عن القدرة أو الإمكان؛ وcould للماضي أو الطلب المهذب.",
    "may / might + V(base)": "may أو might + مصدر للتعبير عن الاحتمال.",
    "must + V · have to + V": "must أو have to + مصدر للتعبير عن الإلزام.",
    "should + V · ought to + V": "should أو ought to + مصدر للنصيحة أو ما ينبغي فعله.",
    "would + V · used to + V":
      "would + مصدر لعادة ماضية في سياق مناسب، وused to + مصدر لعادة أو حالة سابقة انتهت.",
    "If + past simple, would + V": "ماضٍ بسيط في جملة الشرط، ثم would + المصدر في النتيجة الافتراضية.",
    "He said (that) + back-shifted tense": "في الكلام المنقول قد يرجع زمن الفعل خطوة إلى الماضي بعد said.",
    "at + time · on + day/date · in + month/year/season":
      "نستخدم at مع الساعة، وon مع اليوم أو التاريخ، وin مع الشهر أو السنة أو الفصل.",
    "in (inside) · on (surface) · at (point)": "in للداخل، وon لسطح، وat لنقطة أو موقع محدد.",
    "to · into · onto · through · across · along":
      "حروف اتجاه وحركة: إلى، إلى داخل، إلى فوق سطح، عبر الداخل، من جانب لآخر، على امتداد.",
    "verb/adj + fixed preposition": "بعض الأفعال والصفات ترتبط بحرف جر ثابت؛ احفظ التركيب كاملاً.",
    "not after aux · do not + V": "ضع not بعد الفعل المساعد؛ ومع do not استخدم الفعل في المصدر.",
    "positive statement + negative tag (and vice versa)":
      "جملة مثبتة يتبعها سؤال تأكيدي منفي، أو جملة منفية يتبعها سؤال تأكيدي مثبت.",
    "noun + who/which/that/whose/where":
      "اسم + أداة وصل مناسبة: who للأشخاص، which للأشياء، that لكليهما غالباً، whose للملكية، where للمكان.",
    "however · therefore · although · besides · in addition":
      "روابط للانتقال والتباين والنتيجة والإضافة: مع ذلك، لذلك، رغم أن، بالإضافة، علاوة على ذلك.",
    "for + duration · since + point in time": "for مع مدة زمنية، وsince مع نقطة بداية محددة.",
    "Wow! · Oh no! · Great! · Oops!":
      "أمثلة على التعجب: يا للروعة!، أوه لا!، رائع!، عفواً/أوبس! وتُستخدم للتعبير عن المشاعر.",
    "'s for people · of for things":
      "نستخدم ’s غالباً لملكية الأشخاص، مثل Sara’s book، وof كثيراً لملكية الأشياء أو العلاقة بينها.",
    "✗ I student → ✓ I am a student":
      "الخطأ: I student؛ والصحيح: I am a student. نحتاج الفعل be قبل الاسم في هذه الجملة.",
    "✗ He have → ✓ He has": "الخطأ: He have؛ والصحيح: He has. نستخدم has مع he وshe وit في المضارع البسيط.",
    "✗ I don't know nothing → ✓ I don't know anything":
      "في الإنجليزية القياسية نتجنب النفي المزدوج: نقول I don't know anything، لا I don't know nothing.",
    "✗ depend of → ✓ depend on": "التركيب الصحيح هو depend on، أي يعتمد على؛ وليس depend of.",
    "say something · tell somebody something":
      "say يتبعه الكلام المنقول غالباً، أما tell فيأتي بعده الشخص الذي نخبره: tell someone something.",
    "✗ He drives careful → ✓ He drives carefully":
      "الخطأ: He drives careful؛ والصحيح: He drives carefully. نستخدم الظرف carefully لوصف طريقة القيادة.",
    "make a decision · do homework":
      "نقول make a decision بمعنى يتخذ قراراً، وdo homework بمعنى يؤدي/يعمل الواجب.",
    "✗ informations → ✓ information":
      "information اسم غير معدود؛ لا نضيف إليه s للجمع، ونقول some information أو a piece of information.",
    "✗ Where you are going? → ✓ Where are you going?":
      "في السؤال نضع الفعل المساعد قبل الفاعل: Where are you going?",
  };
function kp(l) {
  const u = Yy[l];
  if (u) return u;
  const h = [
    ["V1+s", "الفعل الأساسي مع s للغائب المفرد"],
    ["am/is/are", "am أو is أو are حسب الفاعل"],
    ["was/were", "was أو were حسب الفاعل"],
    ["have/has", "have أو has حسب الفاعل"],
    ["V(base)", "الفعل في المصدر دون to"],
    ["V-ing", "الفعل مضافاً إليه ing"],
    ["V3", "التصريف الثالث للفعل"],
    ["V2", "التصريف الثاني للفعل"],
    ["Subject", "الفاعل"],
    ["Object", "المفعول به"],
    ["Aux", "الفعل المساعد"],
    ["adj", "صفة"],
    ["noun", "اسم"],
    ["verb", "فعل"],
    ["present", "المضارع"],
    ["past simple", "الماضي البسيط"],
    ["irregular", "شاذ"],
    ["countable", "معدود"],
    ["uncountable", "غير معدود"],
    ["duration", "مدة زمنية"],
    ["point in time", "نقطة زمنية"],
    ["by agent", "بواسطة الفاعل"],
  ];
  let d = String(l);
  return (
    h.forEach(([y, m]) => {
      d = d.replace(new RegExp(y.replace(/[.*+?^${}()|[\]\\]/g, "$&"), "gi"), m);
    }),
    (d = d
      .replace(/\s+\+\s+/g, " ثم ")
      .replace(/\s+\/\s+/g, " أو ")
      .replace(/\s+·\s+/g, "، ")
      .replace(/→/g, " تصبح ")
      .replace(/\bIf\b/g, "إذا")
      .replace(/\bthan\b/gi, "من")
      .replace(/\bfor\b/gi, "لمدة")
      .replace(/\bto\b/gi, "إلى")),
    `المعنى بالعربي: ${d}.`
  );
}
const tp = {
    im: "i am",
    dont: "do not",
    cant: "cannot",
    its: "it is",
    thats: "that is",
    "i'm": "i am",
    "can't": "cannot",
    "don't": "do not",
    "it's": "it is",
    "that's": "that is",
    "you're": "you are",
    "we're": "we are",
    "they're": "they are",
    "isn't": "is not",
    "aren't": "are not",
    "wasn't": "was not",
  },
  Vy = (l) =>
    String(l || "")
      .toLowerCase()
      .replace(/[’‘`´]/g, "'")
      .replace(/[^\w'\s\u0600-\u06FF]/g, " ")
      .replace(/'/g, "")
      .replace(/\s+/g, " ")
      .trim(),
  np = (l) =>
    Vy(l)
      .split(" ")
      .filter(Boolean)
      .map((u) => (tp[u] ? tp[u] : u))
      .join(" ")
      .split(" ")
      .filter(Boolean);
function Uy(l, u) {
  const h = l.length,
    d = u.length,
    y = Array.from({ length: h + 1 }, (m, k) => [k, ...Array(d).fill(0)]);
  for (let m = 1; m <= d; m++) y[0][m] = m;
  for (let m = 1; m <= h; m++)
    for (let k = 1; k <= d; k++)
      y[m][k] = Math.min(y[m - 1][k] + 1, y[m][k - 1] + 1, y[m - 1][k - 1] + (l[m - 1] === u[k - 1] ? 0 : 1));
  return y[h][d];
}
function _y(l, u) {
  const h = np(l),
    d = np(u);
  if (!d.length) return { pct: 0, words: [], verdict: "لم ألتقط كلاماً — اقترب من المايك وأعد المحاولة" };
  const y = new Array(d.length).fill(!1),
    m = h.map((T) => {
      let z = -1,
        v = -1;
      d.forEach((H, Q) => {
        if (y[Q]) return;
        const I = Math.max(T.length, H.length),
          ne = I ? 1 - Uy(T, H) / I : 0;
        ne > v && ((v = ne), (z = Q));
      });
      const D = v >= 0.72;
      return (z >= 0 && (y[z] = !0), { w: T, ok: D, sim: Math.max(0, v) });
    }),
    k = m.filter((T) => T.ok).length,
    g = d.filter((T, z) => !y[z]).length,
    b = k / Math.max(m.length, 1),
    p = Math.max(0, Math.min(100, Math.round(b * 100 - Math.min(g, 6) * 2)));
  let f;
  return (
    p >= 92
      ? (f = "نطق ممتاز — كأنك متحدث أصلي!")
      : p >= 78
        ? (f = "جيد جداً — انتبه لبعض الأصوات فقط")
        : p >= 55
          ? (f = "مقبول — أعِد المحاولة ببطء أكبر")
          : (f = "قريب — اسمع النطق العادي أولاً ثم أعد القراءة"),
    { pct: p, words: m, verdict: f }
  );
}
function gr() {
  const { settings: l, toast: u } = Ae();
  return j.useCallback(
    (h, d = {}) => {
      if (!py) {
        u("ميزة النطق غير متاحة في هذا المتصفح");
        return;
      }
      const y = Pd();
      if (d.sid && y.sid === d.sid && (y.playing || y.pending)) {
        mi();
        return;
      }
      yy(h, {
        sid: d.sid,
        accent: d.accent || l.accent,
        speed: d.speed || l.speed,
        rate: d.rate,
        lang: d.lang,
      });
    },
    [l.accent, l.speed, u],
  );
}
function Jy(l) {
  return j.useSyncExternalStore(
    cp,
    () => {
      const u = Pd();
      return u.sid === l && (u.playing || u.pending);
    },
    () => !1,
  );
}
const We = j.memo(function ({ text: u, sid: h, as: d, className: y, lang: m = "en", dir: k = "ltr" }) {
  const g = d || "span",
    b = j.useRef(null),
    p = j.useMemo(() => {
      const f = hp(u),
        T = [];
      let z = 0;
      return (
        f.forEach((v, D) => {
          (v.start > z && T.push({ t: u.slice(z, v.start), i: -1 }),
            T.push({ t: v.text, i: D }),
            (z = v.end));
        }),
        z < u.length && T.push({ t: u.slice(z), i: -1 }),
        T
      );
    }, [u]);
  return (
    j.useEffect(() => {
      if (!h || !b.current) return;
      const f = b.current,
        T = Array.from(f.querySelectorAll("[data-i]"));
      let z = -1;
      const v = () => {
        const H = Pd(),
          Q = H.sid === h ? H.index : -1;
        Q !== z &&
          (z >= 0 && T[z]?.classList.remove("on"),
          Q >= 0 && T[Q]?.classList.add("on"),
          (z = Q),
          (f.dataset.speaking = H.sid === h ? "1" : "0"));
      };
      v();
      const D = cp(v);
      return () => {
        (D(), z >= 0 && T[z]?.classList.remove("on"));
      };
    }, [h, p]),
    a.jsx(g, {
      ref: b,
      className: `speakable ${y || ""}`,
      lang: m,
      dir: k,
      children: p.map((f, T) =>
        f.i >= 0 ? a.jsx("span", { "data-i": f.i, className: "tok", children: f.t }, T) : f.t,
      ),
    })
  );
});
function Zy() {
  return a.jsxs("span", {
    className: "eq",
    "aria-hidden": "true",
    children: [a.jsx("i", {}), a.jsx("i", {}), a.jsx("i", {}), a.jsx("i", {})],
  });
}
function re({
  text: l,
  sid: u,
  accent: h,
  speed: d,
  variant: y = "mini",
  label: m,
  icon: k = "speaker",
  title: g,
  flag: b,
  stop: p,
  lang: f,
}) {
  const T = gr(),
    { settings: S } = Ae(),
    z = Jy(u),
    pf = () => prefetchTts(l, { accent: h || S.accent, speed: d || S.speed, lang: f }),
    v =
      y === "round"
        ? `round primary ${z ? "playing" : ""}`
        : y === "pill"
          ? `pill-btn ${z ? "playing" : ""}`
          : `mini ${z ? "playing" : ""} ${m ? "txt" : ""}`;
  return a.jsxs("button", {
    type: "button",
    className: v,
    title: g || (d ? oa[d].hint : "استمع للنطق"),
    "aria-label": g || "استمع للنطق",
    "aria-pressed": z,
    onPointerEnter: pf,
    onFocus: pf,
    onTouchStart: pf,
    onClick: (D) => {
      (D.stopPropagation(), T(l, { sid: u, accent: h, speed: d, lang: f }));
    },
    "data-stop": p,
    children: [
      b && a.jsx("span", { "aria-hidden": "true", children: b }),
      z ? a.jsx(Zy, {}) : a.jsx(Z, { name: k }),
      m,
    ],
  });
}
function da({ word: l, kind: u, ar: h, example: d }) {
  return a.jsx(F.SenseBlock, { word: l, kind: u, ar: h, example: d });
}
function Ed({ items: l, value: u, onChange: h, label: d, placeholder: y = "ابحث…", footer: m }) {
  const [k, g] = j.useState(!1),
    [b, p] = j.useState(""),
    f = j.useRef(null),
    T = l.find((v) => v.id === u) || l[0];
  j.useEffect(() => {
    if (!k) return;
    const v = (H) => {
        f.current?.contains(H.target) || g(!1);
      },
      D = (H) => {
        H.key === "Escape" && g(!1);
      };
    return (
      document.addEventListener("mousedown", v),
      document.addEventListener("keydown", D),
      () => {
        (document.removeEventListener("mousedown", v), document.removeEventListener("keydown", D));
      }
    );
  }, [k]);
  const z = j.useMemo(() => {
    const v = b.trim().toLowerCase();
    return v ? l.filter((D) => (D.title + " " + (D.sub || "") + " " + D.id).toLowerCase().includes(v)) : l;
  }, [l, b]);
  return a.jsxs("div", {
    className: "dd",
    ref: f,
    children: [
      a.jsxs("button", {
        type: "button",
        className: "dd-trigger",
        "aria-expanded": k,
        "aria-haspopup": "listbox",
        "aria-label": d,
        onClick: () => {
          (g(!k), p(""));
        },
        children: [
          a.jsx("span", { style: { fontSize: "1.5rem" }, children: T?.icon }),
          a.jsxs("span", {
            className: "t",
            children: [a.jsx("b", { children: T?.title }), a.jsx("small", { children: T?.sub || d })],
          }),
          T?.count && a.jsx("span", { className: "tag", children: T.count }),
          a.jsx(Z, { name: "chev", className: "chev" }),
        ],
      }),
      k &&
        a.jsxs("div", {
          className: "dd-panel",
          role: "listbox",
          children: [
            a.jsxs("label", {
              className: "field",
              children: [
                a.jsx(Z, { name: "search" }),
                a.jsx("input", {
                  autoFocus: !0,
                  value: b,
                  onChange: (v) => p(v.target.value),
                  placeholder: y,
                  "aria-label": y,
                }),
              ],
            }),
            a.jsxs("div", {
              className: "dd-list",
              children: [
                z.map((v) =>
                  a.jsxs(
                    "button",
                    {
                      type: "button",
                      role: "option",
                      "aria-selected": v.id === u,
                      className: `dd-item ${v.id === u ? "on" : ""}`,
                      onClick: () => {
                        (h(v.id), g(!1));
                      },
                      children: [
                        a.jsx("span", { className: "di", children: v.icon }),
                        a.jsxs("span", {
                          className: "dt",
                          children: [v.title, v.sub && a.jsx("small", { children: v.sub })],
                        }),
                        v.count && a.jsx("span", { className: "dn", children: v.count }),
                        v.id === u && a.jsx(Z, { name: "check", style: { width: 18, height: 18 } }),
                      ],
                    },
                    v.id,
                  ),
                ),
                !z.length &&
                  a.jsx("div", {
                    className: "empty",
                    style: { padding: "1.5rem" },
                    children: "لم نعثر على نتيجة",
                  }),
              ],
            }),
            m &&
              a.jsx("div", {
                className: "muted",
                style: { fontSize: ".78rem", padding: ".6rem .6rem .2rem", fontWeight: 600 },
                children: m,
              }),
          ],
        }),
    ],
  });
}
const vp = "lughaty-progress",
  wp = () => {
    try {
      return JSON.parse(localStorage.getItem(vp) || "{}");
    } catch {
      return {};
    }
  },
  Qy = (l) => wp()[l]?.num || 0,
  Rd = (l, u, h) => {
    const d = wp();
    d[l] = { num: u, total: h };
    try {
      localStorage.setItem(vp, JSON.stringify(d));
    } catch {}
  };
function qd({ kind: l, total: u, label: h, current: d, onJump: y }) {
  const [m, k] = j.useState(""),
    g = Qy(l),
    b = u ? Math.min(100, Math.round((Math.max(g, d) / u) * 100)) : 0;
  return a.jsxs("div", {
    className: "card progress-bar",
    children: [
      a.jsx("span", { style: { fontSize: "1.4rem" }, children: "📍" }),
      a.jsxs("div", {
        style: { minWidth: 190 },
        children: [
          a.jsx("strong", {
            style: { display: "block" },
            children: g ? `وصلت إلى ${Y(g)} من ${Y(u)} ${h}` : `لم تبدأ بعد — ${Y(u)} ${h}`,
          }),
          a.jsx("small", {
            className: "muted",
            children: g
              ? "آخر نقطة وقفت عندها محفوظة على هذا الجهاز"
              : "يتم تسجيل تقدّمك تلقائياً أثناء التصفح",
          }),
        ],
      }),
      a.jsx("div", {
        className: "track",
        "aria-label": `${b}%`,
        children: a.jsx("span", { style: { width: `${b}%` } }),
      }),
      a.jsxs("b", { style: { fontVariantNumeric: "tabular-nums" }, children: [Y(b), "٪"] }),
      a.jsxs("button", {
        className: "btn btn-soft btn-sm",
        onClick: () => y(g || 1),
        children: ["كمّل من رقم ", Y(g || 1)],
      }),
      a.jsxs("form", {
        className: "row",
        onSubmit: (p) => {
          p.preventDefault();
          const f = parseInt(
            m.replace(/[٠-٩]/g, (T) => String("٠١٢٣٤٥٦٧٨٩".indexOf(T))),
            10,
          );
          f && y(Math.min(Math.max(1, f), u));
        },
        children: [
          a.jsx("input", {
            className: "num-in",
            type: "number",
            min: 1,
            max: u,
            value: m,
            onChange: (p) => k(p.target.value),
            placeholder: "رقم…",
            "aria-label": "اذهب إلى رقم",
            style: { width: 90, height: 40 },
          }),
          a.jsx("button", { className: "btn btn-ghost btn-sm", type: "submit", children: "انتقال" }),
        ],
      }),
    ],
  });
}
function Un({ kicker: l, title: u, em: h, lead: d, children: y }) {
  return a.jsxs("header", {
    className: "page-head",
    children: [
      a.jsx("span", { className: "eyebrow", children: l }),
      a.jsxs("h1", { className: "h1", children: [u, " ", h && a.jsx("em", { children: h })] }),
      d && a.jsx("p", { className: "lead", children: d }),
      y,
    ],
  });
}
function Qt({ emoji: l = "🔍", title: u, text: h, action: d }) {
  return a.jsxs("div", {
    className: "empty",
    children: [
      a.jsx("span", { className: "e", children: l }),
      a.jsx("strong", { children: u }),
      h && a.jsx("p", { children: h }),
      d && a.jsx("div", { style: { marginTop: "1rem" }, children: d }),
    ],
  });
}
function ua({ on: l, onClick: u, label: h }) {
  return a.jsx("button", {
    type: "button",
    className: `heart ${l ? "saved" : ""}`,
    "aria-label": h,
    "aria-pressed": l,
    title: h,
    onClick: (d) => {
      (d.stopPropagation(), u());
    },
    children: a.jsx(Z, { name: l ? "heartFill" : "heart" }),
  });
}
function fr(l, u = 24, h = "") {
  const [d, y] = j.useState(1),
    [m, k] = j.useState(u);
  j.useEffect(() => {
    (y(1), k(u));
  }, [h, u]);
  const g = Math.min(Math.max(1, d), Math.max(1, l.length)),
    b = Math.min(l.length, g + m - 1);
  return {
    slice: l.slice(g - 1, b),
    from: g,
    to: b,
    total: l.length,
    hasMore: b < l.length,
    more: () => k((p) => p + u),
    jump: (p) => {
      (y(p), k(u), window.scrollTo({ top: 0, behavior: "smooth" }));
    },
  };
}
function yr({ w: l, noun: u, onMore: h }) {
  return a.jsxs("div", {
    className: "list-foot",
    children: [
      a.jsxs("span", { children: ["تعرض من ", Y(l.from), " إلى ", Y(l.to), " من ", Y(l.total), " ", u] }),
      l.hasMore
        ? a.jsxs("button", {
            className: "btn btn-ghost",
            onClick: h,
            children: ["عرض المزيد ", a.jsx(Z, { name: "arrowDown" })],
          })
        : a.jsx("span", { className: "tag", children: "✓ وصلت إلى النهاية" }),
    ],
  });
}
function br({ children: l, narrow: u, onClose: h, label: d }) {
  const y = j.useRef(null);
  return (
    j.useEffect(() => {
      const m = (k) => k.key === "Escape" && h();
      return (
        document.addEventListener("keydown", m),
        y.current?.focus(),
        () => document.removeEventListener("keydown", m)
      );
    }, [h]),
    a.jsx("div", {
      className: "backdrop",
      onMouseDown: (m) => {
        m.target === m.currentTarget && h();
      },
      children: a.jsxs("div", {
        className: `modal ${u ? "narrow" : ""}`,
        role: "dialog",
        "aria-modal": "true",
        "aria-label": d,
        tabIndex: -1,
        ref: y,
        style: { outline: "none" },
        children: [
          a.jsx("button", {
            className: "modal-close",
            onClick: h,
            "aria-label": "إغلاق",
            children: a.jsx(Z, { name: "close" }),
          }),
          l,
        ],
      }),
    })
  );
}
function Hd() {
  const { settings: l, setSetting: u } = Ae();
  return a.jsxs("div", {
    className: "audio-bar",
    role: "group",
    "aria-label": "سرعة النطق",
    children: [
      a.jsxs("span", {
        className: "lbl",
        children: [a.jsx(Z, { name: "turtle", style: { width: 16, height: 16 } }), " سرعة النطق"],
      }),
      a.jsx("div", {
        className: "seg",
        children: Object.keys(oa).map((h) =>
          a.jsxs(
            "button",
            {
              "aria-pressed": l.speed === h,
              title: oa[h].hint,
              onClick: () => u("speed", h),
              children: [
                a.jsx(Z, {
                  name: h === "slow" ? "turtle" : h === "fast" ? "rabbit" : "speaker",
                  style: { width: 16, height: 16 },
                }),
                " ",
                oa[h].name,
              ],
            },
            h,
          ),
        ),
      }),
    ],
  });
}
function Wd({ text: l, sid: u, label: h }) {
  return a.jsxs("div", {
    className: "audio-bar",
    children: [
      h &&
        a.jsxs("span", {
          className: "lbl",
          children: [a.jsx(Z, { name: "speaker", style: { width: 16, height: 16 } }), " ", h],
        }),
      a.jsx(re, {
        text: l,
        sid: u,
        accent: "US",
        variant: "pill",
        flag: "🇺🇸",
        label: "نطق أمريكي",
        title: "نطق أمريكي",
      }),
      a.jsx(re, {
        text: l,
        sid: u,
        accent: "UK",
        variant: "pill",
        flag: "🇬🇧",
        label: "نطق بريطاني",
        title: "نطق بريطاني",
      }),
    ],
  });
}
function Kd({ text: l, ar: u, label: h, kind: d }) {
  const { openModal: y } = Ae();
  return a.jsxs("button", {
    className: "pill-btn",
    onClick: () => y({ kind: "mic", text: l, ar: u, label: h, lang: d || "en" }),
    children: [a.jsx(Z, { name: "mic" }), " ", h],
  });
}
function Xy({ id: l }) {
  const { saved: u, toggleWord: h, closeModal: d, openModal: y, settings: m } = Ae(),
    k = gr(),
    g = Us(l),
    [b, p] = j.useState(!1),
    f = j.useMemo(() => (g ? g.category.wordList.filter((z) => z.id !== l).slice(0, 6) : []), [g, l]);
  if (
    (j.useEffect(() => {
      if (!g || !m.autoSpeak) return;
      const z = setTimeout(() => k(g.en, { sid: "m-word" }), 260);
      return () => clearTimeout(z);
    }, [l]),
    !g)
  )
    return null;
  const T = u.has(l);
  return a.jsxs(br, {
    onClose: d,
    label: `تفاصيل كلمة ${g.en}`,
    children: [
      a.jsxs("div", {
        className: "modal-cover",
        children: [
          a.jsx("img", {
            src: `https://images.unsplash.com/${g.category.image}?w=900&q=70&fit=crop`,
            alt: "",
            className: b ? "loaded" : "",
            onLoad: () => p(!0),
            onError: () => p(!1),
          }),
          a.jsx("span", { className: "modal-emoji", "aria-hidden": "true", children: g.emoji }),
        ],
      }),
      a.jsxs("div", {
        className: "modal-body pt",
        children: [
          a.jsxs("span", {
            className: "tag m-cat",
            children: [g.category.icon, "  ", g.category.ar, " · ", g.category.en],
          }),
          a.jsxs("div", {
            className: "m-title-row",
            children: [
              a.jsx(We, { as: "h2", className: "m-title", text: g.en, sid: "m-word" }),
              a.jsxs("div", {
                className: "m-actions",
                children: [
                  a.jsx(re, { text: g.en, sid: "m-word", variant: "round", title: "استمع للنطق" }),
                  a.jsx("button", {
                    className: "round",
                    "aria-label": "تدريب النطق — كلمة",
                    title: "تدريب النطق",
                    onClick: () => y({ kind: "mic", text: g.en, ar: g.ar, label: "تدريب النطق — كلمة" }),
                    children: a.jsx(Z, { name: "mic" }),
                  }),
                  a.jsx("button", {
                    className: `round ${T ? "saved" : ""}`,
                    "aria-label": "حفظ الكلمة",
                    "aria-pressed": T,
                    title: "حفظ الكلمة",
                    onClick: () => h(l),
                    children: a.jsx(Z, { name: T ? "heartFill" : "heart" }),
                  }),
                ],
              }),
            ],
          }),
          a.jsx(Wd, { text: g.en, sid: "m-word" }),
          a.jsx(Hd, {}),
          a.jsxs("div", {
            className: "translation",
            children: [
              a.jsx("small", { children: "المعنى الأساسي" }),
              a.jsx("strong", { children: g.ar }),
              a.jsx(da, { word: g.en, kind: "word", ar: g.ar, example: g.example }),
            ],
          }),
          a.jsx("div", { className: "m-sec", children: "في جملة مفيدة" }),
          a.jsxs("div", {
            className: "example",
            children: [
              a.jsx(We, { as: "p", className: "en-s", text: g.example, sid: "m-ex" }),
              a.jsx("p", { className: "ar-s", children: g.exampleAr }),
              a.jsxs("div", {
                className: "audio-bar",
                children: [
                  a.jsxs("span", {
                    className: "lbl",
                    children: [
                      a.jsx(Z, { name: "speaker", style: { width: 16, height: 16 } }),
                      " اسمع المثال",
                    ],
                  }),
                  a.jsx(re, {
                    text: g.example,
                    sid: "m-ex",
                    accent: "US",
                    variant: "pill",
                    flag: "🇺🇸",
                    label: "أمريكي",
                    title: "مثال بنطق أمريكي",
                  }),
                  a.jsx(re, {
                    text: g.example,
                    sid: "m-ex",
                    accent: "UK",
                    variant: "pill",
                    flag: "🇬🇧",
                    label: "بريطاني",
                    title: "مثال بنطق بريطاني",
                  }),
                  a.jsx(re, {
                    text: g.example,
                    sid: "m-ex",
                    speed: "slow",
                    variant: "mini",
                    icon: "turtle",
                    title: "نطق مبطّئ",
                  }),
                  a.jsx(re, {
                    text: g.example,
                    sid: "m-ex",
                    speed: "fast",
                    variant: "mini",
                    icon: "rabbit",
                    title: "نطق مسرّع",
                  }),
                  a.jsx(Kd, { text: g.example, ar: g.exampleAr, label: "تدريب نطق المثال" }),
                ],
              }),
            ],
          }),
          f.length > 0 &&
            a.jsxs(a.Fragment, {
              children: [
                a.jsx("div", { className: "m-sec", children: "كلمات من نفس المجال" }),
                a.jsx("div", {
                  className: "related",
                  children: f.map((z) =>
                    a.jsxs(
                      "button",
                      {
                        onClick: () => y({ kind: "word", id: z.id }),
                        children: [
                          a.jsx("span", {
                            style: {
                              margin: 0,
                              fontFamily: "var(--font-en)",
                              color: "inherit",
                              fontWeight: 650,
                            },
                            children: z.en,
                          }),
                          a.jsxs("span", { children: ["· ", z.ar] }),
                        ],
                      },
                      z.id,
                    ),
                  ),
                }),
              ],
            }),
        ],
      }),
    ],
  });
}
function $y({ id: l }) {
  const { savedPhrases: u, togglePhrase: h, closeModal: d, openModal: y, settings: m } = Ae(),
    k = gr(),
    g = gp(l),
    b = j.useMemo(
      () => (g ? Vn.filter((f) => f.category.id === g.category.id && f.id !== l).slice(0, 6) : []),
      [g, l],
    );
  if (
    (j.useEffect(() => {
      if (!g || !m.autoSpeak) return;
      const f = setTimeout(() => k(g.en, { sid: "m-phrase" }), 260);
      return () => clearTimeout(f);
    }, [l]),
    !g)
  )
    return null;
  const p = u.has(l);
  return a.jsx(br, {
    onClose: d,
    label: `تفاصيل تعبير ${g.en}`,
    children: a.jsxs("div", {
      className: "modal-body",
      style: { paddingTop: "3.4rem" },
      children: [
        a.jsxs("span", {
          className: "tag m-cat",
          children: [g.category.icon, "  ", g.category.ar, " · ", g.category.en],
        }),
        a.jsxs("div", {
          className: "m-title-row",
          children: [
            a.jsx(We, { as: "h2", className: "m-title phrase", text: g.en, sid: "m-phrase" }),
            a.jsxs("div", {
              className: "m-actions",
              children: [
                a.jsx(re, { text: g.en, sid: "m-phrase", variant: "round", title: "استمع للنطق" }),
                a.jsx("button", {
                  className: `round ${p ? "saved" : ""}`,
                  "aria-label": "حفظ التعبير",
                  "aria-pressed": p,
                  onClick: () => h(l),
                  children: a.jsx(Z, { name: p ? "heartFill" : "heart" }),
                }),
              ],
            }),
          ],
        }),
        a.jsx(Wd, { text: g.en, sid: "m-phrase", label: "اسمع التعبير كاملاً" }),
        a.jsx(Hd, {}),
        a.jsxs("div", {
          className: "translation",
          children: [a.jsx("small", { children: "المعنى بالعربية" }), a.jsx("strong", { children: g.ar })],
        }),
        pp(g.en, "phrase").length > 0 &&
          a.jsx("div", { children: a.jsx(da, { word: g.en, kind: "phrase", ar: g.ar }) }),
        a.jsxs("div", {
          className: "audio-bar",
          children: [
            a.jsx("span", { className: "lbl", children: "اسمع المعنى بصوت عربي" }),
            a.jsx(re, {
              text: g.ar,
              sid: "m-phrase-ar",
              lang: "ar-SA",
              variant: "pill",
              label: "نطق عربي",
              title: "اسمع المعنى بصوت عربي",
            }),
            a.jsx(Kd, { text: g.en, ar: g.ar, label: "تدريب النطق" }),
          ],
        }),
        b.length > 0 &&
          a.jsxs(a.Fragment, {
            children: [
              a.jsx("div", { className: "m-sec", children: "تعبيرات من نفس الباب" }),
              a.jsx("div", {
                className: "related",
                children: b.map((f) =>
                  a.jsx(
                    "button",
                    {
                      dir: "ltr",
                      lang: "en",
                      onClick: () => y({ kind: "phrase", id: f.id }),
                      children: f.en,
                    },
                    f.id,
                  ),
                ),
              }),
            ],
          }),
      ],
    }),
  });
}
function eb({ id: l }) {
  const { savedRules: u, toggleRule: h, closeModal: d, openModal: y } = Ae(),
    m = fp(l);
  if (!m) return null;
  const k = u.has(l),
    g = m.section.items
      .map((b, p) => ({ ...b, id: m.section.id + "-" + p }))
      .filter((b) => b.id !== l)
      .slice(0, 5);
  return a.jsx(br, {
    onClose: d,
    label: `قاعدة ${m.en}`,
    children: a.jsxs("div", {
      className: "modal-body",
      style: { paddingTop: "3.4rem" },
      children: [
        a.jsxs("span", {
          className: "tag m-cat",
          children: [m.section.icon, "  ", m.section.ar, " · ", m.section.en],
        }),
        a.jsxs("div", {
          className: "m-title-row",
          children: [
            a.jsx("h2", { className: "m-title phrase", lang: "en", children: m.en }),
            a.jsxs("div", {
              className: "m-actions",
              children: [
                a.jsx("button", {
                  className: "round",
                  "aria-label": "تدريب النطق — قاعدة",
                  onClick: () =>
                    y({
                      kind: "mic",
                      text: m.examples?.[0]?.[0] || m.formula,
                      ar: m.ar,
                      label: "تدريب النطق — قاعدة",
                    }),
                  children: a.jsx(Z, { name: "mic" }),
                }),
                a.jsx("button", {
                  className: `round ${k ? "saved" : ""}`,
                  "aria-label": "حفظ القاعدة",
                  "aria-pressed": k,
                  onClick: () => h(l),
                  children: a.jsx(Z, { name: k ? "heartFill" : "heart" }),
                }),
                a.jsx("span", {
                  className: "tag gold",
                  style: { fontFamily: "var(--font-en)" },
                  children: m.level,
                }),
              ],
            }),
          ],
        }),
        a.jsx("p", {
          style: { fontSize: "1.25rem", fontWeight: 700, color: "var(--accent-text)" },
          children: m.ar,
        }),
        a.jsx(We, { as: "div", className: "formula", text: m.formula, sid: "m-formula" }),
        a.jsx("div", {
          className: "audio-bar",
          children: a.jsx(re, { text: m.formula, sid: "m-formula", variant: "pill", label: "اسمع الصيغة" }),
        }),
        a.jsx("p", { className: "muted", children: kp(m.formula) }),
        a.jsx("div", { className: "m-sec", children: "متى نستخدمها؟" }),
        a.jsx("p", { children: m.usage }),
        a.jsx("div", { className: "m-sec", children: "أمثلة مترجمة" }),
        a.jsx("div", {
          style: { display: "grid", gap: ".8rem" },
          children: m.examples.map(([b, p], f) =>
            a.jsxs(
              "div",
              {
                className: "example",
                children: [
                  a.jsx(We, { as: "p", className: "en-s", text: b, sid: `m-rex-${f}` }),
                  a.jsx("p", { className: "ar-s", children: p }),
                  a.jsxs("div", {
                    className: "audio-bar",
                    children: [
                      a.jsx(re, {
                        text: b,
                        sid: `m-rex-${f}`,
                        accent: "US",
                        variant: "pill",
                        flag: "🇺🇸",
                        label: "أمريكي",
                      }),
                      a.jsx(re, {
                        text: b,
                        sid: `m-rex-${f}`,
                        accent: "UK",
                        variant: "pill",
                        flag: "🇬🇧",
                        label: "بريطاني",
                      }),
                      a.jsx(re, { text: b, sid: `m-rex-${f}`, speed: "slow", icon: "turtle", title: "مبطّئ" }),
                      a.jsx(Kd, { text: b, ar: p, label: "تدريب النطق" }),
                    ],
                  }),
                ],
              },
              f,
            ),
          ),
        }),
        a.jsxs("div", {
          className: "note",
          children: [
            a.jsx(Z, { name: "info", style: { width: 22, height: 22, flex: "none", color: "var(--gold)" } }),
            a.jsxs("span", { children: [a.jsx("strong", { children: "تنبيه:" }), " ", m.tip] }),
          ],
        }),
        a.jsx(F.GrammarNotes, { ruleId: l }),
        g.length > 0 &&
          a.jsxs(a.Fragment, {
            children: [
              a.jsx("div", { className: "m-sec", children: "قواعد من نفس الباب" }),
              a.jsx("div", {
                className: "related",
                children: g.map((b) =>
                  a.jsx(
                    "button",
                    { lang: "en", onClick: () => y({ kind: "rule", id: b.id }), children: b.en },
                    b.id,
                  ),
                ),
              }),
            ],
          }),
      ],
    }),
  });
}
function tb({ v: l }) {
  const { closeModal: u, isVerbSaved: h, toggleVerb: d, openModal: y } = Ae(),
    m = j.useMemo(() => rb(l), [l]);
  if (!m) return null;
  const k = h(m.v),
    g = Nt.find((p) => p.en.toLowerCase() === m.v.toLowerCase()),
    b = [
      ["المصدر", m.v],
      ["الماضي", m.ps],
      ["التصريف الثالث", m.pp],
      ["he / she / it", m.s],
      ["V-ing", m.ing],
    ];
  return a.jsx(br, {
    onClose: u,
    label: `الفعل ${m.v}`,
    children: a.jsxs("div", {
      className: "modal-body",
      style: { paddingTop: "3.4rem" },
      children: [
        a.jsxs("span", { className: "tag m-cat", children: [m.icon, "  ", m.catAr, " · أفعال"] }),
        a.jsxs("div", {
          className: "m-title-row",
          children: [
            a.jsx(We, { as: "h2", className: "m-title", text: m.v, sid: "m-verb" }),
            a.jsxs("div", {
              className: "m-actions",
              children: [
                a.jsx(re, { text: m.v, sid: "m-verb", variant: "round", title: "استمع للنطق" }),
                a.jsx("button", {
                  className: "round",
                  "aria-label": "تدريب النطق — فعل",
                  onClick: () => y({ kind: "mic", text: m.v, ar: m.ar, label: "تدريب النطق — فعل" }),
                  children: a.jsx(Z, { name: "mic" }),
                }),
                a.jsx("button", {
                  className: `round ${k ? "saved" : ""}`,
                  "aria-label": "حفظ الفعل",
                  "aria-pressed": k,
                  onClick: () => d(m.v, m.ar),
                  children: a.jsx(Z, { name: k ? "heartFill" : "heart" }),
                }),
              ],
            }),
          ],
        }),
        a.jsx(Wd, { text: m.v, sid: "m-verb" }),
        a.jsx(Hd, {}),
        a.jsxs("div", {
          className: "translation",
          children: [
            a.jsx("small", { children: "المعنى الأساسي" }),
            a.jsx("strong", { children: m.ar }),
            a.jsx(da, { word: m.v, kind: "verb", ar: m.ar }),
          ],
        }),
        a.jsx("div", { className: "m-sec", children: "تصريفات الفعل" }),
        a.jsx(F.VerbForms, { m }),
        g &&
          g.example &&
          a.jsxs(a.Fragment, {
            children: [
              a.jsx("div", { className: "m-sec", children: "في جملة مفيدة" }),
              a.jsxs("div", {
                className: "example",
                children: [
                  a.jsx(We, { as: "p", className: "en-s", text: g.example, sid: "m-verb-ex" }),
                  a.jsx("p", { className: "ar-s", children: g.exampleAr }),
                  a.jsx("div", {
                    className: "audio-bar",
                    children: a.jsx(re, {
                      text: g.example,
                      sid: "m-verb-ex",
                      variant: "pill",
                      label: "اسمع المثال",
                    }),
                  }),
                ],
              }),
            ],
          }),
      ],
    }),
  });
}
const nb = new Map(Nn.map((l) => [l.v, l])),
  rb = (l) => nb.get(l);
function ab({ text: l, ar: u, label: h, lang: d }) {
  return a.jsx(F.MicModal, { text: l, ar: u, label: h, lang: d });
}
function pr({ title: l, sub: u, children: h }) {
  return a.jsxs("div", {
    className: "set-row",
    children: [
      a.jsxs("span", { children: [a.jsx("strong", { children: l }), u && a.jsx("small", { children: u })] }),
      h,
    ],
  });
}
function oi({ k: l, title: u, sub: h }) {
  const { settings: d, setSetting: y } = Ae();
  return a.jsx(pr, {
    title: u,
    sub: h,
    children: a.jsx("input", {
      type: "checkbox",
      className: "switch",
      checked: !!d[l],
      onChange: (m) => y(l, m.target.checked),
      "aria-label": u,
    }),
  });
}
function li({ k: l, title: u, sub: h, options: d }) {
  const { settings: y, setSetting: m } = Ae();
  return a.jsx(pr, {
    title: u,
    sub: h,
    children: a.jsx("div", {
      className: "seg",
      role: "radiogroup",
      "aria-label": u,
      children: d.map(([k, g]) =>
        a.jsx(
          "button",
          {
            role: "radio",
            "aria-checked": y[l] === k,
            "aria-pressed": y[l] === k,
            onClick: () => m(l, k),
            children: g,
          },
          String(k),
        ),
      ),
    }),
  });
}
function ib() {
  const {
      closeModal: l,
      settings: u,
      setSetting: h,
      exportData: d,
      importData: y,
      clearMic: m,
      resetAll: k,
    } = Ae(),
    [g, b] = j.useState("general"),
    p = [
      ["general", "عام"],
      ["look", "المظهر"],
      ["audio", "الصوت والنطق"],
      ["data", "البيانات"],
    ],
    f = [
      ["teal", "#0B6B5D", "أخضر زمردي"],
      ["sage", "#4F7F48", "أخضر مريمي"],
      ["amber", "#C77A12", "عنبري"],
      ["indigo", "#4F46E5", "نيلي"],
      ["rose", "#D93B63", "وردي"],
    ];
  return a.jsx(br, {
    narrow: !0,
    onClose: l,
    label: "الإعدادات",
    children: a.jsxs("div", {
      className: "modal-body",
      style: { paddingTop: "2.6rem", gap: ".8rem" },
      children: [
        a.jsx("h2", { className: "h2", children: "الإعدادات" }),
        a.jsx("div", {
          className: "seg",
          role: "tablist",
          style: { width: "fit-content", maxWidth: "100%" },
          children: p.map(([T, z]) =>
            a.jsx(
              "button",
              {
                role: "tab",
                "aria-selected": g === T,
                "aria-pressed": g === T,
                onClick: () => b(T),
                children: z,
              },
              T,
            ),
          ),
        }),
        a.jsxs(
          "div",
          {
            style: { animation: "pageIn .35s var(--ease) both" },
            children: [
              g === "general" &&
                a.jsxs(a.Fragment, {
                  children: [
                    a.jsx(oi, { k: "dark", title: "الوضع الليلي", sub: "مظهر غامق مريح للعين" }),
                    a.jsx(oi, {
                      k: "reduceMotion",
                      title: "تقليل الحركة",
                      sub: "إيقاف الحركات إن كنت تشعر بالدوار",
                    }),
                    a.jsx(li, {
                      k: "fontSize",
                      title: "حجم النص والواجهة",
                      sub: "يكبّر النص مع الحفاظ على التخطيط",
                      options: [
                        ["sm", "صغير"],
                        ["md", "عادي"],
                        ["lg", "كبير"],
                        ["xl", "كبير جداً"],
                      ],
                    }),
                    a.jsx(li, {
                      k: "accent",
                      title: "لهجة النطق",
                      sub: "أمريكي أو بريطاني",
                      options: [
                        ["US", "🇺🇸 أمريكي"],
                        ["UK", "🇬🇧 بريطاني"],
                      ],
                    }),
                    a.jsx(li, {
                      k: "lang",
                      title: "اتجاه العرض",
                      sub: "من اليمين لليسار أو من اليسار لليمين",
                      options: [
                        ["ar", "عربي RTL"],
                        ["en", "English LTR"],
                      ],
                    }),
                  ],
                }),
              g === "look" &&
                a.jsxs(a.Fragment, {
                  children: [
                    a.jsx(pr, {
                      title: "لون الواجهة",
                      sub: "يطبّق على الوضعين الفاتح والداكن",
                      children: a.jsx("div", {
                        className: "swatches",
                        children: f.map(([T, z, v]) =>
                          a.jsx(
                            "button",
                            {
                              className: "swatch",
                              style: { background: z },
                              "aria-label": v,
                              title: v,
                              "aria-pressed": u.theme === T,
                              onClick: () => h("theme", T),
                            },
                            T,
                          ),
                        ),
                      }),
                    }),
                    a.jsx(li, {
                      k: "density",
                      title: "كثافة العرض",
                      sub: "مريح أو مضغوط",
                      options: [
                        ["cozy", "مريح"],
                        ["compact", "مضغوط"],
                      ],
                    }),
                    a.jsx(oi, {
                      k: "cursor",
                      title: "مؤشر الماوس المخصّص",
                      sub: "مؤشر أنيق يتفاعل مع العناصر (للأجهزة بالماوس)",
                    }),
                  ],
                }),
              g === "audio" &&
                a.jsxs(a.Fragment, {
                  children: [
                    a.jsx(li, {
                      k: "speed",
                      title: "سرعة النطق",
                      sub: "مبطّئ أو عادي أو مسرّع",
                      options: [
                        ["slow", "مبطّئ"],
                        ["normal", "عادي"],
                        ["fast", "مسرّع"],
                      ],
                    }),
                    a.jsx(oi, {
                      k: "autoSpeak",
                      title: "نطق تلقائي عند فتح الكلمة",
                      sub: "تسمع الكلمة فور فتح نافذتها",
                    }),
                    a.jsx(oi, {
                      k: "micAuto",
                      title: "تسجيل تلقائي في تدريب النطق",
                      sub: "يبدأ المايك فور فتح النافذة",
                    }),
                    a.jsx(oi, {
                      k: "sounds",
                      title: "المؤثرات الصوتية",
                      sub: "نغمة للإجابة الصحيحة ونغمة مختلفة للإجابة الخاطئة",
                    }),
                  ],
                }),
              g === "data" &&
                a.jsxs(a.Fragment, {
                  children: [
                    a.jsx(pr, {
                      title: "نسخة احتياطية",
                      sub: "نزّل محفوظاتك وإعداداتك كملف",
                      children: a.jsxs("button", {
                        className: "btn btn-soft btn-sm",
                        onClick: d,
                        children: [a.jsx(Z, { name: "download" }), " تصدير"],
                      }),
                    }),
                    a.jsx(pr, {
                      title: "استرجاع نسخة",
                      sub: "ارفع ملف النسخة الاحتياطية",
                      children: a.jsxs("label", {
                        className: "btn btn-soft btn-sm",
                        style: { cursor: "pointer" },
                        children: [
                          a.jsx(Z, { name: "upload" }),
                          " استيراد",
                          a.jsx("input", {
                            type: "file",
                            accept: "application/json",
                            hidden: !0,
                            onChange: (T) => T.target.files?.[0] && y(T.target.files[0]),
                          }),
                        ],
                      }),
                    }),
                    a.jsx(pr, {
                      title: "سجل نتائج النطق",
                      sub: "امسح أفضل النتائج المحفوظة",
                      children: a.jsx("button", {
                        className: "btn btn-ghost btn-sm",
                        onClick: m,
                        children: "مسح",
                      }),
                    }),
                    a.jsx(pr, {
                      title: "إعادة ضبط كل شيء",
                      sub: "يحذف المحفوظات والإعدادات من هذا المتصفح",
                      children: a.jsxs("button", {
                        className: "btn btn-danger btn-sm",
                        onClick: k,
                        children: [a.jsx(Z, { name: "trash" }), " حذف"],
                      }),
                    }),
                  ],
                }),
            ],
          },
          g,
        ),
      ],
    }),
  });
}
function sb() {
  const {
    closeModal: l,
    user: u,
    signIn: h,
    signInGuest: d,
    signOut: y,
    syncNow: m,
    saved: k,
    savedPhrases: g,
    savedRules: b,
  } = Ae();
  (j.useRef(null), j.useEffect(() => {}, [u]));
  const p = () => {
    const f = window.prompt("اكتب بريد جوجل الخاص بك (سيُحفظ على هذا المتصفح فقط):", "");
    if (f === null) return;
    const T = (f || "").trim();
    (h("Google", T.split("@")[0] || "مستخدم", { email: T }), l());
  };
  return a.jsx(br, {
    narrow: !0,
    onClose: l,
    label: "الحساب",
    children: u
      ? a.jsxs("div", {
          className: "modal-body",
          style: { paddingTop: "3.2rem" },
          children: [
            a.jsxs("div", {
              className: "acc-card",
              children: [
                a.jsx("span", {
                  className: "acc-big",
                  children: u.picture
                    ? a.jsx("img", { src: u.picture, alt: "", referrerPolicy: "no-referrer" })
                    : u.provider === "Google"
                      ? "G"
                      : "👤",
                }),
                a.jsxs("div", {
                  children: [
                    a.jsx("strong", { style: { fontSize: "1.15rem" }, children: u.name }),
                    a.jsxs("small", {
                      className: "muted",
                      style: { display: "block" },
                      children: [u.email || u.provider, " · بياناتك محفوظة في هذا الحساب فقط"],
                    }),
                  ],
                }),
              ],
            }),
            a.jsxs("div", {
              className: "acc-stats",
              children: [
                a.jsxs("div", {
                  children: [a.jsx("strong", { children: Y(k.size) }), a.jsx("span", { children: "كلمة" })],
                }),
                a.jsxs("div", {
                  children: [a.jsx("strong", { children: Y(g.size) }), a.jsx("span", { children: "تعبير" })],
                }),
                a.jsxs("div", {
                  children: [a.jsx("strong", { children: Y(b.size) }), a.jsx("span", { children: "قاعدة" })],
                }),
              ],
            }),
            a.jsxs("div", {
              className: "row",
              children: [
                a.jsxs("button", {
                  className: "btn btn-primary",
                  onClick: m,
                  children: ["احفظ بياناتي الآن ", a.jsx(Z, { name: "check" })],
                }),
                a.jsx("a", {
                  className: "btn btn-ghost",
                  href: "#/saved",
                  onClick: l,
                  children: "افتح مكتبتي",
                }),
                a.jsx("button", {
                  className: "btn btn-danger",
                  onClick: () => {
                    (y(), l());
                  },
                  children: "تسجيل الخروج",
                }),
              ],
            }),
            a.jsx("p", {
              className: "muted",
              style: { fontSize: ".88rem" },
              children:
                "كل حساب تُحفظ له المحفوظات والإعدادات ونتائج النطق على حدة. إن دخلت من جهاز آخر بنفس الحساب ستجد بياناتك.",
            }),
          ],
        })
      : a.jsxs("div", {
          className: "login",
          children: [
            a.jsx("span", { className: "login-logo", children: a.jsx(Md, { className: "" }) }),
            a.jsxs("div", {
              style: { position: "relative" },
              children: [
                a.jsx("h2", { className: "h2", children: "أهلاً بك في لُغتي" }),
                a.jsx("p", {
                  className: "muted",
                  style: { marginTop: ".5rem" },
                  children: "سجّل الدخول بحساب جوجل لتبقى محفوظاتك وتقدّمك وإعداداتك معك على أي جهاز.",
                }),
              ],
            }),
            a.jsxs("ul", {
              className: "perks",
              style: { padding: 0, margin: 0 },
              children: [
                a.jsxs("li", { children: [a.jsx("b", { children: "❤️" }), "محفوظاتك في مكان واحد"] }),
                a.jsxs("li", { children: [a.jsx("b", { children: "📈" }), "تقدّمك في التعلّم"] }),
                a.jsxs("li", { children: [a.jsx("b", { children: "⚙️" }), "إعداداتك على كل جهاز"] }),
              ],
            }),
            a.jsxs("button", {
              className: "google-btn",
              onClick: p,
              children: [a.jsx(vy, {}), a.jsx("span", { children: "المتابعة باستخدام جوجل" })],
            }),
            a.jsx("div", { className: "or", children: a.jsx("span", { children: "أو" }) }),
            a.jsx("button", {
              className: "btn btn-ghost",
              style: { height: 50 },
              onClick: () => {
                (d(), l());
              },
              children: "👤 المتابعة كزائر",
            }),
            a.jsx("p", {
              className: "muted",
              style: { fontSize: ".8rem" },
              children:
                "وضع تجريبي: الحساب يُحفظ على هذا المتصفح فقط. لتفعيل دخول جوجل الحقيقي ضع Client ID في ملف src/config.ts.",
            }),
          ],
        }),
  });
}
function ob() {
  const { modal: l } = Ae();
  if (!l) return null;
  switch (l.kind) {
    case "word":
      return a.jsx(Xy, { id: l.id }, l.id);
    case "phrase":
      return a.jsx($y, { id: l.id }, l.id);
    case "rule":
      return a.jsx(eb, { id: l.id }, l.id);
    case "verb":
      return a.jsx(tb, { v: l.v }, l.v);
    case "settings":
      return a.jsx(ib, {});
    case "account":
      return a.jsx(sb, {});
    case "mic":
      return a.jsx(ab, { text: l.text, ar: l.ar, label: l.label, lang: l.lang }, l.text);
  }
}
function Ld({ value: l, onChange: u, placeholder: h }) {
  return a.jsxs("label", {
    className: "field",
    children: [
      a.jsx(Z, { name: "search" }),
      a.jsx("input", {
        type: "search",
        value: l,
        onChange: (d) => u(d.target.value),
        placeholder: h,
        "aria-label": h,
        autoComplete: "off",
      }),
      l &&
        a.jsx("button", {
          className: "icon-btn clear",
          style: { width: 34, height: 34 },
          onClick: () => u(""),
          "aria-label": "مسح",
          children: a.jsx(Z, { name: "close", style: { width: 16, height: 16 } }),
        }),
    ],
  });
}
function lb({ route: l }) {
  const { saved: u, toggleWord: h, openModal: d } = Ae(),
    [y, m] = j.useState(l.params.get("q") || ""),
    [k, g] = j.useState(l.params.get("cat") || "all"),
    [b, p] = j.useState("all");
  j.useEffect(() => {
    (m(l.params.get("q") || ""), g(l.params.get("cat") || "all"));
  }, [l.params]);
  const f = j.useMemo(
      () => [
        { id: "all", icon: "📚", title: "كل المجالات", sub: "عرض القاموس بالكامل", count: Y(Nt.length) },
        ...Zt.map((H) => ({ id: H.id, icon: H.icon, title: H.ar, sub: H.en, count: Y(H.wordList.length) })),
      ],
      [],
    ),
    T = j.useMemo(() => {
      const H = Dd(y);
      return (k === "all" ? Nt : Zt.find((I) => I.id === k)?.wordList || []).filter(
        (I) => (b === "all" || u.has(I.id)) && (!y || H(I.en, I.ar, ...Vs(I.en, "word"))),
      );
    }, [y, k, b, u]),
    z = fr(T, 24, y + k + b),
    v = !y && k === "all" && b === "all";
  j.useEffect(() => {
    v && z.to && Rd("words", z.to, z.total);
  }, [z.to, z.total, v]);
  const D = Zt.find((H) => H.id === k);
  return a.jsxs("div", {
    className: "container page",
    children: [
      a.jsx(Un, {
        kicker: "قاموس الكلمات",
        title: "تصفّح",
        em: "الكلمات",
        lead: `${Y(Nt.length)} كلمة في ${Y(gt.categories)} مجالاً. اضغط على أي بطاقة لترى المعنى والجملة والنطق.`,
      }),
      a.jsxs("div", {
        className: "toolbar",
        children: [
          a.jsx(Ld, { value: y, onChange: m, placeholder: "ابحث بالعربية أو الإنجليزية…" }),
          a.jsx("div", {
            style: { minWidth: 280, flex: "0 1 340px" },
            children: a.jsx(Ed, {
              items: f,
              value: k,
              onChange: g,
              label: "اختر المجال",
              placeholder: "ابحث عن مجال…",
              footer: `${Y(gt.categories)} مجالاً`,
            }),
          }),
          a.jsxs("div", {
            className: "seg",
            children: [
              a.jsx("button", { "aria-pressed": b === "all", onClick: () => p("all"), children: "الكل" }),
              a.jsxs("button", {
                "aria-pressed": b === "saved",
                onClick: () => p("saved"),
                children: ["❤ المحفوظة ", a.jsx("small", { children: Y(u.size) })],
              }),
            ],
          }),
        ],
      }),
      (D || y) &&
        a.jsxs("div", {
          className: "chips",
          style: { marginBottom: "1rem" },
          children: [
            a.jsxs("span", { className: "tag", children: ["النتائج: ", Y(T.length)] }),
            D &&
              a.jsxs("button", {
                className: "chip on",
                onClick: () => g("all"),
                children: [
                  D.icon,
                  " ",
                  D.ar,
                  " ",
                  a.jsx(Z, { name: "close", style: { width: 14, height: 14 } }),
                ],
              }),
            y &&
              a.jsxs("button", {
                className: "chip on",
                onClick: () => m(""),
                children: ["«", y, "» ", a.jsx(Z, { name: "close", style: { width: 14, height: 14 } })],
              }),
          ],
        }),
      v && a.jsx(qd, { kind: "words", total: z.total, label: "كلمة", current: z.to, onJump: z.jump }),
      a.jsxs("div", {
        className: "grid-cards stagger",
        children: [
          z.slice.map((H, Q) =>
            a.jsxs(
              "article",
              {
                className: "card hover word-card",
                style: { "--i": Q % 12 },
                role: "button",
                tabIndex: 0,
                "aria-label": `تفاصيل كلمة ${H.en}`,
                onClick: () => d({ kind: "word", id: H.id }),
                onKeyDown: (I) =>
                  (I.key === "Enter" || I.key === " ") && (I.preventDefault(), d({ kind: "word", id: H.id })),
                children: [
                  a.jsxs("div", {
                    className: "word-top",
                    children: [
                      a.jsx("span", { className: "num", children: Y(z.from + Q) }),
                      a.jsx("span", { className: "word-emoji", children: H.emoji }),
                      a.jsx(ua, {
                        on: u.has(H.id),
                        onClick: () => h(H.id),
                        label: u.has(H.id) ? "إزالة من المحفوظات" : "حفظ الكلمة",
                      }),
                    ],
                  }),
                  a.jsx(We, { as: "strong", className: "word-en", text: H.en, sid: `c-${H.id}` }),
                  a.jsx("span", { className: "word-ar", children: H.ar }),
                  a.jsx(da, { word: H.en, kind: "word", ar: H.ar, example: H.example }),
                  a.jsxs("span", {
                    className: "tag",
                    style: { width: "fit-content" },
                    children: [H.category.icon, " ", H.category.ar],
                  }),
                  a.jsxs("div", {
                    className: "card-tools",
                    children: [
                      a.jsx(re, {
                        text: H.en,
                        sid: `c-${H.id}`,
                        accent: "US",
                        flag: "🇺🇸",
                        label: "",
                        title: "نطق أمريكي",
                      }),
                      a.jsx(re, {
                        text: H.en,
                        sid: `c-${H.id}`,
                        accent: "UK",
                        flag: "🇬🇧",
                        label: "",
                        title: "نطق بريطاني",
                      }),
                      a.jsx(re, {
                        text: H.en,
                        sid: `c-${H.id}`,
                        speed: "slow",
                        icon: "turtle",
                        title: "مبطّئ",
                      }),
                      a.jsx(re, {
                        text: H.en,
                        sid: `c-${H.id}`,
                        speed: "fast",
                        icon: "rabbit",
                        title: "مسرّع",
                      }),
                      a.jsx("button", {
                        className: "mini",
                        "aria-label": "تدريب النطق",
                        title: "تدريب النطق",
                        onClick: (I) => {
                          (I.stopPropagation(),
                            d({ kind: "mic", text: H.en, ar: H.ar, label: "تدريب النطق — كلمة" }));
                        },
                        children: a.jsx(Z, { name: "mic" }),
                      }),
                    ],
                  }),
                ],
              },
              H.id,
            ),
          ),
          !z.slice.length &&
            a.jsx(Qt, {
              title: b === "saved" ? "لا توجد كلمات محفوظة بعد" : "لم نعثر على كلمات مطابقة",
              text:
                b === "saved"
                  ? "اضغط على القلب بجانب أي كلمة لإضافتها هنا."
                  : "جرّب كلمة أخرى أو استكشف المجالات.",
              action: a.jsx("button", {
                className: "btn btn-primary",
                onClick: () => {
                  (m(""), g("all"), p("all"));
                },
                children: "استكشف جميع الكلمات",
              }),
            }),
          z.slice.length > 0 && a.jsx(yr, { w: z, noun: "كلمة", onMore: z.more }),
        ],
      }),
    ],
  });
}
function db({ route: l }) {
  const { savedPhrases: u, togglePhrase: h, openModal: d } = Ae(),
    [y, m] = j.useState(l.params.get("q") || ""),
    [k, g] = j.useState("all");
  j.useEffect(() => {
    m(l.params.get("q") || "");
  }, [l.params]);
  const b = j.useMemo(() => {
      const z = Dd(y);
      return Vn.filter((v) => (k === "all" || v.category.id === k) && z(v.en, v.ar));
    }, [y, k]),
    p = j.useMemo(
      () => [
        { id: "all", icon: "📚", title: "كل الأبواب", sub: "عرض كل التعبيرات", count: Y(Vn.length) },
        ...ui.map((z) => ({
          id: z.id,
          icon: z.icon,
          title: z.ar,
          sub: z.en,
          count: Y(
            z.phrases
              .split(
                `
`,
              )
              .filter(Boolean).length,
          ),
        })),
      ],
      [],
    ),
    f = fr(b, 24, y + k),
    T = !y && k === "all";
  return (
    j.useEffect(() => {
      T && f.to && Rd("phrases", f.to, f.total);
    }, [f.to, f.total, T]),
    a.jsxs("div", {
      className: "container page",
      children: [
        a.jsx(Un, {
          kicker: "الحياة اليومية",
          title: "تعبيرات",
          em: "يومية",
          lead: `${Y(Vn.length)} تعبيراً في ${Y(ui.length)} باباً — اسمعها، تتبّع كلماتها، ثم درّب نطقها.`,
        }),
        a.jsxs("div", {
          className: "toolbar",
          children: [
            a.jsx(Ld, { value: y, onChange: m, placeholder: "ابحث في التعبيرات…" }),
            a.jsx("div", {
              style: { minWidth: 280, flex: "0 1 340px" },
              children: a.jsx(Ed, {
                items: p,
                value: k,
                onChange: g,
                label: "اختر الباب",
                placeholder: "ابحث عن باب…",
              }),
            }),
          ],
        }),
        a.jsx("div", {
          className: "chips",
          style: { marginBottom: "1rem" },
          children: ["greet", "work", "travel", "food", "emergency"].map((z) => {
            const v = ui.find((D) => D.id === z);
            return v
              ? a.jsxs(
                  "button",
                  {
                    className: `chip ${k === z ? "on" : ""}`,
                    onClick: () => g(k === z ? "all" : z),
                    children: [v.icon, " ", v.ar],
                  },
                  z,
                )
              : null;
          }),
        }),
        T && a.jsx(qd, { kind: "phrases", total: f.total, label: "تعبير", current: f.to, onJump: f.jump }),
        a.jsxs("div", {
          className: "grid-2 stagger",
          children: [
            f.slice.map((z, v) =>
              a.jsxs(
                "article",
                {
                  className: "card hover",
                  style: { "--i": v % 10, cursor: "pointer", display: "grid", gap: ".7rem" },
                  role: "button",
                  tabIndex: 0,
                  onClick: () => d({ kind: "phrase", id: z.id }),
                  onKeyDown: (D) => D.key === "Enter" && d({ kind: "phrase", id: z.id }),
                  children: [
                    a.jsxs("div", {
                      className: "word-top",
                      children: [
                        a.jsx("span", { className: "num", children: Y(f.from + v) }),
                        a.jsxs("span", { className: "tag", children: [z.category.icon, " ", z.category.ar] }),
                        a.jsx(ua, { on: u.has(z.id), onClick: () => h(z.id), label: "حفظ التعبير" }),
                      ],
                    }),
                    a.jsx(We, { as: "p", text: z.en, sid: `pc-${z.id}`, className: "phrase-en" }),
                    a.jsx("p", { className: "word-ar", style: { fontSize: "1.05rem" }, children: z.ar }),
                    a.jsxs("div", {
                      className: "card-tools",
                      style: { paddingTop: 0 },
                      children: [
                        a.jsx(re, {
                          text: z.en,
                          sid: `pc-${z.id}`,
                          accent: "US",
                          flag: "🇺🇸",
                          title: "نطق أمريكي",
                        }),
                        a.jsx(re, {
                          text: z.en,
                          sid: `pc-${z.id}`,
                          accent: "UK",
                          flag: "🇬🇧",
                          title: "نطق بريطاني",
                        }),
                        a.jsx(re, {
                          text: z.en,
                          sid: `pc-${z.id}`,
                          speed: "slow",
                          icon: "turtle",
                          title: "مبطّئ",
                        }),
                        a.jsx(re, {
                          text: z.en,
                          sid: `pc-${z.id}`,
                          speed: "fast",
                          icon: "rabbit",
                          title: "مسرّع",
                        }),
                        a.jsx("button", {
                          className: "mini",
                          "aria-label": "تدريب النطق",
                          onClick: (D) => {
                            (D.stopPropagation(),
                              d({ kind: "mic", text: z.en, ar: z.ar, label: "تدريب النطق — تعبير" }));
                          },
                          children: a.jsx(Z, { name: "mic" }),
                        }),
                        a.jsxs("span", {
                          className: "tag",
                          style: { marginInlineStart: "auto", background: "transparent" },
                          children: [
                            "التفاصيل ",
                            a.jsx(Z, { name: "arrow", className: "flip", style: { width: 14, height: 14 } }),
                          ],
                        }),
                      ],
                    }),
                  ],
                },
                z.id,
              ),
            ),
            !f.slice.length &&
              a.jsx(Qt, {
                title: "لا توجد تعبيرات مطابقة",
                text: "جرّب باباً آخر أو كلمة مختلفة.",
                action: a.jsx("button", {
                  className: "btn btn-primary",
                  onClick: () => {
                    (m(""), g("all"));
                  },
                  children: "اعرض كل التعبيرات",
                }),
              }),
            f.slice.length > 0 && a.jsx(yr, { w: f, noun: "تعبير", onMore: f.more }),
          ],
        }),
      ],
    })
  );
}
function ub() {
  const { savedRules: l, toggleRule: u, openModal: h } = Ae(),
    [d, y] = j.useState("all"),
    [m, k] = j.useState(new Set()),
    g = d === "all" ? di : di.filter((b) => b.id === d);
  return a.jsxs("div", {
    className: "container page",
    children: [
      a.jsx(Un, {
        kicker: "قواعد الإنجليزية",
        title: "قواعد",
        em: "مشروحة بالأمثلة",
        lead: `${Y(_s.length)} قاعدة موزّعة على ${Y(di.length)} أبواب — الصيغة، والاستخدام، والأمثلة المترجمة، والتنبيهات.`,
      }),
      a.jsxs("div", {
        className: "chips",
        style: { marginBottom: "1.6rem" },
        children: [
          a.jsx("button", {
            className: `chip ${d === "all" ? "on" : ""}`,
            onClick: () => y("all"),
            children: "الكل",
          }),
          di.map((b) =>
            a.jsxs(
              "button",
              {
                className: `chip ${d === b.id ? "on" : ""}`,
                onClick: () => y(b.id),
                children: [b.icon, " ", b.ar],
              },
              b.id,
            ),
          ),
        ],
      }),
      g.map((b) => {
        const p = m.has(b.id) || d === b.id,
          f = p ? b.items : b.items.slice(0, 4);
        return a.jsxs(
          "section",
          {
            className: "rule-block",
            children: [
              a.jsxs("div", {
                className: "rule-block-head",
                children: [
                  a.jsx("span", { className: "ci", children: b.icon }),
                  a.jsxs("div", {
                    style: { flex: 1 },
                    children: [
                      a.jsx("h2", { className: "h3", children: b.ar }),
                      a.jsxs("small", {
                        className: "muted",
                        lang: "en",
                        children: [b.en, " · ", Y(b.items.length), " قاعدة"],
                      }),
                    ],
                  }),
                  a.jsx("span", {
                    className: "tag gold",
                    style: { fontFamily: "var(--font-en)" },
                    children: [...new Set(b.items.map((T) => T.level))].join(" · "),
                  }),
                ],
              }),
              a.jsx("p", {
                className: "muted",
                style: { marginBottom: "1rem", maxWidth: "75ch" },
                children: b.intro,
              }),
              a.jsx("div", {
                className: "grid-2 stagger",
                children: f.map((T, z) => {
                  const v = `${b.id}-${z}`;
                  return a.jsxs(
                    "article",
                    {
                      className: "card hover rule-card",
                      style: { "--i": z % 8 },
                      role: "button",
                      tabIndex: 0,
                      onClick: () => h({ kind: "rule", id: v }),
                      onKeyDown: (D) => D.key === "Enter" && h({ kind: "rule", id: v }),
                      children: [
                        a.jsxs("div", {
                          className: "word-top",
                          children: [
                            a.jsx("span", { className: "num", children: Y(z + 1) }),
                            a.jsx("span", { className: "rule-lvl", children: T.level }),
                            a.jsx(ua, { on: l.has(v), onClick: () => u(v), label: "حفظ القاعدة" }),
                          ],
                        }),
                        a.jsx("strong", {
                          lang: "en",
                          dir: "ltr",
                          style: { fontFamily: "var(--font-en)", fontSize: "1.15rem", textAlign: "start" },
                          children: T.en,
                        }),
                        a.jsx("span", { className: "word-ar", style: { fontSize: "1rem" }, children: T.ar }),
                        a.jsx(We, { as: "code", className: "fcode", text: T.formula, sid: `g-${v}` }),
                        a.jsx("small", { className: "muted", children: kp(T.formula) }),
                        a.jsxs("div", {
                          className: "card-tools",
                          style: { paddingTop: ".2rem" },
                          children: [
                            a.jsx(re, { text: T.formula, sid: `g-${v}`, title: "اسمع الصيغة" }),
                            a.jsx("button", {
                              className: "mini",
                              "aria-label": "تدريب النطق",
                              onClick: (D) => {
                                (D.stopPropagation(),
                                  h({
                                    kind: "mic",
                                    text: T.examples?.[0]?.[0] || T.formula,
                                    ar: T.ar,
                                    label: "تدريب النطق — قاعدة",
                                  }));
                              },
                              children: a.jsx(Z, { name: "mic" }),
                            }),
                          ],
                        }),
                      ],
                    },
                    v,
                  );
                }),
              }),
              b.notes?.length > 0 &&
                a.jsxs("details", {
                  className: "acc",
                  style: { marginTop: "1rem" },
                  children: [
                    a.jsxs("summary", {
                      children: [
                        a.jsx(Z, { name: "info", style: { width: 20, height: 20 } }),
                        " ملاحظات سريعة (",
                        Y(b.notes.length),
                        ")",
                      ],
                    }),
                    a.jsx("div", {
                      className: "acc-body",
                      children: a.jsx("ul", {
                        style: { margin: 0, paddingInlineStart: "1.2rem", display: "grid", gap: ".4rem" },
                        children: b.notes.map((T, z) => a.jsx("li", { children: T }, z)),
                      }),
                    }),
                  ],
                }),
              b.items.length > 4 &&
                d !== b.id &&
                a.jsx("div", {
                  style: { textAlign: "center", marginTop: "1rem" },
                  children: a.jsxs("button", {
                    className: "btn btn-ghost",
                    onClick: () =>
                      k((T) => {
                        const z = new Set(T);
                        return (z.has(b.id) ? z.delete(b.id) : z.add(b.id), z);
                      }),
                    children: [
                      p ? "عرض أقل" : `عرض كل ${b.ar} (${Y(b.items.length)})`,
                      " ",
                      a.jsx(Z, { name: "chev", style: { transform: p ? "rotate(180deg)" : "none" } }),
                    ],
                  }),
                }),
            ],
          },
          b.id,
        );
      }),
    ],
  });
}
function hb({ route: l }) {
  const { isVerbSaved: u, toggleVerb: h, openModal: d } = Ae(),
    [y, m] = j.useState(l.params.get("q") || ""),
    [k, g] = j.useState("motion");
  j.useEffect(() => {
    l.params.get("q") && m(l.params.get("q") || "");
  }, [l.params]);
  const b = j.useMemo(() => {
      const z = Dd(y);
      return Nn.filter((v) => (k === "all" || v.cat === k) && (!y || z(v.v, v.ar, ...Vs(v.v, "verb"))));
    }, [y, k]),
    p = j.useMemo(
      () => [
        { id: "all", icon: "📚", title: "كل الأفعال", sub: "عرض القاموس بالكامل", count: Y(Nn.length) },
        ...Object.entries(Gs).map(([z, v]) => ({
          id: z,
          icon: v.icon,
          title: v.ar,
          sub: "أفعال هذا المجال",
          count: Y(v.items.length),
        })),
      ],
      [],
    ),
    f = fr(b, 20, y + k),
    T = !y && k === "all";
  return (
    j.useEffect(() => {
      T && f.to && Rd("verbs", f.to, f.total);
    }, [f.to, f.total, T]),
    a.jsxs("div", {
      className: "container page",
      children: [
        a.jsx(Un, {
          kicker: "الأفعال",
          title: "قاموس",
          em: "الأفعال",
          lead: `${Y(Nn.length)} فعل في ${Y(Object.keys(Gs).length)} باباً — مع الماضي والتصريف الثالث وصيغة الغائب.`,
        }),
        a.jsxs("div", {
          className: "toolbar",
          children: [
            a.jsx(Ld, { value: y, onChange: m, placeholder: "ابحث عن فعل بالعربية أو الإنجليزية…" }),
            a.jsx("div", {
              style: { minWidth: 280, flex: "0 1 340px" },
              children: a.jsx(Ed, {
                items: p,
                value: k,
                onChange: g,
                label: "اختر مجال الأفعال",
                placeholder: "ابحث عن مجال…",
                footer: `${Y(Object.keys(Gs).length)} مجالاً · ${Y(Nn.length)} فعل`,
              }),
            }),
          ],
        }),
        T && a.jsx(qd, { kind: "verbs", total: f.total, label: "فعل", current: f.to, onJump: f.jump }),
        a.jsxs("div", {
          style: { display: "grid", gap: ".8rem" },
          className: "stagger",
          children: [
            f.slice.map((z, v) =>
              a.jsxs(
                "article",
                {
                  className: "card hover verb-row",
                  style: { "--i": v % 10 },
                  role: "button",
                  tabIndex: 0,
                  onClick: () => d({ kind: "verb", v: z.v }),
                  onKeyDown: (D) => D.key === "Enter" && d({ kind: "verb", v: z.v }),
                  children: [
                    a.jsx("span", { className: "num", children: Y(f.from + v) }),
                    a.jsxs("div", {
                      children: [
                        a.jsxs("div", {
                          className: "row",
                          children: [
                            a.jsx(We, {
                              as: "strong",
                              text: z.v,
                              sid: `v-${z.cat}-${z.v}-${v}`,
                              className: "word-en",
                            }),
                            a.jsx("span", { className: "word-ar", children: z.ar }),
                          ],
                        }),
                        a.jsxs("div", {
                          className: "verb-forms",
                          children: [
                            a.jsxs("span", { children: ["الماضي ", a.jsx("i", { children: z.ps })] }),
                            a.jsxs("span", { children: ["التصريف الثالث ", a.jsx("i", { children: z.pp })] }),
                            a.jsxs("span", { children: ["he/she ", a.jsx("i", { children: z.s })] }),
                          ],
                        }),
                        a.jsx(da, { word: z.v, kind: "verb", ar: z.ar }),
                      ],
                    }),
                    a.jsxs("div", {
                      className: "card-tools",
                      style: { paddingTop: 0, marginTop: 0, flexWrap: "nowrap" },
                      children: [
                        a.jsx(re, { text: z.v, sid: `v-${z.cat}-${z.v}-${v}`, title: "نطق عادي" }),
                        a.jsx(re, {
                          text: z.v,
                          sid: `v-${z.cat}-${z.v}-${v}`,
                          speed: "slow",
                          icon: "turtle",
                          title: "مبطّئ",
                        }),
                        a.jsx(re, {
                          text: `${z.v}, ${z.ps}, ${z.pp}`,
                          sid: `vf-${z.cat}-${z.v}-${v}`,
                          icon: "book",
                          title: "اسمع التصريفات",
                        }),
                        a.jsx(ua, { on: u(z.v), onClick: () => h(z.v, z.ar), label: "احفظ الفعل" }),
                      ],
                    }),
                  ],
                },
                z.cat + z.v + v,
              ),
            ),
            !f.slice.length &&
              a.jsx(Qt, { title: "لا يوجد فعل بهذا الاسم", text: "جرّب كلمة أخرى بالإنجليزية أو بالعربية." }),
            f.slice.length > 0 && a.jsx(yr, { w: f, noun: "فعل", onMore: f.more }),
          ],
        }),
      ],
    })
  );
}
function cb(l, u = 1300) {
  const [h, d] = j.useState(0),
    y = j.useRef(!1),
    m = j.useRef(null);
  return (
    j.useEffect(() => {
      const k = m.current;
      if (!k) return;
      const g = document.documentElement.classList.contains("reduce-motion"),
        b = new IntersectionObserver(
          ([p]) => {
            if (!p.isIntersecting || y.current) return;
            if (((y.current = !0), g)) return d(l);
            const f = performance.now(),
              T = (z) => {
                const v = Math.min(1, (z - f) / u);
                (d(Math.round(l * (1 - Math.pow(1 - v, 3)))), v < 1 && requestAnimationFrame(T));
              };
            requestAnimationFrame(T);
          },
          { threshold: 0.3 },
        );
      return (b.observe(k), () => b.disconnect());
    }, [l, u]),
    [h, m]
  );
}
function qs({ n: l, label: u, plus: h }) {
  const [d, y] = cb(l);
  return a.jsxs("div", {
    className: "card stat",
    ref: y,
    children: [
      a.jsxs("strong", { children: [Y(d), h ? "+" : ""] }),
      a.jsx("span", { children: u }),
    ],
  });
}
const mb = [
  {
    p: "words",
    i: "📖",
    t: "الكلمات",
    d: `${Y(gt.words)} كلمة ومصطلح في ${Y(gt.categories)} مجالاً`,
  },
  {
    p: "verbs",
    i: "🏃",
    t: "الأفعال",
    d: `${Y(gt.verbs)} فعل مع كل تصريفاته`,
  },
  { p: "phrases", i: "💬", t: "التعبيرات", d: `${Y(gt.phrases)} تعبيراً يومياً في ${Y(gt.phraseGroups)} باباً` },
  { p: "grammar", i: "🧩", t: "القواعد", d: `${Y(gt.rules)} قاعدة مشروحة بالأمثلة` },
  { p: "learning", i: "🎓", t: "مركز التعلّم", d: "مستويات CEFR ومسار PTE Academic مع ملفات PDF" },
  { p: "speech", i: "🎤", t: "تدريب النطق", d: "المايك يسمعك ويقيّم نطقك" },
  { p: "translate", i: "🌐", t: "الترجمة", d: "ترجمة فورية بين ١٠ لغات" },
  { p: "saved", i: "❤️", t: "مكتبتي", d: "كل ما حفظته + استماع واختبار كتابة" },
];
function pb() {
  const { saved: l, savedPhrases: u, savedRules: h, savedVerbs: d, openModal: y } = Ae(),
    [m, k] = j.useState(""),
    [g, b] = j.useState(!1),
    p = j.useMemo(
      () =>
        ["Hello", "Family", "Journey", "Knowledge"].map((D) => Nt.find((H) => H.en === D)).filter(Boolean),
      [],
    ),
    f = j.useMemo(() => Nt.slice(0, 40).map((D) => D.en), []),
    T = l.size + u.size + h.size + d.length,
    z = [...l]
      .slice(-6)
      .reverse()
      .map((D) => Us(D))
      .filter(Boolean),
    v = g ? Zt : Zt.slice(0, 12);
  return a.jsxs("div", {
    className: "page",
    children: [
      a.jsxs("section", {
        className: "container hero",
        "aria-labelledby": "hero-title",
        children: [
          a.jsxs("div", {
            className: "hero-grid",
            children: [
              a.jsxs("div", {
                children: [
                  a.jsxs("p", {
                    className: "signature hero-made",
                    lang: "ar",
                    children: [
                      a.jsx("span", { className: "gem", "aria-hidden": "true", children: "✦" }),
                      a.jsx("span", { className: "txt", children: "صنع بإحسان" }),
                      a.jsx("span", { className: "gem", "aria-hidden": "true", children: "✦" }),
                    ],
                  }),
                  a.jsx("span", { className: "eyebrow", children: "قاموس عربي–إنجليزي ومساحة تعلّم متكاملة" }),
                  a.jsxs("h1", {
                    id: "hero-title",
                    children: [
                      "عبّر بالإنجليزية",
                      a.jsx("br", {}),
                      a.jsx("em", {
                        className: "grad",
                        style: { fontStyle: "normal" },
                        children: "بثقة ووضوح.",
                      }),
                    ],
                  }),
                  a.jsx("p", {
                    className: "lead",
                    children:
                      "اعثر على المعنى في سياقه، واستمع للنطق مع تتبّع الكلمات لحظة بلحظة، وتعلّم استخدام الكلمة — كل ذلك في تجربة واحدة صُمّمت للمتعلّم العربي.",
                  }),
                  a.jsx("form", {
                    className: "hero-search",
                    onSubmit: (D) => {
                      (D.preventDefault(), bd("words", m ? { q: m } : void 0));
                    },
                    children: a.jsxs("label", {
                      className: "field",
                      children: [
                        a.jsx(Z, { name: "search" }),
                        a.jsx("input", {
                          value: m,
                          onChange: (D) => k(D.target.value),
                          placeholder: "ابحث بالعربية أو الإنجليزية… مثل: سفر، doctor",
                          "aria-label": "ابحث في القاموس",
                        }),
                        a.jsx("button", { className: "btn btn-primary", type: "submit", children: "بحث" }),
                      ],
                    }),
                  }),
                  a.jsxs("div", {
                    className: "try-row",
                    children: [
                      a.jsx("span", { children: "جرّب البحث:" }),
                      ["hello", "سفر", "doctor", "طعام", "environment"].map((D) =>
                        a.jsx(
                          "button",
                          { className: "chip", onClick: () => bd("words", { q: D }), children: D },
                          D,
                        ),
                      ),
                    ],
                  }),
                ],
              }),
              a.jsxs("div", {
                className: "hero-art",
                "aria-hidden": "false",
                children: [
                  a.jsx("div", { className: "hero-orb" }),
                  p
                    .map((D) =>
                      a.jsxs(
                        "div",
                        {
                          className: "float-card",
                          style: { cursor: "pointer" },
                          onClick: () => y({ kind: "word", id: D.id }),
                          role: "button",
                          tabIndex: 0,
                          onKeyDown: (H) => H.key === "Enter" && y({ kind: "word", id: D.id }),
                          children: [
                            a.jsx("span", { className: "em", children: D.emoji }),
                            a.jsxs("div", {
                              children: [
                                a.jsx(We, { as: "b", text: D.en, sid: `hero-${D.id}` }),
                                a.jsx("small", { children: D.ar }),
                              ],
                            }),
                            a.jsx(re, { text: D.en, sid: `hero-${D.id}` }),
                          ],
                        },
                        D.id,
                      ),
                    )
                    .slice(0, 3),
                ],
              }),
            ],
          }),
          a.jsxs("div", {
            className: "stat-row",
            children: [
              a.jsx(qs, { n: gt.words, label: "كلمة ومصطلح" }),
              a.jsx(qs, { n: gt.categories, label: "مجالاً منظّماً" }),
              a.jsx(qs, { n: gt.phraseGroups, label: "باباً للتعبيرات" }),
              a.jsx(qs, { n: gt.rules, label: "قاعدة مشروحة" }),
            ],
          }),
        ],
      }),
      a.jsxs("div", {
        className: "marquee",
        "aria-hidden": "true",
        children: [
          a.jsx("div", {
            className: "marquee-track",
            children: [...f, ...f].map((D, H) => a.jsx("span", { className: "chip", children: D }, H)),
          }),
          a.jsx("div", {
            className: "marquee-track",
            children: [...f, ...f].map((D, H) => a.jsx("span", { className: "chip", children: D }, H)),
          }),
        ],
      }),
      a.jsxs("section", {
        className: "container section",
        id: "categories",
        children: [
          a.jsxs("div", {
            className: "section-head",
            children: [
              a.jsxs("div", {
                children: [
                  a.jsx("span", { className: "eyebrow", children: "ابدأ رحلتك من هنا" }),
                  a.jsxs("h2", {
                    className: "h2",
                    style: { marginTop: ".4rem" },
                    children: ["استكشف حسب ", a.jsx("em", { children: "المجال" })],
                  }),
                  a.jsxs("p", {
                    className: "muted",
                    children: [Y(gt.categories), " مجالاً منظّماً — اختر مجالاً لتظهر كلماته فوراً."],
                  }),
                ],
              }),
              a.jsx(F.DomainsMenu, { domains: Zt, onPick: (D) => bd("words", { cat: D.id }) }),
            ],
          }),
          a.jsx("div", {
            className: "grid-cards stagger",
            style: { gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))" },
            children: v.map((D, H) =>
              a.jsxs(
                "button",
                {
                  className: "card hover cat-card",
                  style: { "--i": H % 12 },
                  onClick: () => bd("words", { cat: D.id }),
                  children: [
                    a.jsx("span", { className: "ci", children: D.icon }),
                    a.jsxs("span", {
                      children: [
                        a.jsx("b", { children: D.ar }),
                        a.jsxs("small", { lang: "en", children: [D.en, " · ", Y(D.wordList.length)] }),
                      ],
                    }),
                  ],
                },
                D.id,
              ),
            ),
          }),
          a.jsx("div", {
            className: "show-all-row",
            children: a.jsx("button", {
              className: "btn btn-ghost",
              onClick: () => b(!g),
              "aria-expanded": g,
              children: g ? "عرض أقل" : `عرض كل المجالات (${Y(gt.categories)})`,
            }),
          }),
        ],
      }),
      a.jsx("section", {
        className: "container section",
        "aria-label": "مكتبتي",
        children: a.jsxs("div", {
          className: "card",
          style: {
            display: "flex",
            gap: "1.4rem",
            alignItems: "center",
            flexWrap: "wrap",
            padding: "1.6rem",
          },
          children: [
            a.jsxs("div", {
              style: { flex: 1, minWidth: 240 },
              children: [
                a.jsx("span", { className: "eyebrow", children: "مكتبتي" }),
                a.jsxs("h2", {
                  className: "h2",
                  style: { marginTop: ".4rem" },
                  children: ["كلماتك ", a.jsx("em", { children: "المحفوظة" }), " في مكان واحد"],
                }),
                z.length > 0 &&
                  a.jsx("div", {
                    className: "related",
                    style: { marginTop: "1rem" },
                    children: z.map(
                      (D) =>
                        D &&
                        a.jsx(
                          "button",
                          { onClick: () => y({ kind: "word", id: D.id }), lang: "en", children: D.en },
                          D.id,
                        ),
                    ),
                  }),
              ],
            }),
            a.jsxs("div", {
              style: { textAlign: "center" },
              children: [
                a.jsx("b", {
                  style: {
                    fontFamily: "var(--font-display)",
                    fontSize: "3rem",
                    display: "block",
                    lineHeight: 1,
                  },
                  children: Y(T),
                }),
                a.jsx("small", { className: "muted", children: "عنصر محفوظ" }),
              ],
            }),
            a.jsxs("a", {
              className: "btn btn-primary",
              href: Xe("saved"),
              children: ["افتح مكتبتي ", a.jsx(Z, { name: "arrow", className: "flip" })],
            }),
          ],
        }),
      }),
      a.jsxs("section", {
        className: "container section",
        "aria-label": "أقسام الموقع",
        children: [
          a.jsx("div", {
            className: "section-head",
            children: a.jsxs("div", {
              children: [
                a.jsx("span", { className: "eyebrow", children: "كل ما تحتاجه" }),
                a.jsxs("h2", {
                  className: "h2",
                  style: { marginTop: ".4rem" },
                  children: ["أقسام ", a.jsx("em", { children: "لُغتي" })],
                }),
              ],
            }),
          }),
          a.jsx("div", {
            className: "grid-cards stagger",
            style: { gridTemplateColumns: "repeat(auto-fill,minmax(270px,1fr))" },
            children: mb.map((D, H) =>
              a.jsxs(
                "a",
                {
                  href: Xe(D.p),
                  className: "card hover tile",
                  style: { "--i": H },
                  children: [
                    a.jsx("span", { className: "ico", children: D.i }),
                    a.jsx("h3", { children: D.t }),
                    a.jsx("p", { children: D.d }),
                    a.jsxs("span", {
                      className: "go",
                      children: ["افتح القسم ", a.jsx(Z, { name: "arrow" })],
                    }),
                  ],
                },
                D.p,
              ),
            ),
          }),
        ],
      }),
    ],
  });
}
const zp = {
    A1: {
      title: "بداية يومك",
      goal: "عبارات أساسية للتعريف بنفسك وطلب الأشياء.",
      words: [
        ["hello", "مرحباً"],
        ["water", "ماء"],
        ["today", "اليوم"],
      ],
      verbs: [
        ["live", "يسكن / يعيش"],
        ["want", "يريد"],
      ],
      phrase: ["Could I have some water, please?", "ممكن ماء من فضلك؟"],
      grammar: ["I am / You are", "ضمير + be للتعريف والحالة"],
      reading: "Mona lives in Madinah. She studies English every day. Today, she is reading at home.",
      question: "Where does Mona live?",
      options: ["Madinah", "London", "Cairo"],
      answer: 0,
    },
    A2: {
      title: "خطط وتجارب قريبة",
      goal: "التحدث عن الخبرات والخطط اليومية.",
      words: [
        ["appointment", "موعد"],
        ["usually", "عادةً"],
        ["journey", "رحلة"],
      ],
      verbs: [
        ["prepare", "يحضّر"],
        ["decide", "يقرر"],
      ],
      phrase: ["I have already booked the tickets.", "لقد حجزت التذاكر بالفعل."],
      grammar: ["Present perfect", "have/has + التصريف الثالث للخبرة أو الأثر الحالي"],
      reading:
        "Omar has visited Jeddah twice. This weekend, he is going to meet his cousins and explore the old town.",
      question: "What is Omar planning to do this weekend?",
      options: ["Meet his cousins", "Move house", "Take an exam"],
      answer: 0,
    },
    B1: {
      title: "رأي مدعوم بأسباب",
      goal: "شرح وجهة نظرك وربط الأفكار بوضوح.",
      words: [
        ["benefit", "فائدة"],
        ["challenge", "تحدٍ"],
        ["reliable", "موثوق"],
      ],
      verbs: [
        ["recommend", "يوصي"],
        ["improve", "يحسّن"],
      ],
      phrase: ["From my perspective, the main benefit is…", "من وجهة نظري، الفائدة الأساسية هي…"],
      grammar: ["Linking ideas", "although / because / therefore لربط السبب والتباين والنتيجة"],
      reading:
        "Public transport can reduce traffic because fewer people need to drive. Although new routes require investment, reliable services can make commuting easier.",
      question: "What is one possible benefit of reliable public transport?",
      options: ["Easier commuting", "More traffic", "Fewer routes"],
      answer: 0,
    },
    B2: {
      title: "مقارنة وتحليل",
      goal: "مقارنة الخيارات وشرح المفاضلات بأسلوب دقيق.",
      words: [
        ["trade-off", "مفاضلة"],
        ["evidence", "دليل"],
        ["sustainable", "مستدام"],
      ],
      verbs: [
        ["evaluate", "يقيّم"],
        ["allocate", "يخصص"],
      ],
      phrase: ["The evidence suggests a more balanced approach.", "تشير الأدلة إلى نهج أكثر توازناً."],
      grammar: ["Hedging claims", "may / appears to / is likely to لتجنب التعميم غير المدعوم"],
      reading:
        "Remote work may widen access to employment, particularly for people outside major cities. However, its benefits appear to depend on team practices and access to suitable technology.",
      question: "According to the passage, what may the benefits depend on?",
      options: ["Team practices and technology", "Office size alone", "Commuting distance only"],
      answer: 0,
    },
    C1: {
      title: "حجة متماسكة",
      goal: "بناء حجة دقيقة مع الاعتراف بالاعتراضات.",
      words: [
        ["nuance", "دقة أو تفصيل دقيق"],
        ["implication", "دلالة / أثر ضمني"],
        ["coherent", "متماسك"],
      ],
      verbs: [
        ["substantiate", "يدعم بالدليل"],
        ["reconcile", "يوفّق بين"],
      ],
      phrase: ["This interpretation warrants a closer look.", "يستحق هذا التفسير نظرة أكثر تدقيقاً."],
      grammar: ["Concession and rebuttal", "While X is valid, it does not necessarily follow that Y."],
      reading:
        "A single productivity metric can clarify priorities, yet it may obscure differences in task complexity. A coherent evaluation therefore pairs quantitative indicators with contextual review.",
      question: "Why should a metric be paired with contextual review?",
      options: [
        "It may hide differences in task complexity",
        "It always measures every task perfectly",
        "It removes the need for evidence",
      ],
      answer: 0,
    },
    C2: {
      title: "دقة الأسلوب والسجل",
      goal: "اختيار صياغة دقيقة تناسب غرضاً وجمهوراً محددين.",
      words: [
        ["unequivocal", "قاطع / لا لبس فيه"],
        ["provisional", "مؤقت"],
        ["salient", "بارز / جدير بالانتباه"],
      ],
      verbs: [
        ["circumscribe", "يحدّ / يرسم نطاقاً"],
        ["extrapolate", "يستنتج بالاستقراء"],
      ],
      phrase: [
        "That conclusion is not borne out by the available evidence.",
        "لا تسند الأدلة المتاحة ذلك الاستنتاج.",
      ],
      grammar: ["Register and qualification", "ميّز بين claim وfinding، وقيّد الاستنتاج بحدود العينة والسياق."],
      reading:
        "The observed association is salient, but the sampling frame circumscribes the inference. Any extrapolation beyond the studied population should therefore remain provisional.",
      question: "What does the passage say about extrapolating beyond the sample?",
      options: [
        "The inference should remain cautious",
        "It is automatically conclusive",
        "The sample is irrelevant",
      ],
      answer: 0,
    },
  },
  gb = {
    A1: "مبتدئ تمهيدي",
    A2: "مبتدئ متقدم",
    B1: "متوسط",
    B2: "فوق المتوسط",
    C1: "متقدم",
    C2: "إتقان متقدم",
  },
  sa = Object.keys(zp),
  Ad = new Set(
    "a an the i you he she it we they me my your his her is am are be have do go come make get want need like love eat drink sleep live work play school home family friend mother father water food day night good bad big small new old happy help hello name time year number one two three four five six seven eight nine ten today tomorrow yesterday here there where what who when please thank sorry yes no not and but or in on at to from with for this that these those can will walk run read write speak listen look see take give find buy ask tell know feel study house door room table book pen bag city country people man woman child".split(
      /\s+/,
    ),
  ),
  xp = new Set(
    "arrive travel journey hotel airport ticket train bus visit invite appointment medicine doctor healthy exercise weather season early late before after during already yet ever never just because although important problem decide plan explain describe compare order return carry send receive wait borrow lend choose prepare remember forget finish start learn teach practice understand improve change move cook wash clean build drive ride swim holiday restaurant market shopping price cost map direction lost reason result idea message meeting weekend family member neighbor library course lesson question answer sentence story language".split(
      /\s+/,
    ),
  ),
  Tp = new Set(
    "achieve advise affect allow appear argue arrange avoid benefit cause challenge communicate consider continue create culture develop environment experience familiar goal happen however increase include influence issue manage opportunity opinion organize participate perform perhaps prevent provide purpose reduce relationship require research resource result solution suggest support technology traditional useful value volunteer likely evidence policy community transport society".split(
      /\s+/,
    ),
  ),
  Hs = (l = "") => {
    const u = String(l).toLowerCase();
    return /daily|everyday|family|food|home|greet|number|color|colour|basic/.test(u)
      ? "A1"
      : /travel|shop|health|school|city|weather|restaurant|transport|routine/.test(u)
        ? "A2"
        : /academic|science|technology|legal|medical|engineering|finance|politic|research|linguistic/.test(u)
          ? "B2"
          : "B1";
  },
  fb = new Set(
    "a an the and or but if to of in on at by for from with as is am are was were be been being i you he she it we they me my your his her our their this that these those who what when where which how do does did can will would could should have has had not so very".split(),
  );
function yb(l, u, h) {
  if (Ad.has(l)) return 0;
  if (xp.has(l)) return 1;
  if (Tp.has(l)) return 2;
  const d = l.length;
  return /academic|engineering|medical|law|biology|physics|chemistry|mathematics|computing|finance/i.test(
    u || "",
  )
    ? d >= 14
      ? 5
      : 4
    : d >= 16
      ? 5
      : d >= 13
        ? 4
        : d >= 10
          ? 3
          : d >= 8
            ? 2
            : d >= 6
              ? 1
              : 0;
}
function bb(l, u, h, d) {
  if (sa.includes(d)) return d;
  const m = (
    String(l || "")
      .toLowerCase()
      .match(/[a-z]+(?:[-'][a-z]+)*/g) || []
  ).filter((g) => !fb.has(g));
  if (h === "قاعدة") return d || "B1";
  if (!m.length) return Hs(u);
  let k = Math.max(...m.map((g) => yb(g, u)));
  if (h === "تعبير" && m.length <= 3 && k === 0) return Hs(u) === "B1" ? "A2" : Hs(u);
  if (h === "كلمة" || h === "فعل") {
    const g = m[0];
    Ad.has(g) ? (k = 0) : xp.has(g) ? (k = 1) : Tp.has(g) && (k = 2);
  }
  return (k === 0 && Hs(u) !== "A1" && !Ad.has(m[0]) && (k = 1), sa[k]);
}
function Ws(l, u, h, d) {
  return bb(l, u, h, d);
}
const Id = [
    {
      id: "read-aloud",
      section: "speaking-writing",
      name: "Read Aloud · القراءة بصوت عالٍ",
      skill: "التحدث والقراءة",
      kind: "speak",
      prompt: "اقرأ المقطع بصوت واضح، مع وقفات طبيعية عند علامات الترقيم.",
      script:
        "Urban gardens can provide fresh produce, create welcoming public spaces, and help residents learn about local ecosystems.",
      tip: "ركّز على وضوح الكلمات والإيقاع، ثم استخدم مدرّب النطق إن توفر المايك.",
    },
    {
      id: "repeat-sentence",
      section: "speaking-writing",
      name: "Repeat Sentence · تكرار الجملة",
      skill: "الاستماع والتحدث",
      kind: "speak",
      prompt: "اسمع الجملة مرة، ثم كررها من الذاكرة دون قراءة النص أولاً.",
      script: "The library will remain open later during the examination period.",
      tip: "قسّم الجملة إلى مجموعات معنى قصيرة واحتفظ بترتيب الكلمات.",
    },
    {
      id: "describe-image",
      section: "speaking-writing",
      name: "Describe Image · وصف صورة",
      skill: "التحدث",
      kind: "speak",
      prompt: "صف بيانات الرسم: ابدأ بالفكرة العامة، ثم قارن القيم واذكر ملاحظة ختامية.",
      script:
        "The chart compares weekly visits to three community activities. Reading club: 24 visits; walking group: 18; gardening workshop: 12.",
      chart: !0,
      tip: "لا تسرد كل رقم وحده؛ قارن الأعلى والأقل واذكر اتجاهاً واضحاً.",
    },
    {
      id: "retell-lecture",
      section: "speaking-writing",
      name: "Re-tell Lecture · إعادة سرد محاضرة",
      skill: "الاستماع والتحدث",
      kind: "speak",
      prompt: "استمع للنص وسجّل الفكرة الرئيسة ونقطتين داعمتين، ثم أعد صياغتهما.",
      script:
        "A coastal research team monitored water quality at five locations. After heavy rain, measurements near the river mouth changed more than those farther along the coast. Researchers recommend regular sampling because weather and tides can affect the results.",
      tip: "اذكر الموضوع والنتيجة وأهم دليل، واستخدم كلماتك.",
    },
    {
      id: "short-question",
      section: "speaking-writing",
      name: "Answer Short Question · إجابة قصيرة",
      skill: "الاستماع",
      kind: "fill",
      prompt: "استمع للسؤال التدريبي ثم أجب بكلمة أو كلمتين.",
      script: "Which instrument measures temperature?",
      answer: "thermometer",
      accept: ["thermometer"],
      tip: "أجب بكلمة أو عبارة قصيرة ومباشرة.",
    },
    {
      id: "group-discussion",
      section: "speaking-writing",
      name: "Summarize Group Discussion · تلخيص نقاش",
      skill: "الاستماع والتحدث",
      kind: "speak",
      prompt: "استمع لآراء المجموعة، ثم لخّص موقف كل متحدث ونقطة الاتفاق أو الاختلاف.",
      script:
        "Lina supports a later library closing time because evening students need quiet study space. Omar agrees but asks for more staff and safe transport. Hana suggests a two-week pilot and a short survey before a permanent change.",
      tip: "انسب الفكرة لصاحبها، واربط بين الآراء، ثم اختم بالاقتراح المشترك.",
    },
    {
      id: "situation",
      section: "speaking-writing",
      name: "Respond to a Situation · الرد على موقف",
      skill: "التحدث",
      kind: "speak",
      prompt:
        "زميلك لم يرسل الجزء المطلوب من مشروع المجموعة، والعرض غداً. تحدث إليه بأدب، وضّح الموعد، واقترح طريقة سريعة للتنسيق.",
      tip: "استخدم نبرة مناسبة واطلب المطلوب بوضوح مع اقتراح عملي.",
    },
    {
      id: "summarize-written",
      section: "speaking-writing",
      name: "Summarize Written Text · تلخيص نص",
      skill: "القراءة والكتابة",
      kind: "text",
      prompt: "اكتب ملخصاً من جملة واحدة للنص التالي، محافظاً على الفكرة الرئيسة والتفصيل الداعم.",
      script:
        "Several neighbourhoods are far from the central library. The city is considering a mobile library that would visit schools and community centres. The service could improve access to books, but its success depends on reliable schedules and materials suited to different ages.",
      tip: "اجمع الفكرة الرئيسة وسبباً أو نتيجة في جملة واحدة مترابطة.",
    },
    {
      id: "essay",
      section: "speaking-writing",
      name: "Write Essay · كتابة مقال",
      skill: "الكتابة",
      kind: "text",
      prompt:
        "هل ينبغي أن توفر المدن مساحات خضراء أكثر حتى لو تطلب ذلك تقليل مواقف السيارات؟ ناقش رأيك بحجتين ومثال وخاتمة.",
      tip: "نظّم إجابتك: موقف واضح، حجج، مثال، ثم خاتمة. هذا تدريب كتابي غير مُقيّم.",
    },
    {
      id: "rw-blanks",
      section: "reading",
      name: "Reading & Writing: Fill in the Blanks · إكمال مشترك",
      skill: "القراءة والكتابة",
      kind: "cloze",
      prompt:
        "A good study plan helps learners ___ their time, ___ realistic goals, and review material at regular ___.",
      gaps: [
        ["manage", "borrow", "avoid"],
        ["set", "lose", "hide"],
        ["intervals", "windows", "roads"],
      ],
      answers: ["manage", "set", "intervals"],
      tip: "استخدم معنى الجملة والتلازم النحوي لاختيار كل كلمة.",
    },
    {
      id: "read-multi",
      section: "reading",
      name: "Multiple Choice, Multiple Answers · متعدد الإجابات",
      skill: "القراءة",
      kind: "multi",
      prompt: "اقرأ الفقرة ثم اختر كل فكرتين تدعمهما.",
      script:
        "A neighbourhood repair café invites residents to mend small household items with volunteer guidance. The events reduce waste and allow people to share practical skills. Organizers say the sessions are not a replacement for certified repairs involving safety-critical equipment.",
      options: [
        "The events can help reduce waste.",
        "The café teaches practical skills.",
        "The café certifies every electrical repair.",
        "Residents must buy new items.",
      ],
      answers: [0, 1],
      tip: "قد توجد أكثر من إجابة صحيحة؛ تجنب اختيار عبارة لا يذكرها النص.",
    },
    {
      id: "reorder",
      section: "reading",
      name: "Re-order Paragraphs · ترتيب الفقرات",
      skill: "القراءة",
      kind: "order",
      prompt: "رتّب الجمل لبناء فقرة مترابطة.",
      items: [
        "As a result, the team adjusted its watering schedule.",
        "At first, seedlings in the rooftop garden dried quickly.",
        "They then added a simple moisture sensor to each planter.",
        "The sensor showed that afternoon sun was the main cause.",
      ],
      answer: [3, 0, 2, 1],
      tip: "ابدأ بالجملة التي تقدم المشكلة، وابحث عن الضمائر والروابط الزمنية.",
    },
    {
      id: "read-drag-blanks",
      section: "reading",
      name: "Reading: Fill in the Blanks · إكمال مفردات",
      skill: "القراءة",
      kind: "cloze",
      prompt:
        "The museum extended its hours to ___ visitors who work during the day. The change was ___ after a public survey.",
      gaps: [
        ["accommodate", "interrupt", "prevent"],
        ["introduced", "forgotten", "divided"],
      ],
      answers: ["accommodate", "introduced"],
      tip: "انتبه للمعنى ولشكل الكلمة الذي يناسب موقع الفراغ.",
    },
    {
      id: "read-single",
      section: "reading",
      name: "Multiple Choice, Single Answer · اختيار واحد",
      skill: "القراءة",
      kind: "single",
      prompt:
        "اقرأ النص: A campus bike-share trial placed repair kits beside docking stations. During the first month, reports of minor delays fell, although the university has not yet evaluated long-term costs. ما النتيجة التي يذكرها النص؟",
      options: [
        "انخفضت بلاغات التأخير البسيط في الشهر الأول.",
        "تم إثبات انخفاض التكاليف على المدى الطويل.",
        "توقفت خدمة الدراجات بالكامل.",
      ],
      answer: 0,
      tip: "اختر العبارة المدعومة مباشرة بالنص، ولا تستنتج ما لم يذكره.",
    },
    {
      id: "summarize-spoken",
      section: "listening",
      name: "Summarize Spoken Text · تلخيص مسموع",
      skill: "الاستماع والكتابة",
      kind: "text",
      prompt: "استمع للمقطع التدريبي، ثم اكتب ملخصاً يضم الفكرة الرئيسة والتفاصيل المهمة.",
      script:
        "A regional museum introduced free guided tours on the first Saturday of each month. Attendance increased after local schools shared the schedule with families. The museum now plans to collect visitor feedback before adding tours in other languages.",
      tip: "التقط من المتحدث: المبادرة، أثرها، والخطوة القادمة.",
    },
    {
      id: "listen-multi",
      section: "listening",
      name: "Multiple Choice, Multiple Answers · اختيار متعدد (استماع)",
      skill: "الاستماع",
      kind: "multi",
      prompt: "استمع إلى المقطع ثم اختر كل سببين دفعا الفريق لتغيير موعد الرحلة.",
      script:
        "The field team moved its departure to early morning. The forecast predicted strong afternoon winds, and the earlier start also gave researchers more daylight to inspect the northern site. The bus timetable was unchanged.",
      options: [
        "توقع رياح قوية بعد الظهر.",
        "الحاجة إلى وقت أطول لفحص الموقع الشمالي.",
        "تغيير جدول الحافلة.",
        "إلغاء زيارة الموقع.",
      ],
      answers: [0, 1],
      tip: "احتفظ بسببين منفصلين من التسجيل؛ لا تختر تفصيلاً نفاه المتحدث.",
    },
    {
      id: "listen-blanks",
      section: "listening",
      name: "Fill in the Blanks · إكمال نص مسموع",
      skill: "الاستماع والكتابة",
      kind: "fill",
      prompt:
        "استمع للنص واكتب الكلمة الناقصة: The workshop begins at ___ and all participants should bring a notebook.",
      script: "The workshop begins at nine and all participants should bring a notebook.",
      answer: "nine",
      accept: ["nine", "9"],
      tip: "استمع للكلمة قبل الفراغ وبعده، وراجع التهجئة.",
    },
    {
      id: "highlight-summary",
      section: "listening",
      name: "Highlight Correct Summary · اختيار أفضل ملخص",
      skill: "الاستماع والقراءة",
      kind: "single",
      prompt: "استمع إلى المقطع واختر الملخص الأدق.",
      script:
        "A town tested refill stations at two parks. Weekend use was high, while weekday use remained low. The council will use these results to decide where to install the next stations.",
      options: [
        "اختبرت البلدة محطات إعادة تعبئة، واختلف استخدامها بين نهاية الأسبوع وأيامه، وستستند للنتائج في اختيار مواقع جديدة.",
        "أغلقت البلدة الحدائق لأن محطات المياه لم تعمل.",
        "استخدم السكان المحطات بالتساوي كل يوم، لذلك لن تتغير المواقع.",
      ],
      answer: 0,
      tip: "قارن كل خيار بالفكرة والنتيجة معاً، لا بكلمة مشتركة فقط.",
    },
    {
      id: "listen-single",
      section: "listening",
      name: "Multiple Choice, Single Answer · استماع واختيار",
      skill: "الاستماع",
      kind: "single",
      prompt: "استمع ثم اختر ما الذي طلبته المتحدثة من فريقها.",
      script:
        "Please upload the revised diagrams before Thursday afternoon so I can include them in the final report.",
      options: ["رفع الرسوم المعدلة قبل ظهر الخميس.", "إلغاء التقرير النهائي.", "حجز قاعة للاجتماع."],
      answer: 0,
      tip: "ركز على الفعل المطلوب والموعد.",
    },
    {
      id: "missing-word",
      section: "listening",
      name: "Select Missing Word · اختيار الكلمة الأخيرة",
      skill: "الاستماع",
      kind: "single",
      prompt: "استمع للمقطع واختر الكلمة التي تكمل المعنى.",
      script:
        "Before publishing the results, the researchers checked the figures a second time to make sure they were…",
      options: ["accurate", "delicious", "crowded"],
      answer: 0,
      tip: "اجمع بين توقع المعنى والسياق الذي سمعته.",
    },
    {
      id: "highlight-incorrect",
      section: "listening",
      name: "Highlight Incorrect Words · تحديد الاختلاف",
      skill: "الاستماع والقراءة",
      kind: "highlight",
      prompt: "استمع إلى الصوت ثم علّم الكلمات في النص المكتوب التي تختلف عن التسجيل.",
      script: "The evening course meets in the science building on Tuesdays.",
      display: "The evening class meets in the science hall on Tuesday.",
      wrong: ["class", "hall", "Tuesday"],
      tip: "تابع النص كلمة كلمة، وميّز اختلاف المفرد والجمع والكلمات القريبة.",
    },
    {
      id: "dictation",
      section: "listening",
      name: "Write from Dictation · إملاء",
      skill: "الاستماع والكتابة",
      kind: "dictation",
      prompt: "استمع إلى الجملة واكتبها كاملة مع ترتيب الكلمات والتهجئة الصحيحة.",
      script: "Please return the borrowed books to the front desk by Friday.",
      answer: "Please return the borrowed books to the front desk by Friday.",
      tip: "اكتب الكلمات التي تتذكرها بالترتيب ثم راجع أدوات التعريف وحروف الجر.",
    },
  ],
  Fs = {
    foundation: [
      "read-aloud",
      "short-question",
      "rw-blanks",
      "read-single",
      "listen-blanks",
      "listen-single",
      "dictation",
    ],
    intermediate: [
      "repeat-sentence",
      "retell-lecture",
      "situation",
      "read-multi",
      "read-drag-blanks",
      "listen-multi",
      "highlight-summary",
      "missing-word",
    ],
    advanced: [
      "describe-image",
      "group-discussion",
      "summarize-written",
      "essay",
      "reorder",
      "summarize-spoken",
      "highlight-incorrect",
    ],
    mock: Id.map((l) => l.id),
    all: Id.map((l) => l.id),
  },
  kb = "modulepreload",
  vb = function (l, u) {
    return new URL(l, u).href;
  },
  rp = {},
  hi = function (u, h, d) {
    let y = Promise.resolve();
    if (h && h.length > 0) {
      let p = function (f) {
        return Promise.all(
          f.map((T) =>
            Promise.resolve(T).then(
              (z) => ({ status: "fulfilled", value: z }),
              (z) => ({ status: "rejected", reason: z }),
            ),
          ),
        );
      };
      const k = document.getElementsByTagName("link"),
        g = document.querySelector("meta[property=csp-nonce]"),
        b = g?.nonce || g?.getAttribute("nonce");
      y = p(
        h.map((f) => {
          if (((f = vb(f, d)), f in rp)) return;
          rp[f] = !0;
          const T = f.endsWith(".css"),
            z = T ? '[rel="stylesheet"]' : "";
          if (d)
            for (let D = k.length - 1; D >= 0; D--) {
              const H = k[D];
              if (H.href === f && (!T || H.rel === "stylesheet")) return;
            }
          else if (document.querySelector(`link[href="${f}"]${z}`)) return;
          const v = document.createElement("link");
          if (
            ((v.rel = T ? "stylesheet" : kb),
            T || (v.as = "script"),
            (v.crossOrigin = ""),
            (v.href = f),
            b && v.setAttribute("nonce", b),
            document.head.appendChild(v),
            T)
          )
            return new Promise((D, H) => {
              (v.addEventListener("load", D),
                v.addEventListener("error", () => H(new Error(`Unable to preload CSS for ${f}`))));
            });
        }),
      );
    }
    function m(k) {
      const g = new Event("vite:preloadError", { cancelable: !0 });
      if (((g.payload = k), window.dispatchEvent(g), !g.defaultPrevented)) throw k;
    }
    return y.then((k) => {
      for (const g of k || []) g.status === "rejected" && m(g.reason);
      return u().catch(m);
    });
  };
let ip = null;
function zb() {
  return (
    (ip ||= hi(() => Promise.resolve().then(() => ek), void 0, import.meta.url).then((l) =>
      new Function(
        l.default +
          `
;return {TR_LANGS, TR_ORDER, TR_TOPICS, TR_ROWS, trTranslate};`,
      )(),
    )),
    ip
  );
}
let sp = null;
function xb() {
  return (
    (sp ||= Promise.all([
      hi(() => Promise.resolve().then(() => nk), void 0, import.meta.url),
      hi(() => Promise.resolve().then(() => ak), void 0, import.meta.url),
      hi(() => Promise.resolve().then(() => sk), void 0, import.meta.url),
    ]).then(([l, u, h]) => {
      const d = {};
      return (
        new Function("window", l.default)(d),
        new Function("window", u.default)(d),
        new Function("window", h.default)(d),
        {
          resources: d.LUGHATY_PTE_RESOURCES,
          handouts: d.LUGHATY_PTE_HANDOUTS,
          bank: d.LUGHATY_PTE_WEEKLY_BANK,
        }
      );
    })),
    sp
  );
}
const Tb = (l, u) => {
    try {
      return JSON.parse(localStorage.getItem(l) || "");
    } catch {
      return u;
    }
  },
  Sp = (l, u) => {
    const [h, d] = j.useState(() => Tb(l, u));
    return (
      j.useEffect(() => {
        try {
          localStorage.setItem(l, JSON.stringify(h));
        } catch {}
      }, [l, h]),
      [h, d]
    );
  };
function Sb() {
  const [l, u] = j.useState(null);
  return (
    j.useEffect(() => {
      xb().then(u);
    }, []),
    l
  );
}
function Ab(l) {
  const { toast: u } = Ae();
  return async (h, d) => {
    const y = `./pdfs/${h}${d ? `#page=${d}` : ""}`;
    try {
      const m = await fetch(`./pdfs/${h}`, { method: "HEAD" }),
        k = m.headers.get("content-type") || "";
      if (m.ok && /pdf/i.test(k)) {
        window.open(y, "_blank", "noopener");
        return;
      }
    } catch {}
    (u("الملف الأصلي غير مرفوع على الخادم بعد — نعرض لك محتواه داخل الموقع"), l(h));
  };
}
const pi = {
  "collocations.pdf": { tab: "colloc", cls: "c1", label: "التلازمات" },
  "academic-vocabulary.pdf": { tab: "vocab", cls: "c2", label: "المفردات" },
  "grammar-workbook.pdf": { tab: "grammar", cls: "c3", label: "القواعد" },
  "speaking-writing-templates.pdf": { tab: "templates", cls: "c4", label: "القوالب" },
  "weekly-practice-07-13-dec-2026.pdf": { tab: "weekly", cls: "c5", label: "أسبوعي ١" },
  "weekly-practice-14-20-dec-2026.pdf": { tab: "weekly", cls: "c6", label: "أسبوعي ٢" },
};
function Ib() {
  const { toast: l } = Ae(),
    [u, h] = j.useState(() =>
      sa.includes(localStorage.getItem("lughaty-cefr-level") || "")
        ? localStorage.getItem("lughaty-cefr-level")
        : "A1",
    ),
    [d, y] = Sp("lughaty-learning-progress", {}),
    [m, k] = j.useState("lesson"),
    [g, b] = j.useState(null),
    [p, f] = j.useState("all"),
    [T, z] = j.useState(""),
    v = zp[u];
  j.useEffect(() => {
    (localStorage.setItem("lughaty-cefr-level", u), b(null));
  }, [u]);
  const D = j.useMemo(() => {
      const G = [];
      return (
        Nt.forEach((C) =>
          G.push({
            id: "w-" + C.id,
            type: "كلمة",
            en: C.en,
            ar: C.ar,
            category: C.category.ar,
            level: Ws(C.en, C.category.en || C.category.ar, "كلمة"),
          }),
        ),
        Vn.forEach((C) =>
          G.push({
            id: "p-" + C.id,
            type: "تعبير",
            en: C.en,
            ar: C.ar,
            category: C.category.ar,
            level: Ws(C.en, C.category.en || C.category.ar, "تعبير"),
          }),
        ),
        _s.forEach((C) =>
          G.push({
            id: "r-" + C.id,
            type: "قاعدة",
            en: C.en,
            ar: C.ar,
            category: C.section.ar,
            level: Ws(C.en, C.section.en || C.section.ar, "قاعدة", C.level),
          }),
        ),
        Nn.forEach((C) =>
          G.push({
            id: "v-" + C.cat + "-" + C.v,
            type: "فعل",
            en: C.v,
            ar: C.ar,
            category: C.catAr,
            level: Ws(C.v, C.catAr, "فعل"),
          }),
        ),
        G
      );
    }, []),
    H = j.useMemo(() => Object.fromEntries(sa.map((G) => [G, D.filter((C) => C.level === G)])), [D]),
    Q = j.useMemo(() => {
      const G = T.trim().toLowerCase();
      return H[u].filter(
        (C) =>
          (p === "all" || C.type === p) &&
          (!G || [C.en, C.ar, C.category].some((N) => N.toLowerCase().includes(G))),
      );
    }, [H, u, p, T]),
    I = fr(Q, 36, u + p + T),
    ne = Object.values(d).filter(Boolean).length;
  return a.jsxs("div", {
    children: [
      a.jsxs("div", {
        className: "section-head",
        style: { marginTop: "1.6rem" },
        children: [
          a.jsxs("div", {
            children: [
              a.jsx("span", { className: "eyebrow", children: "مسار الإنجليزية العامة" }),
              a.jsxs("h2", {
                className: "h2",
                style: { marginTop: ".4rem" },
                children: ["اختر ", a.jsx("em", { children: "مستواك" })],
              }),
            ],
          }),
          a.jsxs("span", {
            className: "tag gold",
            children: ["أنجزت ", Y(ne), " من ", Y(sa.length), " مستويات — تقدّمك محفوظ"],
          }),
        ],
      }),
      a.jsx("div", {
        className: "level-rail",
        role: "tablist",
        "aria-label": "مستويات CEFR",
        children: sa.map((G) =>
          a.jsxs(
            "button",
            {
              role: "tab",
              "aria-selected": u === G,
              className: `level ${u === G ? "on" : ""}`,
              onClick: () => h(G),
              children: [
                d[G] && a.jsx("span", { className: "done", children: "✓" }),
                a.jsx("b", { children: G }),
                a.jsx("small", { children: gb[G] }),
              ],
            },
            G,
          ),
        ),
      }),
      a.jsxs("div", {
        className: "seg",
        style: { marginBottom: "1.2rem" },
        children: [
          a.jsx("button", {
            "aria-pressed": m === "lesson",
            onClick: () => k("lesson"),
            children: "الدرس والتدريب",
          }),
          a.jsxs("button", {
            "aria-pressed": m === "library",
            onClick: () => k("library"),
            children: ["مكتبة الكلمات ", a.jsx("small", { children: Y(H[u].length) })],
          }),
        ],
      }),
      m === "lesson"
        ? a.jsxs(
            "article",
            {
              style: { animation: "pageIn .45s var(--ease) both" },
              children: [
                a.jsxs("div", {
                  className: "card",
                  style: {
                    marginBottom: "1rem",
                    background: "linear-gradient(135deg,var(--accent-soft),var(--surface))",
                  },
                  children: [
                    a.jsxs("span", { className: "tag", children: ["CEFR · ", u, " · درس تمهيدي"] }),
                    a.jsx("h2", { className: "h2", style: { marginTop: ".6rem" }, children: v.title }),
                    a.jsx("p", { className: "muted", children: v.goal }),
                  ],
                }),
                a.jsxs("div", {
                  className: "lesson-grid",
                  children: [
                    a.jsxs("section", {
                      className: "card",
                      children: [
                        a.jsx("h3", {
                          className: "h3",
                          style: { marginBottom: ".6rem" },
                          children: "كلمات المستوى",
                        }),
                        v.words.map(([G, C]) =>
                          a.jsxs(
                            "div",
                            {
                              className: "term",
                              children: [
                                a.jsx("b", { lang: "en", children: G }),
                                a.jsx("span", { children: C }),
                                a.jsx(re, { text: G, sid: `lw-${u}-${G}` }),
                              ],
                            },
                            G,
                          ),
                        ),
                      ],
                    }),
                    a.jsxs("section", {
                      className: "card",
                      children: [
                        a.jsx("h3", {
                          className: "h3",
                          style: { marginBottom: ".6rem" },
                          children: "أفعال مهمة",
                        }),
                        v.verbs.map(([G, C]) =>
                          a.jsxs(
                            "div",
                            {
                              className: "term",
                              children: [
                                a.jsx("b", { lang: "en", children: G }),
                                a.jsx("span", { children: C }),
                                a.jsx(re, { text: G, sid: `lv-${u}-${G}` }),
                              ],
                            },
                            G,
                          ),
                        ),
                      ],
                    }),
                    a.jsxs("section", {
                      className: "card wide",
                      style: { display: "grid", gap: ".8rem" },
                      children: [
                        a.jsx("h3", { className: "h3", children: "تعبير + قاعدة" }),
                        a.jsx(We, {
                          as: "blockquote",
                          className: "quote",
                          text: v.phrase[0],
                          sid: `lp-${u}`,
                        }),
                        a.jsxs("div", {
                          className: "audio-bar",
                          children: [
                            a.jsx(re, {
                              text: v.phrase[0],
                              sid: `lp-${u}`,
                              accent: "US",
                              variant: "pill",
                              flag: "🇺🇸",
                              label: "أمريكي",
                            }),
                            a.jsx(re, {
                              text: v.phrase[0],
                              sid: `lp-${u}`,
                              accent: "UK",
                              variant: "pill",
                              flag: "🇬🇧",
                              label: "بريطاني",
                            }),
                          ],
                        }),
                        a.jsx("p", { children: v.phrase[1] }),
                        a.jsxs("div", {
                          className: "note",
                          children: [
                            a.jsx(Z, {
                              name: "info",
                              style: { width: 22, height: 22, flex: "none", color: "var(--gold)" },
                            }),
                            a.jsxs("span", {
                              children: [
                                a.jsx("b", { lang: "en", children: v.grammar[0] }),
                                " — ",
                                v.grammar[1],
                              ],
                            }),
                          ],
                        }),
                      ],
                    }),
                    a.jsxs("section", {
                      className: "card wide",
                      style: { display: "grid", gap: ".6rem" },
                      children: [
                        a.jsx("h3", { className: "h3", children: "قراءة قصيرة" }),
                        a.jsx(We, { as: "p", text: v.reading, sid: `lr-${u}`, className: "quote" }),
                        a.jsxs("div", {
                          className: "audio-bar",
                          children: [
                            a.jsx(re, {
                              text: v.reading,
                              sid: `lr-${u}`,
                              variant: "pill",
                              label: "استمع للقراءة",
                            }),
                            a.jsx(re, {
                              text: v.reading,
                              sid: `lr-${u}`,
                              speed: "slow",
                              icon: "turtle",
                              title: "مبطّئ",
                            }),
                          ],
                        }),
                        a.jsx("b", {
                          style: { marginTop: ".6rem" },
                          lang: "en",
                          dir: "ltr",
                          children: v.question,
                        }),
                        a.jsx("div", {
                          children: v.options.map((G, C) =>
                            a.jsx(
                              "button",
                              {
                                className: `answer ${g === null ? "" : C === v.answer ? "ok" : g === C ? "bad" : ""}`,
                                style: { direction: "ltr", textAlign: "start" },
                                onClick: () => {
                                  (b(C), playSfx(C === v.answer ? "ok" : "bad"), l(C === v.answer ? "إجابة صحيحة 🎉" : "حاول مرة أخرى"));
                                },
                                children: G,
                              },
                              C,
                            ),
                          ),
                        }),
                        a.jsx("button", {
                          className: "btn btn-primary",
                          style: { justifySelf: "start", marginTop: ".6rem" },
                          onClick: () => {
                            (y({ ...d, [u]: !0 }), l(`أنجزت درس ${u}`));
                          },
                          children: d[u] ? "راجع الدرس مرة أخرى ✓" : "أنهيت الدرس",
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            },
            u,
          )
        : a.jsxs("div", {
            children: [
              a.jsxs("div", {
                className: "toolbar",
                children: [
                  a.jsxs("label", {
                    className: "field",
                    children: [
                      a.jsx(Z, { name: "search" }),
                      a.jsx("input", {
                        type: "search",
                        value: T,
                        onChange: (G) => z(G.target.value),
                        placeholder: `ابحث في مكتبة ${u}…`,
                        "aria-label": "بحث",
                      }),
                    ],
                  }),
                  a.jsx("div", {
                    className: "seg",
                    children: ["all", "كلمة", "فعل", "تعبير", "قاعدة"].map((G) =>
                      a.jsx(
                        "button",
                        { "aria-pressed": p === G, onClick: () => f(G), children: G === "all" ? "الكل" : G },
                        G,
                      ),
                    ),
                  }),
                ],
              }),
              a.jsxs("div", {
                className: "grid-cards",
                style: { gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))" },
                children: [
                  I.slice.map((G) =>
                    a.jsxs(
                      "div",
                      {
                        className: "colloc",
                        children: [
                          a.jsxs("span", {
                            style: { display: "grid", gap: ".1rem" },
                            children: [
                              a.jsx("b", { lang: "en", children: G.en }),
                              a.jsx("span", { style: { textAlign: "start" }, children: G.ar }),
                              a.jsxs("small", { className: "muted", children: [G.type, " · ", G.category] }),
                            ],
                          }),
                          a.jsx(re, { text: G.en, sid: `lib-${G.id}` }),
                        ],
                      },
                      G.id,
                    ),
                  ),
                  !I.slice.length && a.jsx(Qt, { title: "لا توجد نتائج" }),
                  I.slice.length > 0 && a.jsx(yr, { w: I, noun: "عنصراً", onMore: I.more }),
                ],
              }),
            ],
          }),
    ],
  });
}
function jb({ task: l, done: u, onDone: h }) {
  const { openModal: d, toast: y } = Ae(),
    [m, k] = j.useState([]),
    [g, b] = j.useState([]),
    [p, f] = j.useState(""),
    [T, z] = j.useState([]),
    [v, D] = j.useState([]),
    [H, Q] = j.useState(null),
    I = l.kind,
    ne = (N) => {
      (Q(N), playSfx(N ? "ok" : "bad"), y(N ? "إجابة صحيحة ✓" : "راجع الإجابة وحاول مرة أخرى"), N && h());
    },
    G = (N) =>
      N.toLowerCase()
        .replace(/[^a-z0-9 ]/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    C = p.trim() ? p.trim().split(/\s+/).length : 0;
  return a.jsxs("div", {
    className: "card",
    style: { display: "grid", gap: "1rem", background: "var(--surface-2)" },
    children: [
      a.jsx("p", { children: l.prompt }),
      l.script &&
        ["speak", "text", "multi", "single", "fill", "cloze", "dictation", "highlight"].includes(I) &&
        (I === "speak" ||
          l.section === "listening" ||
          (I === "text" && l.id === "summarize-written") ||
          (I === "multi" && l.section === "reading")) &&
        (I === "dictation" || l.section === "listening"
          ? a.jsxs("div", {
              className: "audio-bar",
              children: [
                a.jsx(re, { text: l.script, sid: `t-${l.id}`, variant: "round", title: "استمع" }),
                a.jsx(re, {
                  text: l.script,
                  sid: `t-${l.id}`,
                  speed: "slow",
                  variant: "pill",
                  icon: "turtle",
                  label: "أبطأ",
                }),
                a.jsx("span", { className: "muted", children: "استمع إلى المقطع — لن يظهر النص قبل الحل" }),
              ],
            })
          : a.jsxs(a.Fragment, {
              children: [
                a.jsx(We, { as: "p", text: l.script, sid: `t-${l.id}`, className: "quote" }),
                a.jsxs("div", {
                  className: "audio-bar",
                  children: [
                    a.jsx(re, { text: l.script, sid: `t-${l.id}`, variant: "pill", label: "استمع" }),
                    I === "speak" &&
                      a.jsxs("button", {
                        className: "pill-btn",
                        onClick: () => d({ kind: "mic", text: l.script, label: l.name.split("·")[0] }),
                        children: [a.jsx(Z, { name: "mic" }), " سجّل نطقك"],
                      }),
                  ],
                }),
              ],
            })),
      l.chart &&
        a.jsx("div", {
          className: "chart",
          "aria-label": "رسم بياني تدريبي",
          children: [
            ["Reading club", 24],
            ["Walking group", 18],
            ["Gardening workshop", 12],
          ].map(([N, O]) =>
            a.jsxs(
              "div",
              {
                className: "bar",
                children: [
                  a.jsx("span", { children: N }),
                  a.jsx("i", { style: { width: `${O * 3.4}%` } }),
                  a.jsx("b", { children: O }),
                ],
              },
              N,
            ),
          ),
        }),
      I === "speak" &&
        !l.script &&
        a.jsxs("button", {
          className: "pill-btn",
          style: { justifySelf: "start" },
          onClick: () => d({ kind: "mic", text: l.prompt.slice(0, 80), label: l.name.split("·")[0] }),
          children: [a.jsx(Z, { name: "mic" }), " سجّل إجابتك"],
        }),
      (I === "single" || I === "multi") &&
        a.jsx("div", {
          children: l.options.map((N, O) => {
            const F = m.includes(O),
              J = I === "multi" ? l.answers.includes(O) : l.answer === O,
              pe = H === null ? (F ? "sel" : "") : J ? "ok" : F ? "bad" : "";
            return a.jsxs(
              "button",
              {
                className: `answer ${pe}`,
                onClick: () => {
                  H === null && k(I === "multi" ? (F ? m.filter((ke) => ke !== O) : [...m, O]) : [O]);
                },
                children: [I === "multi" ? (F ? "☑ " : "☐ ") : F ? "◉ " : "○ ", N],
              },
              O,
            );
          }),
        }),
      I === "cloze" &&
        a.jsxs("div", {
          style: { display: "grid", gap: ".8rem" },
          children: [
            a.jsx("p", {
              lang: "en",
              dir: "ltr",
              style: { fontFamily: "var(--font-en)", fontSize: "1.1rem", textAlign: "start" },
              children: l.prompt,
            }),
            l.gaps.map((N, O) =>
              a.jsxs(
                "div",
                {
                  className: "row",
                  children: [
                    a.jsx("b", { children: Y(O + 1) }),
                    N.map((F) => {
                      const J = g[O] === F,
                        pe = H === null ? (J ? "on" : "") : F === l.answers[O] ? "on" : "";
                      return a.jsx(
                        "button",
                        {
                          className: `chip ${pe}`,
                          style:
                            J && H !== null && F !== l.answers[O]
                              ? { borderColor: "var(--bad)", color: "var(--bad)" }
                              : {},
                          onClick: () =>
                            H === null &&
                            b((ke) => {
                              const ve = [...ke];
                              return ((ve[O] = F), ve);
                            }),
                          children: F,
                        },
                        F,
                      );
                    }),
                  ],
                },
                O,
              ),
            ),
          ],
        }),
      I === "fill" &&
        a.jsx("label", {
          className: "field",
          style: { direction: "ltr" },
          children: a.jsx("input", {
            value: p,
            onChange: (N) => f(N.target.value),
            placeholder: "اكتب الإجابة…",
            "aria-label": "الإجابة",
            style: { fontFamily: "var(--font-en)" },
          }),
        }),
      (I === "text" || I === "dictation") &&
        a.jsxs(a.Fragment, {
          children: [
            a.jsx("textarea", {
              className: "hub-textarea",
              value: p,
              onChange: (N) => f(N.target.value),
              placeholder: I === "dictation" ? "اكتب ما تسمعه…" : "اكتب إجابتك هنا…",
              "aria-label": "إجابتك",
            }),
            I === "text" && a.jsxs("small", { className: "muted", children: ["عدد الكلمات: ", Y(C)] }),
          ],
        }),
      I === "order" &&
        a.jsxs("div", {
          style: { display: "grid", gap: ".5rem" },
          children: [
            l.items.map((N, O) => {
              const F = T.indexOf(O);
              return a.jsxs(
                "button",
                {
                  className: "order-item",
                  style: F >= 0 ? { borderColor: "var(--accent)", background: "var(--accent-soft)" } : {},
                  onClick: () => H === null && z(F >= 0 ? T.filter((J) => J !== O) : [...T, O]),
                  children: [a.jsx("b", { children: F >= 0 ? Y(F + 1) : "•" }), N],
                },
                O,
              );
            }),
            a.jsx("button", {
              className: "btn btn-ghost btn-sm",
              style: { justifySelf: "start" },
              onClick: () => {
                (z([]), Q(null));
              },
              children: "إعادة الترتيب",
            }),
          ],
        }),
      I === "highlight" &&
        a.jsx("p", {
          dir: "ltr",
          lang: "en",
          style: { fontFamily: "var(--font-en)", fontSize: "1.15rem", lineHeight: 2.2, textAlign: "start" },
          children: String(l.display)
            .split(" ")
            .map((N, O) => {
              const F = N.replace(/[.,]/g, ""),
                J = v.includes(F);
              return a.jsxs(
                "span",
                {
                  children: [
                    a.jsx("button", {
                      className: `word-pick ${J ? "on" : ""}`,
                      onClick: () => H === null && D(J ? v.filter((pe) => pe !== F) : [...v, F]),
                      style: H !== null && l.wrong.includes(F) ? { outline: "2px solid var(--ok)" } : {},
                      children: N,
                    }),
                    " ",
                  ],
                },
                O,
              );
            }),
        }),
      a.jsxs("div", {
        className: "row",
        children: [
          I === "speak" || (I === "text" && !1)
            ? a.jsx("button", {
                className: "btn btn-primary btn-sm",
                onClick: () => {
                  (h(), y("تم تسجيل التدريب ✓"));
                },
                children: "أنهيت التدريب",
              })
            : a.jsx("button", {
                className: "btn btn-primary btn-sm",
                onClick: () => {
                  I === "single"
                    ? ne(m[0] === l.answer)
                    : I === "multi"
                      ? ne(m.length === l.answers.length && l.answers.every((N) => m.includes(N)))
                      : I === "cloze"
                        ? ne(l.answers.every((N, O) => g[O] === N))
                        : I === "fill"
                          ? ne((l.accept || [l.answer]).some((N) => G(N) === G(p)))
                          : I === "order"
                            ? ne(T.length === l.answer.length && l.answer.every((N, O) => T[O] === N))
                            : I === "highlight"
                              ? ne(v.length === l.wrong.length && l.wrong.every((N) => v.includes(N)))
                              : I === "dictation"
                                ? ne(G(p) === G(l.answer))
                                : (h(), y("تم تسجيل التدريب ✓"));
                },
                children: I === "text" ? "أنهيت الكتابة" : "تحقّق من الإجابة",
              }),
          u &&
            a.jsx("span", {
              className: "tag",
              style: { background: "var(--ok-soft)", color: "var(--ok)" },
              children: "✓ أنجزت هذه المهمة",
            }),
          H === !1 &&
            I === "dictation" &&
            a.jsx("span", { className: "tag", lang: "en", children: l.answer }),
          H === !1 && I === "fill" && a.jsx("span", { className: "tag", lang: "en", children: l.answer }),
        ],
      }),
      a.jsxs("div", {
        className: "note",
        children: [
          a.jsx(Z, { name: "info", style: { width: 20, height: 20, flex: "none", color: "var(--gold)" } }),
          a.jsx("span", { children: l.tip }),
        ],
      }),
    ],
  });
}
const op = [
    ["all", "كل المهارات", "🎯"],
    ["speaking-writing", "التحدث والكتابة", "🎤"],
    ["reading", "القراءة", "📖"],
    ["listening", "الاستماع", "🎧"],
  ],
  jd = [
    { id: "foundation", name: "تأسيس", sub: "ابدأ بالأساسيات واستراتيجيات المهام", color: "var(--accent)" },
    { id: "intermediate", name: "متوسط", sub: "وسّع المهارات وتدرّب على أنواع أكثر", color: "#D69E2E" },
    { id: "advanced", name: "متقدم", sub: "مهام متقدمة وتطبيقات مركّبة", color: "#DD6B20" },
    { id: "mock", name: "محاكاة كاملة", sub: "تتابع تدريبي يمرّ على كل أنواع المهام", color: "#C53030" },
  ];
function Cb() {
  const l = Sb(),
    [u, h] = j.useState("map"),
    [d, y] = j.useState("all"),
    m = Ab((g) => {
      const b = pi[g];
      b &&
        (h(b.tab),
        b.tab === "weekly" && y(g.includes("07-13") ? "0" : "1"),
        window.scrollTo({ top: 0, behavior: "smooth" }));
    }),
    k = [
      ["map", "خريطة المسار", "🧭"],
      ["tasks", "تدريب المهام", "🎯"],
      ["colloc", "التلازمات", "🔗"],
      ["vocab", "المفردات", "📚"],
      ["grammar", "القواعد", "🧩"],
      ["templates", "القوالب", "📝"],
      ["weekly", "المراجعة الأسبوعية", "🗓️"],
    ];
  return a.jsxs("div", {
    children: [
      a.jsxs("div", {
        className: "section-head",
        style: { marginTop: "1.6rem" },
        children: [
          a.jsxs("div", {
            children: [
              a.jsx("span", { className: "eyebrow", children: "PTE Academic" }),
              a.jsxs("h2", {
                className: "h2",
                style: { marginTop: ".4rem" },
                children: ["مسار ", a.jsx("em", { children: "التحضير للاختبار" })],
              }),
            ],
          }),
          a.jsx("span", { className: "tag gold", children: "٦ ملفات PDF · موزّعة على المستويات والمهارات" }),
        ],
      }),
      a.jsx("div", {
        className: "topic-tabs",
        role: "tablist",
        "aria-label": "أقسام PTE",
        children: k.map(([g, b, p]) =>
          a.jsxs(
            "button",
            {
              role: "tab",
              "aria-selected": u === g,
              onClick: () => h(g),
              children: [a.jsx("span", { children: p }), b],
            },
            g,
          ),
        ),
      }),
      a.jsx(
        "div",
        {
          style: { marginTop: "1.4rem", animation: "pageIn .4s var(--ease) both" },
          children: l
            ? a.jsxs(a.Fragment, {
                children: [
                  u === "map" && a.jsx(Mb, { d: l, open: m, go: (g) => h(g) }),
                  u === "tasks" && a.jsx(Bb, {}),
                  u === "colloc" && a.jsx(Db, { d: l, open: m }),
                  u === "vocab" && a.jsx(Eb, { d: l, open: m }),
                  u === "grammar" && a.jsx(Rb, { d: l, open: m }),
                  u === "templates" && a.jsx(qb, { d: l, open: m }),
                  u === "weekly" && a.jsx(Wb, { d: l, open: m, week: d, setWeek: y }),
                ],
              })
            : a.jsx("p", { className: "muted", children: "جارٍ تحميل مواد PTE…" }),
        },
        u,
      ),
    ],
  });
}
function Pb({ file: l, title: u, en: h, pages: d, summary: y, open: m, go: k, extra: g }) {
  const b = pi[l];
  return a.jsxs("article", {
    className: "card hover pdf-card",
    children: [
      a.jsxs("div", {
        className: "pdf-top",
        children: [
          a.jsxs("span", {
            className: `pdf-ico ${b?.cls || ""}`,
            "aria-hidden": "true",
            children: [a.jsx(Z, { name: "pdf" }), "PDF"],
          }),
          a.jsxs("div", {
            children: [
              a.jsx("h3", { children: u }),
              a.jsx("small", { className: "muted", lang: "en", children: h }),
              a.jsxs("div", {
                className: "pdf-meta",
                style: { marginTop: ".4rem" },
                children: [
                  a.jsxs("span", { className: "tag", children: [Y(d), " صفحة"] }),
                  a.jsx("span", {
                    className: "tag gold",
                    lang: "en",
                    style: { direction: "ltr" },
                    children: l,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      a.jsx("p", { className: "muted", style: { fontSize: ".93rem" }, children: y }),
      g,
      a.jsxs("div", {
        className: "pdf-actions",
        children: [
          a.jsxs("button", {
            className: "btn btn-primary btn-sm",
            onClick: () => m(l),
            "aria-label": `افتح الملف الأصلي ${l}`,
            children: [a.jsx(Z, { name: "pdf" }), " فتح الملف الأصلي"],
          }),
          a.jsxs("button", {
            className: "btn btn-ghost btn-sm",
            onClick: k,
            children: ["تصفّح محتواه ", a.jsx(Z, { name: "arrow", className: "flip" })],
          }),
        ],
      }),
    ],
  });
}
function Mb({ d: l, open: u, go: h }) {
  const d = l.resources,
    y = [
      ...d.docs.map((g) => ({ file: g.file, title: g.title, en: g.en, pages: g.pages, summary: g.summary })),
      ...d.predictionWeeks.map((g) => ({
        file: g.file,
        title: g.title,
        en: "Weekly Practice",
        pages: g.pages,
        summary: `${Y(g.totalTasks)} نوع مهمة موزّعة على التحدث والكتابة والقراءة والاستماع — مع أرقام الصفحات.`,
      })),
    ],
    m = [
      "collocations.pdf",
      "academic-vocabulary.pdf",
      "grammar-workbook.pdf",
      "speaking-writing-templates.pdf",
      ...d.predictionWeeks.map((g) => g.file),
    ];
  y.sort((g, b) => m.indexOf(g.file) - m.indexOf(b.file));
  const k = {
    foundation: {
      grammar: "المضارع، الماضي، المستقبل، أدوات التعريف (ص ٣–٩)",
      vocab: "Education & Research · Science & Technology · Environment & Climate",
      colloc: "A – F",
      tpl: "نصائح سريعة · الرد على موقف",
      weekly: "Read Aloud · Repeat Sentence · Answer Short Question",
    },
    intermediate: {
      grammar: "الأفعال الناقصة، الشرط، المبني للمجهول (ص ١٠–١٣)",
      vocab: "Society & Culture · Business & Economics",
      colloc: "G – P",
      tpl: "إعادة سرد المحاضرة · تلخيص مناقشة جماعية",
      weekly: "Re-tell Lecture · Group Discussion · Fill in the Blanks",
    },
    advanced: {
      grammar: "الجمل الموصولة، حروف الجر للبيانات (ص ١٤–١٦)",
      vocab: "Health & Psychology · Data & Trends",
      colloc: "Q – Z",
      tpl: "وصف الصورة · تلخيص نص · كتابة مقال",
      weekly: "Describe Image · Summarize Text · Write Essay · Re-order",
    },
    mock: {
      grammar: "تمارين ومفتاح الإجابات (ص ١٧–١٨)",
      vocab: "مراجعة المفردات السبع",
      colloc: "كل الحروف",
      tpl: "قائمة يوم الاختبار (ص ١٨–٢٠)",
      weekly: "الحزمتان الأسبوعيتان كاملتين (٦٧٢ صفحة)",
    },
  };
  return a.jsxs("div", {
    style: { display: "grid", gap: "2rem" },
    children: [
      a.jsxs("section", {
        children: [
          a.jsx("h3", { className: "h3", style: { marginBottom: ".4rem" }, children: "ملفات PTE الستة" }),
          a.jsxs("p", {
            className: "muted",
            style: { marginBottom: "1rem" },
            children: [
              "اضغط أيقونة ",
              a.jsx("b", { children: "PDF" }),
              " لفتح الملف الأصلي، أو «تصفّح محتواه» لقراءته منظّماً داخل الموقع.",
            ],
          }),
          a.jsx("div", {
            className: "grid-cards stagger",
            style: { gridTemplateColumns: "repeat(auto-fill,minmax(310px,1fr))" },
            children: y.map((g, b) =>
              a.jsx(
                "div",
                { style: { "--i": b }, children: a.jsx(Pb, { ...g, open: u, go: () => h(pi[g.file].tab) }) },
                g.file,
              ),
            ),
          }),
        ],
      }),
      a.jsxs("section", {
        children: [
          a.jsx("h3", {
            className: "h3",
            style: { marginBottom: "1rem" },
            children: "الخطة التدريجية: كل مستوى وما يناسبه",
          }),
          a.jsx("div", {
            className: "roadmap",
            children: jd.map((g) =>
              a.jsxs(
                "div",
                {
                  className: "card stage",
                  style: { borderTopColor: g.color },
                  children: [
                    a.jsx("h3", { children: g.name }),
                    a.jsx("p", { className: "muted", style: { fontSize: ".88rem" }, children: g.sub }),
                    a.jsxs("span", { className: "tag", children: [Y(Fs[g.id].length), " مهمة تدريب"] }),
                    a.jsxs("ul", {
                      children: [
                        a.jsx("li", {
                          children: a.jsxs("span", {
                            children: [a.jsx("b", { children: "قواعد:" }), " ", k[g.id].grammar],
                          }),
                        }),
                        a.jsx("li", {
                          children: a.jsxs("span", {
                            children: [a.jsx("b", { children: "مفردات:" }), " ", k[g.id].vocab],
                          }),
                        }),
                        a.jsx("li", {
                          children: a.jsxs("span", {
                            children: [a.jsx("b", { children: "تلازمات:" }), " ", k[g.id].colloc],
                          }),
                        }),
                        a.jsx("li", {
                          children: a.jsxs("span", {
                            children: [a.jsx("b", { children: "قوالب:" }), " ", k[g.id].tpl],
                          }),
                        }),
                        a.jsx("li", {
                          children: a.jsxs("span", {
                            children: [a.jsx("b", { children: "أسبوعي:" }), " ", k[g.id].weekly],
                          }),
                        }),
                      ],
                    }),
                    a.jsx("button", {
                      className: "btn btn-soft btn-sm",
                      style: { marginTop: "auto" },
                      onClick: () => {
                        (localStorage.setItem("lughaty-pte-stage", g.id), h("tasks"));
                      },
                      children: "ابدأ هذا المستوى",
                    }),
                  ],
                },
                g.id,
              ),
            ),
          }),
        ],
      }),
      a.jsxs("section", {
        children: [
          a.jsx("h3", { className: "h3", style: { marginBottom: "1rem" }, children: "حسب المهارة" }),
          a.jsx("div", {
            className: "grid-cards",
            style: { gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))" },
            children: [
              [
                "🎤",
                "التحدث",
                "Read Aloud · Repeat · Describe Image · Re-tell · Respond",
                ["templates", "weekly"],
              ],
              ["✍️", "الكتابة", "Summarize Written Text · Write Essay", ["templates", "colloc", "grammar"]],
              ["📖", "القراءة", "Fill in the Blanks · Re-order · Multiple Choice", ["vocab", "weekly"]],
              ["🎧", "الاستماع", "Summarize Spoken · Fill in Blanks · Dictation", ["weekly", "tasks"]],
            ].map(([g, b, p, f]) =>
              a.jsxs(
                "div",
                {
                  className: "card",
                  children: [
                    a.jsx("span", { style: { fontSize: "1.8rem" }, children: g }),
                    a.jsx("h3", { className: "h3", style: { margin: ".4rem 0" }, children: b }),
                    a.jsx("p", {
                      className: "muted",
                      style: { fontSize: ".88rem", direction: "ltr", textAlign: "start" },
                      children: p,
                    }),
                    a.jsx("div", {
                      className: "chips",
                      style: { marginTop: ".7rem" },
                      children: f.map((T) =>
                        a.jsx(
                          "button",
                          {
                            className: "chip",
                            onClick: () => h(T),
                            children: {
                              templates: "القوالب",
                              weekly: "الأسبوعي",
                              colloc: "التلازمات",
                              grammar: "القواعد",
                              vocab: "المفردات",
                              tasks: "التدريب",
                            }[T],
                          },
                          T,
                        ),
                      ),
                    }),
                  ],
                },
                b,
              ),
            ),
          }),
        ],
      }),
    ],
  });
}
function Bb() {
  const [l, u] = j.useState(() => localStorage.getItem("lughaty-pte-stage") || "foundation"),
    [h, d] = j.useState("all"),
    [y, m] = j.useState(null),
    [k, g] = Sp("lughaty-pte-progress", {}),
    b = Id.filter((f) => Fs[l].includes(f.id) && (h === "all" || f.section === h)),
    p = Fs[l].filter((f) => k[f]).length;
  return a.jsxs("div", {
    style: { display: "grid", gap: "1.2rem" },
    children: [
      a.jsxs("div", {
        className: "toolbar",
        style: { marginBottom: 0 },
        children: [
          a.jsx("div", {
            className: "seg",
            children: jd.map((f) =>
              a.jsx(
                "button",
                {
                  "aria-pressed": l === f.id,
                  onClick: () => {
                    (u(f.id), localStorage.setItem("lughaty-pte-stage", f.id));
                  },
                  children: f.name,
                },
                f.id,
              ),
            ),
          }),
          a.jsx("div", {
            className: "seg",
            children: op.map(([f, T, z]) =>
              a.jsxs("button", { "aria-pressed": h === f, onClick: () => d(f), children: [z, " ", T] }, f),
            ),
          }),
          a.jsxs("span", { className: "tag gold", children: ["أنجزت ", Y(p), " / ", Y(Fs[l].length)] }),
        ],
      }),
      a.jsxs("p", {
        className: "muted",
        children: [jd.find((f) => f.id === l)?.sub, ". تدريبات أصلية غير رسمية — النتائج للتعلّم فقط."],
      }),
      a.jsxs("div", {
        style: { display: "grid", gap: ".7rem" },
        children: [
          b.map((f) =>
            a.jsxs(
              "div",
              {
                children: [
                  a.jsxs("button", {
                    className: "card hover",
                    style: {
                      width: "100%",
                      textAlign: "start",
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                      font: "inherit",
                      color: "inherit",
                      cursor: "pointer",
                    },
                    onClick: () => m(y === f.id ? null : f.id),
                    "aria-expanded": y === f.id,
                    children: [
                      a.jsxs("span", {
                        className: "tag",
                        children: [op.find((T) => T[0] === f.section)?.[2], " ", f.skill],
                      }),
                      a.jsx("b", { style: { flex: 1 }, lang: "en", children: f.name }),
                      k[f.id] &&
                        a.jsx("span", {
                          className: "tag",
                          style: { background: "var(--ok-soft)", color: "var(--ok)" },
                          children: "✓",
                        }),
                      a.jsx(Z, {
                        name: "chev",
                        style: {
                          width: 18,
                          height: 18,
                          transform: y === f.id ? "rotate(180deg)" : "none",
                          transition: "transform .3s",
                        },
                      }),
                    ],
                  }),
                  y === f.id &&
                    a.jsx("div", {
                      style: { marginTop: ".5rem", animation: "pageIn .35s var(--ease) both" },
                      children: a.jsx(
                        jb,
                        { task: f, done: !!k[f.id], onDone: () => g({ ...k, [f.id]: !0 }) },
                        f.id,
                      ),
                    }),
                ],
              },
              f.id,
            ),
          ),
          !b.length &&
            a.jsx(Qt, {
              title: "لا مهام لهذه المهارة في هذا المستوى",
              text: "اختر مهارة أخرى أو مستوى «محاكاة كاملة».",
            }),
        ],
      }),
    ],
  });
}
function Js({ file: l, label: u, pages: h, open: d }) {
  const y = pi[l];
  return a.jsxs("div", {
    className: "card",
    style: { display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap", padding: "1rem 1.2rem" },
    children: [
      a.jsx("span", {
        className: `pdf-ico ${y?.cls}`,
        style: { width: 44, height: 54, fontSize: ".6rem" },
        children: "PDF",
      }),
      a.jsxs("div", {
        style: { flex: 1, minWidth: 200 },
        children: [
          a.jsx("b", { children: u }),
          a.jsxs("small", {
            className: "muted",
            style: { display: "block", direction: "ltr", textAlign: "start" },
            children: [l, " · ", h, " pages"],
          }),
        ],
      }),
      a.jsxs("button", {
        className: "btn btn-primary btn-sm",
        onClick: () => d(l),
        children: [a.jsx(Z, { name: "external" }), " الملف الأصلي"],
      }),
    ],
  });
}
function Db({ d: l, open: u }) {
  const h = l.resources.collocations,
    [d, y] = j.useState(""),
    [m, k] = j.useState("all"),
    g = j.useMemo(() => [...new Set(h.map((f) => f.letter))].sort(), [h]),
    b = j.useMemo(() => {
      const f = d.trim().toLowerCase();
      return h.filter(
        (T) => (m === "all" || T.letter === m) && (!f || T.en.toLowerCase().includes(f) || T.ar.includes(f)),
      );
    }, [h, d, m]),
    p = fr(b, 60, d + m);
  return a.jsxs("div", {
    style: { display: "grid", gap: "1rem" },
    children: [
      a.jsx(Js, {
        file: "collocations.pdf",
        label: "التلازمات الأكاديمية — Academic Collocations",
        pages: 78,
        open: u,
      }),
      a.jsx("div", {
        className: "toolbar",
        style: { marginBottom: 0 },
        children: a.jsxs("label", {
          className: "field",
          children: [
            a.jsx(Z, { name: "search" }),
            a.jsx("input", {
              type: "search",
              value: d,
              onChange: (f) => y(f.target.value),
              placeholder: `ابحث في ${Y(h.length)} تلازماً…`,
              "aria-label": "بحث",
            }),
          ],
        }),
      }),
      a.jsxs("div", {
        className: "az",
        children: [
          a.jsx("button", {
            className: m === "all" ? "on" : "",
            onClick: () => k("all"),
            style: { width: "auto", padding: "0 .8rem" },
            children: "الكل",
          }),
          g.map((f) =>
            a.jsx("button", { className: m === f ? "on" : "", onClick: () => k(f), children: f }, f),
          ),
        ],
      }),
      a.jsxs("div", {
        className: "grid-cards",
        style: { gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))" },
        children: [
          p.slice.map((f) =>
            a.jsxs(
              "div",
              {
                className: "colloc",
                children: [
                  a.jsx("span", { className: "num", children: Y(f.n) }),
                  a.jsx("b", { style: { flex: 1 }, children: f.en }),
                  a.jsx("span", { children: f.ar }),
                  a.jsx(re, { text: String(f.en).replace(/[()]/g, ""), sid: `co-${f.n}` }),
                ],
              },
              f.n,
            ),
          ),
          p.slice.length > 0
            ? a.jsx(yr, { w: p, noun: "تلازماً", onMore: p.more })
            : a.jsx(Qt, { title: "لا نتائج" }),
        ],
      }),
    ],
  });
}
function Eb({ d: l, open: u }) {
  const h = l.resources.vocabulary,
    d = j.useMemo(() => [...new Set(h.map((p) => p.theme))], [h]),
    [y, m] = j.useState("all"),
    [k, g] = j.useState(""),
    b = h.filter(
      (p) =>
        (y === "all" || p.theme === y) &&
        (!k || (p.word + p.ar + p.definition).toLowerCase().includes(k.toLowerCase())),
    );
  return a.jsxs("div", {
    style: { display: "grid", gap: "1rem" },
    children: [
      a.jsx(Js, {
        file: "academic-vocabulary.pdf",
        label: "مفردات أكاديمية — Academic Vocabulary",
        pages: 11,
        open: u,
      }),
      a.jsx("div", {
        className: "toolbar",
        style: { marginBottom: 0 },
        children: a.jsxs("label", {
          className: "field",
          children: [
            a.jsx(Z, { name: "search" }),
            a.jsx("input", {
              type: "search",
              value: k,
              onChange: (p) => g(p.target.value),
              placeholder: "ابحث في المفردات…",
              "aria-label": "بحث",
            }),
          ],
        }),
      }),
      a.jsxs("div", {
        className: "chips",
        children: [
          a.jsxs("button", {
            className: `chip ${y === "all" ? "on" : ""}`,
            onClick: () => m("all"),
            children: ["الكل (", Y(h.length), ")"],
          }),
          d.map((p) =>
            a.jsx(
              "button",
              { className: `chip ${y === p ? "on" : ""}`, onClick: () => m(p), lang: "en", children: p },
              p,
            ),
          ),
        ],
      }),
      a.jsx("div", {
        className: "grid-cards stagger",
        children: b.map((p, f) =>
          a.jsxs(
            "article",
            {
              className: "card hover",
              style: { "--i": f % 12, display: "grid", gap: ".5rem" },
              children: [
                a.jsxs("div", {
                  className: "row",
                  children: [
                    a.jsx("span", { className: "num", children: Y(p.n) }),
                    a.jsx("span", { className: "tag", lang: "en", children: p.pos }),
                  ],
                }),
                a.jsx(We, { as: "strong", className: "word-en", text: p.word, sid: `pv-${p.theme}-${p.n}` }),
                a.jsx("span", { className: "word-ar", children: p.ar }),
                a.jsx("p", {
                  className: "muted",
                  lang: "en",
                  dir: "ltr",
                  style: { textAlign: "start", fontSize: ".92rem" },
                  children: p.definition,
                }),
                a.jsx(We, { as: "p", text: p.example, sid: `pve-${p.theme}-${p.n}`, className: "quote" }),
                a.jsxs("div", {
                  className: "card-tools",
                  children: [
                    a.jsx(re, { text: p.word, sid: `pv-${p.theme}-${p.n}` }),
                    a.jsx(re, {
                      text: p.example,
                      sid: `pve-${p.theme}-${p.n}`,
                      variant: "mini",
                      label: "المثال",
                    }),
                  ],
                }),
              ],
            },
            p.theme + p.n,
          ),
        ),
      }),
    ],
  });
}
function Ap({ pages: l, file: u, open: h }) {
  return a.jsx("div", {
    style: { display: "grid", gap: ".8rem" },
    children: l.map((d) =>
      a.jsxs(
        "div",
        {
          children: [
            a.jsxs("div", {
              className: "row",
              style: { marginBottom: ".4rem" },
              children: [
                a.jsxs("span", { className: "tag", children: ["صفحة ", Y(d.page)] }),
                a.jsxs("button", {
                  className: "btn btn-ghost btn-sm",
                  onClick: () => h(u, d.page),
                  children: [a.jsx(Z, { name: "pdf" }), " افتح الصفحة في الملف الأصلي"],
                }),
              ],
            }),
            a.jsx("div", { className: "page-text", children: d.text }),
          ],
        },
        d.page,
      ),
    ),
  });
}
function Rb({ d: l, open: u }) {
  const h = l.resources.grammarTopics,
    d = l.handouts.grammar;
  return a.jsxs("div", {
    style: { display: "grid", gap: ".8rem" },
    children: [
      a.jsx(Js, {
        file: "grammar-workbook.pdf",
        label: "قواعد الإنجليزية الأكاديمية — Grammar Workbook",
        pages: 18,
        open: u,
      }),
      h.map((y, m) =>
        a.jsxs(
          "details",
          {
            className: "acc",
            children: [
              a.jsxs("summary", {
                children: [
                  a.jsx("span", { className: "num", children: Y(m + 1) }),
                  a.jsxs("span", {
                    style: { flex: 1 },
                    children: [
                      y.title,
                      " ",
                      a.jsx("small", {
                        className: "muted",
                        lang: "en",
                        style: { marginInlineStart: ".5rem" },
                        children: y.en,
                      }),
                    ],
                  }),
                  a.jsxs("span", { className: "tag gold", children: ["ص ", y.pages] }),
                ],
              }),
              a.jsxs("div", {
                className: "acc-body",
                children: [
                  a.jsx("p", { className: "muted", children: y.summary }),
                  d[m] && a.jsx(Ap, { pages: d[m].pages, file: "grammar-workbook.pdf", open: u }),
                ],
              }),
            ],
          },
          m,
        ),
      ),
    ],
  });
}
function qb({ d: l, open: u }) {
  const { toast: h } = Ae(),
    d = l.resources.templates,
    y = l.resources.templateModels,
    m = l.handouts.templates;
  return a.jsxs("div", {
    style: { display: "grid", gap: "1.4rem" },
    children: [
      a.jsx(Js, {
        file: "speaking-writing-templates.pdf",
        label: "قوالب التحدث والكتابة — Speaking & Writing Templates",
        pages: 20,
        open: u,
      }),
      a.jsxs("section", {
        children: [
          a.jsx("h3", {
            className: "h3",
            style: { marginBottom: ".8rem" },
            children: "نماذج جاهزة للاستخدام",
          }),
          a.jsx("div", {
            style: { display: "grid", gap: ".7rem" },
            children: y.map((k) =>
              a.jsxs(
                "details",
                {
                  className: "acc",
                  children: [
                    a.jsxs("summary", {
                      children: [
                        a.jsx("b", { lang: "en", style: { flex: 1 }, children: k.en }),
                        a.jsxs("span", { className: "tag", children: [Y(k.variants.length), " قالب"] }),
                      ],
                    }),
                    a.jsx("div", {
                      className: "acc-body",
                      children: k.variants.map((g, b) =>
                        a.jsxs(
                          "div",
                          {
                            className: "template",
                            children: [
                              a.jsxs("div", {
                                className: "row",
                                children: [
                                  a.jsx("b", { children: g.name }),
                                  a.jsxs("span", {
                                    style: { marginInlineStart: "auto" },
                                    className: "row",
                                    children: [
                                      a.jsx(re, {
                                        text: g.text.replace(/\[|\]/g, ""),
                                        sid: `tp-${k.en}-${b}`,
                                      }),
                                      a.jsx("button", {
                                        className: "mini",
                                        "aria-label": "نسخ القالب",
                                        onClick: async () => {
                                          try {
                                            (await navigator.clipboard.writeText(g.text), h("تم نسخ القالب"));
                                          } catch {
                                            h("تعذّر النسخ");
                                          }
                                        },
                                        children: a.jsx(Z, { name: "copy" }),
                                      }),
                                    ],
                                  }),
                                ],
                              }),
                              a.jsx(We, {
                                as: "p",
                                text: g.text.replace(/\[|\]/g, ""),
                                sid: `tp-${k.en}-${b}`,
                              }),
                            ],
                          },
                          b,
                        ),
                      ),
                    }),
                  ],
                },
                k.en,
              ),
            ),
          }),
        ],
      }),
      a.jsxs("section", {
        children: [
          a.jsx("h3", { className: "h3", style: { marginBottom: ".8rem" }, children: "فهرس الملف وصفحاته" }),
          a.jsx("div", {
            style: { display: "grid", gap: ".7rem" },
            children: d.map((k, g) =>
              a.jsxs(
                "details",
                {
                  className: "acc",
                  children: [
                    a.jsxs("summary", {
                      children: [
                        a.jsx("span", { className: "num", children: Y(g + 1) }),
                        a.jsxs("span", {
                          style: { flex: 1 },
                          children: [
                            k.title,
                            " ",
                            a.jsx("small", {
                              className: "muted",
                              lang: "en",
                              style: { marginInlineStart: ".5rem" },
                              children: k.en,
                            }),
                          ],
                        }),
                        a.jsxs("span", { className: "tag gold", children: ["ص ", k.pages] }),
                      ],
                    }),
                    a.jsxs("div", {
                      className: "acc-body",
                      children: [
                        a.jsx("p", { className: "muted", children: k.focus }),
                        m[g] &&
                          a.jsx(Ap, { pages: m[g].pages, file: "speaking-writing-templates.pdf", open: u }),
                      ],
                    }),
                  ],
                },
                g,
              ),
            ),
          }),
        ],
      }),
    ],
  });
}
const Hb = [
  "Read Aloud",
  "Repeat Sentence",
  "Re-tell Lecture",
  "Summarize Spoken Text",
  "Write From Dictation",
  "Answer Short Question",
  "Summarize Group Discussion",
];
function Wb({ d: l, open: u, week: h, setWeek: d }) {
  const y = l.resources.predictionWeeks,
    m = l.bank,
    [k, g] = j.useState("all"),
    [b, p] = j.useState("all"),
    [f, T] = j.useState(""),
    z = h === "all" ? null : y[+h],
    v = [...new Set(m.map((I) => I.skill))],
    D = [
      ...new Set(
        m.filter((I) => (k === "all" || I.skill === k) && (!z || I.file === z.file)).map((I) => I.task),
      ),
    ],
    H = j.useMemo(
      () =>
        m.filter(
          (I) =>
            (!z || I.file === z.file) &&
            (k === "all" || I.skill === k) &&
            (b === "all" || I.task === b) &&
            (!f || I.text.toLowerCase().includes(f.toLowerCase())),
        ),
      [m, z, k, b, f],
    ),
    Q = fr(H, 8, h + k + b + f);
  return a.jsxs("div", {
    style: { display: "grid", gap: "1.2rem" },
    children: [
      a.jsx("div", {
        className: "grid-cards",
        style: { gridTemplateColumns: "repeat(auto-fill,minmax(340px,1fr))" },
        children: y.map((I) =>
          a.jsxs(
            "div",
            {
              className: "card",
              style: { display: "grid", gap: ".6rem" },
              children: [
                a.jsxs("div", {
                  className: "row",
                  children: [
                    a.jsx("span", {
                      className: `pdf-ico ${pi[I.file].cls}`,
                      style: { width: 44, height: 54, fontSize: ".6rem" },
                      children: "PDF",
                    }),
                    a.jsxs("div", {
                      style: { flex: 1 },
                      children: [
                        a.jsx("b", { children: I.title }),
                        a.jsxs("small", {
                          className: "muted",
                          style: { display: "block" },
                          children: [Y(I.pages), " صفحة · ", Y(I.totalTasks), " نوع مهمة"],
                        }),
                      ],
                    }),
                    a.jsxs("button", {
                      className: "btn btn-primary btn-sm",
                      onClick: () => u(I.file),
                      children: [a.jsx(Z, { name: "external" }), " الأصلي"],
                    }),
                  ],
                }),
                a.jsxs("details", {
                  className: "acc",
                  children: [
                    a.jsx("summary", { children: "فهرس المهام والصفحات" }),
                    a.jsx("div", {
                      className: "acc-body",
                      children: I.sections.map((ne) =>
                        a.jsxs(
                          "div",
                          {
                            children: [
                              a.jsx("b", { children: ne.name }),
                              ne.items.map((G) =>
                                a.jsxs(
                                  "div",
                                  {
                                    className: "week-item",
                                    children: [
                                      a.jsx("b", { children: G.title }),
                                      a.jsxs("button", {
                                        className: "btn btn-ghost btn-sm pg",
                                        style: { marginInlineStart: "auto" },
                                        onClick: () => u(I.file, G.page),
                                        children: ["ص ", Y(G.page)],
                                      }),
                                    ],
                                  },
                                  G.title,
                                ),
                              ),
                            ],
                          },
                          ne.name,
                        ),
                      ),
                    }),
                  ],
                }),
              ],
            },
            I.file,
          ),
        ),
      }),
      a.jsxs("div", {
        className: "toolbar",
        style: { marginBottom: 0 },
        children: [
          a.jsxs("div", {
            className: "seg",
            children: [
              a.jsx("button", {
                "aria-pressed": h === "all",
                onClick: () => d("all"),
                children: "الأسبوعان",
              }),
              y.map((I, ne) =>
                a.jsx(
                  "button",
                  { "aria-pressed": h === String(ne), onClick: () => d(String(ne)), children: I.range },
                  ne,
                ),
              ),
            ],
          }),
          a.jsx("div", {
            className: "seg",
            children: ["all", ...v].map((I) =>
              a.jsx(
                "button",
                {
                  "aria-pressed": k === I,
                  onClick: () => {
                    (g(I), p("all"));
                  },
                  children: I === "all" ? "كل المهارات" : I,
                },
                I,
              ),
            ),
          }),
        ],
      }),
      a.jsxs("div", {
        className: "toolbar",
        style: { marginBottom: 0 },
        children: [
          a.jsxs("label", {
            className: "field",
            children: [
              a.jsx(Z, { name: "search" }),
              a.jsx("input", {
                type: "search",
                value: f,
                onChange: (I) => T(I.target.value),
                placeholder: `ابحث في ${Y(H.length)} نصاً تدريبياً…`,
                "aria-label": "بحث",
              }),
            ],
          }),
          a.jsx("div", {
            className: "chips",
            children: ["all", ...D].map((I) =>
              a.jsx(
                "button",
                {
                  className: `chip ${b === I ? "on" : ""}`,
                  onClick: () => p(I),
                  lang: "en",
                  children: I === "all" ? "كل المهام" : I,
                },
                I,
              ),
            ),
          }),
        ],
      }),
      a.jsxs("div", {
        style: { display: "grid", gap: ".9rem" },
        children: [
          Q.slice.map((I, ne) => {
            const G = `wk-${I.weekId}-${I.page}-${ne}-${Q.from}`,
              C = Hb.includes(I.task) || (I.task === "Fill in the Blanks" && I.skill === "الاستماع");
            return a.jsxs(
              "article",
              {
                className: "card",
                style: { display: "grid", gap: ".7rem" },
                children: [
                  a.jsxs("div", {
                    className: "row",
                    children: [
                      a.jsx("span", { className: "tag", children: I.skill }),
                      a.jsx("span", { className: "tag gold", lang: "en", children: I.task }),
                      a.jsxs("span", {
                        className: "muted",
                        style: { fontSize: ".82rem", fontWeight: 600 },
                        children: [I.week, " · ص ", Y(I.page)],
                      }),
                      a.jsxs("span", {
                        style: { marginInlineStart: "auto" },
                        className: "row",
                        children: [
                          C &&
                            a.jsx(re, {
                              text: I.text.replace(/#\d+/g, ""),
                              sid: G,
                              variant: "pill",
                              label: "استمع",
                            }),
                          a.jsxs("button", {
                            className: "btn btn-ghost btn-sm",
                            onClick: () => u(I.file, I.page),
                            children: [a.jsx(Z, { name: "pdf" }), " الصفحة الأصلية"],
                          }),
                        ],
                      }),
                    ],
                  }),
                  a.jsx(We, { as: "div", className: "bank-text", text: I.text, sid: G }),
                ],
              },
              G,
            );
          }),
          Q.slice.length > 0
            ? a.jsx(yr, { w: Q, noun: "نصاً", onMore: Q.more })
            : a.jsx(Qt, { title: "لا توجد نصوص مطابقة" }),
        ],
      }),
    ],
  });
}
function Kb() {
  const [l, u] = j.useState(() => (location.hash.includes("mode=pte") ? "pte" : "cefr"));
  return (
    j.useEffect(() => {
      const h = () => location.hash.includes("mode=pte") && u("pte");
      return (window.addEventListener("hashchange", h), () => window.removeEventListener("hashchange", h));
    }, []),
    a.jsxs("div", {
      className: "container page",
      children: [
        a.jsxs("section", {
          className: "hub-hero",
          children: [
            a.jsx("span", { className: "eyebrow", children: "تعلّم بخطوات واضحة" }),
            a.jsxs("h1", { className: "h1", children: ["مركز ", a.jsx("em", { children: "التعلّم" })] }),
            a.jsx("p", {
              className: "lead",
              children:
                "اختر مستواك وتدرّب على الكلمات والقواعد والقراءة والنطق، أو ابدأ مسار PTE Academic بملفاته الستة المنظّمة على المستويات والمهارات.",
            }),
            a.jsxs("div", {
              className: "route-switch",
              role: "tablist",
              "aria-label": "اختيار مسار التعلّم",
              children: [
                a.jsxs("button", {
                  className: "route",
                  role: "tab",
                  "aria-selected": l === "cefr",
                  onClick: () => u("cefr"),
                  children: [
                    a.jsx("span", { className: "mk", children: "A–C" }),
                    a.jsxs("span", {
                      children: [
                        a.jsx("b", { children: "الإنجليزية العامة" }),
                        a.jsx("small", { children: "مستويات CEFR من A1 إلى C2" }),
                      ],
                    }),
                  ],
                }),
                a.jsxs("button", {
                  className: "route",
                  role: "tab",
                  "aria-selected": l === "pte",
                  onClick: () => u("pte"),
                  children: [
                    a.jsx("span", { className: "mk", children: "PTE" }),
                    a.jsxs("span", {
                      children: [
                        a.jsx("b", { children: "التحضير لاختبار PTE" }),
                        a.jsx("small", { children: "تدريب، مراجع، و٦ ملفات PDF" }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        a.jsx(
          "div",
          {
            style: { animation: "pageIn .45s var(--ease) both" },
            children: l === "cefr" ? a.jsx(Ib, {}) : a.jsx(Cb, {}),
          },
          l,
        ),
      ],
    })
  );
}
const Lb = {
    ar: "ar",
    en: "en",
    fr: "fr",
    es: "es",
    de: "de",
    tr: "tr",
    ur: "ur",
    id: "id",
    ru: "ru",
    zh: "zh-CN",
  },
  Ns = (l) => Lb[l] || l || "auto",
  Ip = "lughaty-text-tm-v1",
  ci = new Map();
try {
  const l = JSON.parse(localStorage.getItem(Ip) || "{}");
  Object.keys(l).forEach((u) => ci.set(u, l[u]));
} catch {}
const Gb = () => {
  try {
    const l = {};
    let u = 0;
    (ci.forEach((h, d) => {
      u++ < 6e3 && (l[d] = h);
    }),
      localStorage.setItem(Ip, JSON.stringify(l)));
  } catch {}
};
async function jp(l) {
  const u = new AbortController(),
    h = setTimeout(() => u.abort(), 18e3);
  try {
    const d = await fetch(l, { signal: u.signal, mode: "cors", credentials: "omit" });
    if (!d.ok) throw new Error("http-" + d.status);
    return JSON.parse(await d.text());
  } finally {
    clearTimeout(h);
  }
}
async function Fb(l, u, h) {
  const d = `https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&sl=${encodeURIComponent(u === "auto" ? "auto" : Ns(u))}&tl=${encodeURIComponent(Ns(h))}&q=${encodeURIComponent(l)}`,
    y = await jp(d);
  if (!Array.isArray(y) || !Array.isArray(y[0])) throw new Error("shape");
  return y[0]
    .map((m) => (m && m[0]) || "")
    .join("")
    .trim();
}
async function Ob(l, u, h) {
  const d = u === "auto" ? "en" : Ns(u),
    m = (
      await jp(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(l.slice(0, 460))}&langpair=${encodeURIComponent(d + "|" + Ns(h))}`,
      )
    )?.responseData?.translatedText;
  if (!m || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(m)) throw new Error("mymemory");
  return String(m).trim();
}
async function Cp(l, u, h) {
  const d = String(l || "").trim();
  if (!d) return null;
  const y = `${u}>${h}|${d}`;
  if (ci.has(y)) return ci.get(y);
  for (const m of [() => Fb(d, u, h), () => Ob(d, u, h)])
    try {
      const k = await m();
      if (k) return (ci.set(y, k), Gb(), k);
    } catch {}
  return null;
}
function Nb() {
  const { saved: l } = Ae(),
    u = gr(),
    h = j.useMemo(() => [...l].map((Q) => Us(Q)).filter(Boolean), [l]),
    [d, y] = j.useState(0),
    [m, k] = j.useState(""),
    [g, b] = j.useState("idle"),
    [p, f] = j.useState({ ok: 0, n: 0 }),
    [T, z] = j.useState([]);
  j.useEffect(() => {
    (z([...h.keys()].sort(() => Math.random() - 0.5)), y(0), f({ ok: 0, n: 0 }));
  }, [h.length]);
  const v = h[T[d % Math.max(1, T.length)]];
  if (
    (j.useEffect(() => {
      if (v && g === "idle") {
        const Q = setTimeout(() => u(v.en, { sid: "quiz" }), 300);
        return () => clearTimeout(Q);
      }
    }, [v?.id]),
    !h.length)
  )
    return a.jsx(Qt, {
      emoji: "🎧",
      title: "احفظ بعض الكلمات أولاً",
      text: "اضغط على القلب بجانب أي كلمة لتبدأ اختبار الاستماع والكتابة.",
    });
  if (!v) return null;
  const D = () => {
      const Q = m.trim().toLowerCase() === v.en.trim().toLowerCase();
      (b(Q ? "ok" : "bad"), playSfx(Q ? "ok" : "bad"), f((I) => ({ ok: I.ok + (Q ? 1 : 0), n: I.n + 1 })));
    },
    H = () => {
      (y((Q) => Q + 1), k(""), b("idle"));
    };
  return a.jsxs("div", {
    className: "card",
    style: {
      maxWidth: 640,
      margin: "0 auto",
      textAlign: "center",
      display: "grid",
      gap: "1.1rem",
      padding: "2rem",
    },
    children: [
      a.jsx("span", {
        className: "eyebrow",
        style: { justifySelf: "center" },
        children: "اختبار الاستماع والكتابة",
      }),
      a.jsxs("div", {
        className: "row",
        style: { justifyContent: "center" },
        children: [
          a.jsx(re, { text: v.en, sid: "quiz", variant: "round", title: "اسمع الكلمة" }),
          a.jsx(re, {
            text: v.en,
            sid: "quiz",
            speed: "slow",
            variant: "pill",
            icon: "turtle",
            label: "أبطأ",
          }),
        ],
      }),
      a.jsxs("p", {
        className: "muted",
        children: [
          "اسمع الكلمة ثم اكتبها بالإنجليزية — المعنى: ",
          a.jsx("b", { style: { color: "var(--accent-text)" }, children: v.ar }),
        ],
      }),
      a.jsx("form", {
        className: "field",
        onSubmit: (Q) => {
          (Q.preventDefault(), g === "idle" ? D() : H());
        },
        style: { direction: "ltr" },
        children: a.jsx("input", {
          value: m,
          onChange: (Q) => k(Q.target.value),
          disabled: g !== "idle",
          placeholder: "type what you hear…",
          autoFocus: !0,
          "aria-label": "اكتب الكلمة",
          style: { textAlign: "center", fontFamily: "var(--font-en)", fontSize: "1.2rem" },
        }),
      }),
      g !== "idle" &&
        a.jsx("div", {
          className: `answer ${g}`,
          style: { textAlign: "center" },
          children:
            g === "ok"
              ? "✓ إجابة صحيحة!"
              : a.jsxs(a.Fragment, {
                  children: ["الإجابة الصحيحة: ", a.jsx("b", { lang: "en", children: v.en })],
                }),
        }),
      a.jsxs("div", {
        className: "row",
        style: { justifyContent: "center" },
        children: [
          g === "idle"
            ? a.jsx("button", {
                className: "btn btn-primary",
                onClick: D,
                disabled: !m.trim(),
                children: "تحقّق",
              })
            : a.jsx("button", { className: "btn btn-primary", onClick: H, children: "التالي" }),
          a.jsxs("span", { className: "tag", children: ["النتيجة: ", Y(p.ok), " / ", Y(p.n)] }),
        ],
      }),
    ],
  });
}
function Yb() {
  const {
      saved: l,
      savedPhrases: u,
      savedRules: h,
      savedVerbs: d,
      toggleWord: y,
      togglePhrase: m,
      toggleRule: k,
      toggleVerb: g,
      openModal: b,
    } = Ae(),
    [p, f] = j.useState("words"),
    T = j.useMemo(
      () =>
        p === "words"
          ? [...l]
              .map((v) => Us(v))
              .filter(Boolean)
              .map((v) => ({
                key: v.id,
                en: v.en,
                ar: v.ar,
                group: v.category.ar,
                open: () => b({ kind: "word", id: v.id }),
                off: () => y(v.id),
              }))
          : p === "phrases"
            ? [...u]
                .map((v) => gp(v))
                .filter(Boolean)
                .map((v) => ({
                  key: v.id,
                  en: v.en,
                  ar: v.ar,
                  group: v.category.ar,
                  open: () => b({ kind: "phrase", id: v.id }),
                  off: () => m(v.id),
                }))
            : p === "rules"
              ? [...h]
                  .map((v) => fp(v))
                  .filter(Boolean)
                  .map((v) => ({
                    key: v.id,
                    en: v.en,
                    ar: v.ar,
                    group: v.section.ar,
                    open: () => b({ kind: "rule", id: v.id }),
                    off: () => k(v.id),
                  }))
              : p === "verbs"
                ? d.map((v) => ({
                    key: v.v,
                    en: v.v,
                    ar: v.ar,
                    group: "أفعال",
                    open: () => b({ kind: "verb", v: v.v }),
                    off: () => g(v.v, v.ar),
                  }))
                : [],
      [p, l, u, h, d],
    ),
    z = { words: l.size, phrases: u.size, verbs: d.length, rules: h.size };
  return a.jsxs("div", {
    className: "container page",
    children: [
      a.jsx(Un, {
        kicker: "مكتبتي",
        title: "كل ما",
        em: "حفظته",
        lead: "كلماتك وتعبيراتك وأفعالك وقواعدك المحفوظة — مرقّمة ومرتّبة، مع اختبار استماع وكتابة وتسميع كتابي أو نطقي لتثبيت الحفظ.",
      }),
      a.jsxs("div", {
        className: "seg",
        style: { marginBottom: "1.4rem" },
        children: [
          [
            ["words", "الكلمات"],
            ["phrases", "التعبيرات"],
            ["verbs", "الأفعال"],
            ["rules", "القواعد"],
          ].map(([v, D]) =>
            a.jsxs(
              "button",
              {
                "aria-pressed": p === v,
                onClick: () => f(v),
                children: [D, " ", a.jsx("small", { children: Y(z[v]) })],
              },
              v,
            ),
          ),
          a.jsx("button", {
            "aria-pressed": p === "quiz",
            onClick: () => f("quiz"),
            children: "🎧 اختبار كتابة",
          }),
          a.jsx("button", {
            "aria-pressed": p === "recite",
            onClick: () => f("recite"),
            children: "🎙️ تسميع",
          }),
        ],
      }),
      p === "quiz"
        ? a.jsx(Nb, {})
        : p === "recite"
          ? a.jsx(F.Recitation, {})
          : a.jsxs("div", {
            className: "grid-cards stagger",
            children: [
              T.map((v, D) =>
                a.jsxs(
                  "article",
                  {
                    className: "card hover word-card",
                    style: { "--i": D % 12, minHeight: 150 },
                    role: "button",
                    tabIndex: 0,
                    onClick: v.open,
                    onKeyDown: (H) => H.key === "Enter" && v.open(),
                    children: [
                      a.jsxs("div", {
                        className: "word-top",
                        children: [
                          a.jsx("span", { className: "num", "aria-label": `رقم ${D + 1}`, children: Y(D + 1) }),
                          a.jsx("span", { className: "tag", children: v.group }),
                          a.jsx(ua, { on: !0, label: "إزالة من المحفوظات", onClick: v.off }),
                        ],
                      }),
                      a.jsx(We, { as: "strong", className: "word-en", text: v.en, sid: `s-${v.key}` }),
                      a.jsx("span", { className: "word-ar", children: v.ar }),
                      a.jsxs("div", {
                        className: "card-tools",
                        children: [
                          a.jsx(re, { text: v.en, sid: `s-${v.key}` }),
                          a.jsx(re, { text: v.en, sid: `s-${v.key}`, speed: "slow", icon: "turtle" }),
                        ],
                      }),
                    ],
                  },
                  v.key,
                ),
              ),
              !T.length &&
                a.jsx(Qt, {
                  emoji: "🤍",
                  title: "لا يوجد شيء محفوظ هنا بعد",
                  text: "اضغط على أيقونة القلب بجانب أي عنصر ليظهر هنا.",
                }),
            ],
          }),
    ],
  });
}
const lp = () => {
  const l = [];
  return (
    Nt.slice(0, 2500).forEach((u) => {
      const h = u.example || "";
      h &&
        h.length < 62 &&
        h.split(" ").length <= 9 &&
        !/[A-Z][a-z]+/.test(h.slice(1)) &&
        !h.includes(",") &&
        l.push({ en: h, ar: u.exampleAr, kind: "جملة" });
    }),
    Vn.forEach((u) => {
      u.en.length < 60 && l.push({ en: u.en, ar: u.ar, kind: "تعبير" });
    }),
    l[Math.floor(Math.random() * l.length)]
  );
};
function Vb() {
  const { openModal: l, mic: u } = Ae(),
    [h, d] = j.useState(lp),
    y = u[h.en] || 0,
    m = Object.entries(u)
      .sort((k, g) => g[1] - k[1])
      .slice(0, 8);
  return a.jsxs("div", {
    className: "container page",
    children: [
      a.jsx(Un, {
        kicker: "تدريب النطق",
        title: "المايك",
        em: "يسمعك ويقيّمك",
        lead: "استمع للجملة مع تتبّع كلماتها، ثم اقرأها بصوتك وسنقيّم نطقك كلمةً كلمة.",
      }),
      a.jsxs("div", {
        className: "card",
        style: {
          padding: "2.2rem",
          display: "grid",
          gap: "1.2rem",
          textAlign: "center",
          maxWidth: 820,
          margin: "0 auto",
        },
        children: [
          a.jsx("span", { className: "tag", style: { justifySelf: "center" }, children: h.kind }),
          a.jsx(We, { as: "p", text: h.en, sid: "sp-main", className: "m-title phrase" }),
          a.jsx("p", { className: "muted", style: { fontSize: "1.1rem" }, children: h.ar }),
          y > 0 &&
            a.jsxs("span", {
              className: "tag gold",
              style: { justifySelf: "center" },
              children: ["★ أفضل نتيجة: ", Y(Math.round(y)), "%"],
            }),
          a.jsxs("div", {
            className: "row",
            style: { justifyContent: "center" },
            children: [
              a.jsx(re, { text: h.en, sid: "sp-main", variant: "round", title: "اسمع الجملة" }),
              a.jsx(re, {
                text: h.en,
                sid: "sp-main",
                speed: "slow",
                variant: "pill",
                icon: "turtle",
                label: "مبطّئ",
              }),
              a.jsxs("button", {
                className: "btn btn-primary",
                onClick: () => l({ kind: "mic", text: h.en, ar: h.ar, label: "تدريب النطق — جملة" }),
                children: [a.jsx(Z, { name: "mic" }), " ابدأ التدريب"],
              }),
              a.jsxs("button", {
                className: "btn btn-ghost",
                onClick: () => d(lp()),
                children: [a.jsx(Z, { name: "refresh" }), " جملة جديدة"],
              }),
            ],
          }),
        ],
      }),
      m.length > 0 &&
        a.jsxs("section", {
          className: "section",
          style: { maxWidth: 820, margin: "2.4rem auto 0" },
          children: [
            a.jsx("h2", { className: "h3", style: { marginBottom: "1rem" }, children: "أفضل محاولاتك" }),
            a.jsx("div", {
              style: { display: "grid", gap: ".6rem" },
              children: m.map(([k, g]) =>
                a.jsxs(
                  "button",
                  {
                    className: "colloc",
                    onClick: () => l({ kind: "mic", text: k, label: "إعادة المحاولة" }),
                    style: { cursor: "pointer", textAlign: "start" },
                    children: [
                      a.jsx("b", { lang: "en", children: k }),
                      a.jsxs("span", {
                        className: "tag",
                        style: {
                          background: g >= 78 ? "var(--ok-soft)" : "var(--gold-soft)",
                          color: g >= 78 ? "var(--ok)" : "var(--gold)",
                        },
                        children: [Y(Math.round(g)), "%"],
                      }),
                    ],
                  },
                  k,
                ),
              ),
            }),
          ],
        }),
    ],
  });
}
const Ys = {
  ar: "ar-SA",
  en: "en-US",
  fr: "fr-FR",
  es: "es-ES",
  de: "de-DE",
  tr: "tr-TR",
  ur: "ur-PK",
  id: "id-ID",
  ru: "ru-RU",
  zh: "zh-CN",
};
function Ub() {
  const { toast: l } = Ae(),
    u = gr(),
    [h, d] = j.useState(null),
    [y, m] = j.useState(localStorage.getItem("lughaty-tr-from") || "ar"),
    [k, g] = j.useState(localStorage.getItem("lughaty-tr-to") || "en"),
    [b, p] = j.useState(""),
    [f, T] = j.useState(null),
    [z, v] = j.useState(!1),
    [D, H] = j.useState("greet");
  (j.useEffect(() => {
    zb().then(d);
  }, []),
    j.useEffect(() => {
      (localStorage.setItem("lughaty-tr-from", y), localStorage.setItem("lughaty-tr-to", k));
    }, [y, k]));
  const Q = j.useRef(0),
    I = j.useCallback(
      async (J = b) => {
        const pe = J.trim();
        if (!pe || !h) {
          T(null);
          return;
        }
        const ke = ++Q.current;
        let ve = { text: "", kind: "none", note: "" };
        try {
          ve = h.trTranslate(pe, y, k);
        } catch {}
        const Ee = ve.text || ve.textMap?.[k] || "";
        if (Ee && ve.kind !== "composed") {
          T({ text: Ee, note: ve.note || "من قاموس لُغتي", src: "القاموس المحلي" });
          return;
        }
        v(!0);
        const It = await Cp(pe, y, k);
        ke === Q.current &&
          (v(!1),
          T(
            It
              ? { text: It, note: "ترجمة آلية عبر الإنترنت", src: "أونلاين" }
              : Ee
                ? { text: Ee, note: ve.note, src: "القاموس المحلي" }
                : { text: "", note: "تعذّرت الترجمة — تحقق من الاتصال أو جرّب كلمة أبسط.", src: "" },
          ));
      },
      [b, h, y, k],
    );
  j.useEffect(() => {
    const J = setTimeout(() => I(), 450);
    return () => clearTimeout(J);
  }, [b, y, k, h]);
  const ne = () => {
      (m(k), g(y), f?.text && p(f.text));
    },
    G = h?.TR_LANGS || [],
    C = h?.TR_ROWS?.[D] || {},
    N = h?.TR_ORDER || [],
    O = ({ v: J, on: pe }) =>
      a.jsx("select", {
        className: "lang-sel",
        value: J,
        onChange: (ke) => pe(ke.target.value),
        "aria-label": "اللغة",
        children: G.map((ke) =>
          a.jsxs("option", { value: ke.code, children: [ke.flag, " ", ke.name, " — ", ke.native] }, ke.code),
        ),
      }),
    F = (J) => (J === "ar" || J === "ur" ? "rtl" : "ltr");
  return a.jsxs("div", {
    className: "container page",
    children: [
      a.jsx(Un, {
        kicker: "ترجمة فورية",
        title: "ترجمة بين",
        em: "١٠ لغات",
        lead: "قاموس محلي سريع للجمل الشائعة، ويُكمله الاتصال بالإنترنت تلقائياً عند الحاجة.",
      }),
      a.jsxs("div", {
        className: "tr-panels",
        children: [
          a.jsxs("div", {
            className: "card",
            children: [
              a.jsx(O, { v: y, on: m }),
              a.jsx("label", {
                className: "field",
                children: a.jsx("textarea", {
                  value: b,
                  onChange: (J) => p(J.target.value),
                  dir: F(y),
                  placeholder: "اكتب أو الصق النص هنا…",
                  "aria-label": "النص المراد ترجمته",
                }),
              }),
              a.jsxs("div", {
                className: "row",
                style: { marginTop: ".7rem" },
                children: [
                  a.jsxs("button", {
                    className: "btn btn-ghost btn-sm",
                    onClick: () => u(b, { lang: Ys[y], sid: "tr-in" }),
                    disabled: !b,
                    children: [a.jsx(Z, { name: "speaker" }), " استمع"],
                  }),
                  a.jsxs("button", {
                    className: "btn btn-ghost btn-sm",
                    onClick: () => p(""),
                    disabled: !b,
                    children: [a.jsx(Z, { name: "close" }), " مسح"],
                  }),
                ],
              }),
            ],
          }),
          a.jsx("button", {
            className: "icon-btn swap",
            onClick: ne,
            "aria-label": "تبديل اللغتين",
            children: a.jsx(Z, { name: "swap" }),
          }),
          a.jsxs("div", {
            className: "card",
            children: [
              a.jsx(O, { v: k, on: g }),
              a.jsx("div", {
                className: "field",
                style: {
                  minHeight: 150,
                  alignItems: "flex-start",
                  padding: "1rem",
                  background: "var(--surface-2)",
                },
                "aria-live": "polite",
                children: z
                  ? a.jsx("span", { className: "muted", children: "جارٍ الترجمة…" })
                  : f?.text
                    ? a.jsx(We, { as: "p", text: f.text, sid: "tr-out", lang: k, dir: F(k), className: "" })
                    : a.jsx("span", { className: "muted", children: f?.note || "الترجمة ستظهر هنا" }),
              }),
              a.jsxs("div", {
                className: "row",
                style: { marginTop: ".7rem" },
                children: [
                  a.jsxs("button", {
                    className: "btn btn-primary btn-sm",
                    disabled: !f?.text,
                    onClick: () => u(f.text, { lang: Ys[k], sid: "tr-out" }),
                    children: [a.jsx(Z, { name: "speaker" }), " استمع"],
                  }),
                  a.jsxs("button", {
                    className: "btn btn-ghost btn-sm",
                    disabled: !f?.text,
                    onClick: async () => {
                      try {
                        (await navigator.clipboard.writeText(f.text), l("تم النسخ"));
                      } catch {
                        l("تعذّر النسخ");
                      }
                    },
                    children: [a.jsx(Z, { name: "copy" }), " نسخ"],
                  }),
                  f?.src && a.jsx("span", { className: "tag", children: f.src }),
                ],
              }),
              f?.text &&
                f.note &&
                a.jsx("p", {
                  className: "muted",
                  style: { fontSize: ".85rem", marginTop: ".5rem" },
                  children: f.note,
                }),
            ],
          }),
        ],
      }),
      a.jsxs("section", {
        className: "section",
        children: [
          a.jsx("h2", {
            className: "h3",
            style: { marginBottom: "1rem" },
            children: "عبارات جاهزة بحسب الموضوع",
          }),
          a.jsx("div", {
            className: "topic-tabs",
            role: "tablist",
            children: (h?.TR_TOPICS || []).map((J) =>
              a.jsxs(
                "button",
                {
                  role: "tab",
                  "aria-selected": D === J.id,
                  onClick: () => H(J.id),
                  children: [J.icon, " ", J.ar],
                },
                J.id,
              ),
            ),
          }),
          a.jsx("div", {
            className: "grid-2",
            style: { marginTop: "1rem" },
            children: Object.entries(C).map(([J, pe]) => {
              const ke = String(pe).split("|"),
                ve = (Ee) => ke[N.indexOf(Ee)] || "";
              return a.jsxs(
                "button",
                {
                  className: "card hover",
                  style: {
                    textAlign: "start",
                    display: "grid",
                    gap: ".3rem",
                    cursor: "pointer",
                    font: "inherit",
                    color: "inherit",
                  },
                  onClick: () => {
                    (p(ve(y)), window.scrollTo({ top: 0, behavior: "smooth" }));
                  },
                  children: [
                    a.jsx("b", { dir: F(y), children: ve(y) }),
                    a.jsx("span", { className: "muted", dir: F(k), lang: k, children: ve(k) }),
                  ],
                },
                J,
              );
            }),
          }),
        ],
      }),
    ],
  });
}
const zd = {
  home: "لُغتي — قاموس إنجليزي عربي وتعلّم النطق",
  words: "الكلمات",
  verbs: "الأفعال",
  phrases: "التعبيرات",
  grammar: "القواعد",
  learning: "مركز التعلّم و PTE",
  translate: "الترجمة",
  speech: "تدريب النطق",
  saved: "مكتبتي",
};
function Jb() {
  const l = dy(),
    { toastMsg: u } = Ae(),
    h = zd[l.path] ? l.path : "home";
  return (
    j.useEffect(() => {
      ((document.title = h === "home" ? zd.home : `${zd[h]} · لُغتي`),
        window.scrollTo({ top: 0 }),
        document.getElementById("boot")?.remove());
    }, [h]),
    a.jsxs(a.Fragment, {
      children: [
        a.jsxs("div", {
          className: "ambient",
          "aria-hidden": "true",
          children: [a.jsx("i", {}), a.jsx("i", {})],
        }),
        a.jsx("a", {
          href: "#main",
          className: "sr-only",
          style: { position: "absolute", left: -999 },
          children: "تخطَّ إلى المحتوى",
        }),
        a.jsx(wy, { page: h }),
        a.jsxs(
          "main",
          {
            id: "main",
            children: [
              h === "home" && a.jsx(pb, {}),
              h === "words" && a.jsx(lb, { route: l }),
              h === "verbs" && a.jsx(hb, { route: l }),
              h === "phrases" && a.jsx(db, { route: l }),
              h === "grammar" && a.jsx(ub, {}),
              h === "learning" && a.jsx(Kb, {}),
              h === "translate" && a.jsx(Ub, {}),
              h === "speech" && a.jsx(Vb, {}),
              h === "saved" && a.jsx(Yb, {}),
            ],
          },
          h,
        ),
        a.jsx(zy, {}),
        a.jsx(xy, {}),
        a.jsx(ob, {}),
        u && a.jsx("div", { className: "toast", role: "status", "aria-live": "polite", children: u }),
        a.jsx(Sy, {}),
      ],
    })
  );
}
function Zb() {
  return a.jsx(ky, { children: a.jsx(Jb, {}) });
}
export default Zb;
export { Y, Z, We, re, gr, Ae, Vs, pp, Nt, Nn, Vn, Cp, br, Us, gp };
const $b = RAW_$b,
  ek = Object.freeze(
    Object.defineProperty({ __proto__: null, default: $b }, Symbol.toStringTag, { value: "Module" }),
  ),
  tk = RAW_tk,
  nk = Object.freeze(
    Object.defineProperty({ __proto__: null, default: tk }, Symbol.toStringTag, { value: "Module" }),
  ),
  rk = RAW_rk,
  ak = Object.freeze(
    Object.defineProperty({ __proto__: null, default: rk }, Symbol.toStringTag, { value: "Module" }),
  ),
  ik = RAW_ik,
  sk = Object.freeze(
    Object.defineProperty({ __proto__: null, default: ik }, Symbol.toStringTag, { value: "Module" }),
  );
