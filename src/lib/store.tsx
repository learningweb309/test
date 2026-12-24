/* ============================================================================
   App store — settings, saved items, accounts (login), toasts, modals.
   Storage keys, account snapshot logic and sign-in flow are kept identical to
   the original site so existing users' data and the login behaviour are unchanged.
   ========================================================================== */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { stopSpeech, type Accent, type SpeedKey, SPEEDS } from "./speech";

export const SETTINGS_KEY = "lughaty-settings";
export const ACCOUNTS_KEY = "lughaty-accounts";
export const SESSION_KEY = "lughaty-session";
export const MIC_STORE = "lughaty-mic-attempts";

export interface Settings {
  dark: boolean;
  reduceMotion: boolean;
  sounds: boolean;
  fontSize: "sm" | "md" | "lg" | "xl";
  accent: Accent;
  lang: "ar" | "en";
  theme: "teal" | "sage" | "amber" | "indigo" | "rose";
  density: "cozy" | "compact";
  speed: SpeedKey;
  micAuto: boolean;
  autoSpeak: boolean;
  cursor: boolean;
}

const prefersDark = typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
export const DEFAULT_SETTINGS: Settings = {
  dark: false, reduceMotion: false, sounds: true, fontSize: "md", accent: "US", lang: "ar",
  theme: "teal", density: "cozy", speed: "normal", micAuto: true, autoSpeak: false, cursor: true,
};

const readJSON = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const writeJSON = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota */
  }
};

export interface Account {
  provider: string; name: string; email: string; picture: string; createdAt: number; updatedAt?: number;
  data: { saved: string[]; phrases: string[]; rules: string[]; mic: Record<string, number>; settings: Partial<Settings> };
}
export interface User extends Account { id: string }
export interface SavedVerb { v: string; ar: string }

interface Store {
  settings: Settings;
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void;
  saved: Set<string>;
  savedPhrases: Set<string>;
  savedRules: Set<string>;
  savedVerbs: SavedVerb[];
  toggleWord: (id: string) => void;
  togglePhrase: (id: string) => void;
  toggleRule: (id: string) => void;
  toggleVerb: (v: string, ar: string) => void;
  isVerbSaved: (v: string) => boolean;
  mic: Record<string, number>;
  recordMic: (target: string, pct: number) => void;
  clearMic: () => void;
  user: User | null;
  signIn: (provider: string, name: string, extra?: { email?: string; picture?: string }) => void;
  signInGuest: () => void;
  signOut: () => void;
  syncNow: () => void;
  toast: (msg: string) => void;
  toastMsg: string;
  modal: ModalState;
  openModal: (m: ModalState) => void;
  closeModal: () => void;
  resetAll: () => void;
  exportData: () => void;
  importData: (file: File) => void;
}

export type ModalState =
  | null
  | { kind: "word"; id: string }
  | { kind: "phrase"; id: string }
  | { kind: "rule"; id: string }
  | { kind: "verb"; v: string }
  | { kind: "settings" }
  | { kind: "account" }
  | { kind: "mic"; text: string; ar?: string; label?: string; lang?: "en" | "ar" };

const Ctx = createContext<Store>(null as unknown as Store);
export const useStore = () => useContext(Ctx);

const loadAccounts = (): Record<string, Account> => readJSON(ACCOUNTS_KEY, {});

export function StoreProvider({ children }: { children: ReactNode }) {
  const hadSettings = useRef(!!localStorage.getItem(SETTINGS_KEY));
  const [settings, setSettings] = useState<Settings>(() => {
    const merged = { ...DEFAULT_SETTINGS, ...readJSON<Partial<Settings>>(SETTINGS_KEY, {}) };
    if (!hadSettings.current) merged.dark = prefersDark;
    if (!SPEEDS[merged.speed]) merged.speed = "normal";
    return merged;
  });
  const [saved, setSaved] = useState(() => new Set<string>(readJSON("lughaty-saved", [])));
  const [savedPhrases, setSavedPhrases] = useState(() => new Set<string>(readJSON("lughaty-saved-phrases", [])));
  const [savedRules, setSavedRules] = useState(() => new Set<string>(readJSON("lughaty-saved-rules", [])));
  const [savedVerbs, setSavedVerbs] = useState<SavedVerb[]>(() => readJSON("lughaty-saved-verbs", []));
  const [mic, setMic] = useState<Record<string, number>>(() => readJSON(MIC_STORE, {}));
  const [session, setSession] = useState<string | null>(() => localStorage.getItem(SESSION_KEY));
  const [accountsTick, setAccountsTick] = useState(0);
  const [toastMsg, setToastMsg] = useState("");
  const [modal, setModal] = useState<ModalState>(null);
  const toastTimer = useRef<number>(0);

  /* ---- user ---- */
  const user = useMemo<User | null>(() => {
    if (!session || session === "guest") return null;
    const a = loadAccounts()[session];
    return a ? { id: session, ...a } : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, accountsTick]);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(""), 3000);
  }, []);

  /* ---- apply settings to <html> ---- */
  useEffect(() => {
    const html = document.documentElement;
    const scale = { sm: 0.92, md: 1, lg: 1.12, xl: 1.24 }[settings.fontSize] || 1;
    html.dataset.theme = settings.theme;
    html.dataset.density = settings.density;
    html.style.setProperty("--site-scale", String(scale));
    html.classList.toggle("dark", !!settings.dark);
    html.classList.toggle("reduce-motion", !!settings.reduceMotion);
    html.lang = "ar";
    html.dir = settings.lang === "en" ? "ltr" : "rtl";
    html.style.colorScheme = settings.dark ? "dark" : "light";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", settings.dark ? "#0A1110" : "#F6F5F0");
    writeJSON(SETTINGS_KEY, settings);
    localStorage.setItem("lughaty-accent", settings.accent);
    localStorage.setItem("lughaty-speed", settings.speed);
    localStorage.setItem("lughaty-mic-autostart", settings.micAuto ? "1" : "0");
  }, [settings]);

  /* sync settings changed in another tab */
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== SETTINGS_KEY) return;
      try {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(e.newValue || "{}") });
      } catch {
        /* ignore malformed */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  /* ---- persistence of saved items (+ account snapshot when signed in) ---- */
  const savedRef = useRef({ saved, savedPhrases, savedRules, mic, settings });
  savedRef.current = { saved, savedPhrases, savedRules, mic, settings };

  const snapshot = useCallback(() => {
    const s = savedRef.current;
    return { saved: [...s.saved], phrases: [...s.savedPhrases], rules: [...s.savedRules], mic: s.mic, settings: s.settings };
  }, []);

  const saveAccountSnapshot = useCallback((sess: string | null) => {
    if (!sess || sess === "guest") return;
    const accs = loadAccounts();
    if (!accs[sess]) return;
    accs[sess].data = snapshot() as Account["data"];
    accs[sess].updatedAt = Date.now();
    writeJSON(ACCOUNTS_KEY, accs);
  }, [snapshot]);

  useEffect(() => {
    writeJSON("lughaty-saved", [...saved]);
    writeJSON("lughaty-saved-phrases", [...savedPhrases]);
    writeJSON("lughaty-saved-rules", [...savedRules]);
    writeJSON(MIC_STORE, mic);
    saveAccountSnapshot(session);
  }, [saved, savedPhrases, savedRules, mic, settings, session, saveAccountSnapshot]);
  useEffect(() => writeJSON("lughaty-saved-verbs", savedVerbs), [savedVerbs]);

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, id: string, on: string, off: string) =>
    setter((prev) => {
      const n = new Set(prev);
      if (n.has(id)) { n.delete(id); toast(off); } else { n.add(id); toast(on); }
      return n;
    });
  const toggleWord = (id: string) => toggleIn(setSaved, id, "تم حفظ الكلمة في مكتبتك", "تم حذف الكلمة من المحفوظات");
  const togglePhrase = (id: string) => toggleIn(setSavedPhrases, id, "تم حفظ التعبير في مكتبتك", "تم حذف التعبير من المحفوظات");
  const toggleRule = (id: string) => toggleIn(setSavedRules, id, "تم حفظ القاعدة", "تم حذف القاعدة من المحفوظات");
  const toggleVerb = (v: string, ar: string) =>
    setSavedVerbs((prev) => {
      if (prev.some((x) => x.v === v)) { toast("أزلنا الفعل من المحفوظات: " + v); return prev.filter((x) => x.v !== v); }
      toast("حفظنا الفعل: " + v);
      return [{ v, ar }, ...prev];
    });
  const isVerbSaved = (v: string) => savedVerbs.some((x) => x.v === v);

  const recordMic = (target: string, pct: number) =>
    setMic((prev) => ((prev[target] || 0) >= pct ? prev : { ...prev, [target]: pct }));
  const clearMic = () => { setMic({}); localStorage.removeItem(MIC_STORE); toast("مسحنا سجل نتائج النطق"); };

  const setSetting = useCallback(<K extends keyof Settings>(k: K, v: Settings[K]) => {
    setSettings((s) => ({ ...s, [k]: v }));
    toast("تم حفظ الإعداد");
  }, [toast]);

  /* ---- accounts (same flow as the original) ---- */
  const applyData = (d: Account["data"] | undefined) => {
    if (!d) return;
    setSaved(new Set(d.saved || []));
    setSavedPhrases(new Set(d.phrases || []));
    setSavedRules(new Set(d.rules || []));
    setMic(d.mic || {});
    if (d.settings) setSettings({ ...DEFAULT_SETTINGS, ...d.settings });
  };
  const signIn: Store["signIn"] = (provider, name, extra = {}) => {
    const id = provider + ":" + (extra.email || name || "user").trim().toLowerCase().replace(/\s+/g, "-");
    const accs = loadAccounts();
    const wasGuest = !user;
    if (!accs[id]) {
      const fresh = { saved: [], phrases: [], rules: [], mic: {}, settings: { ...settings } };
      accs[id] = { provider, name: name || "مستخدم", email: extra.email || "", picture: extra.picture || "", data: wasGuest ? (snapshot() as Account["data"]) : fresh, createdAt: Date.now() };
      writeJSON(ACCOUNTS_KEY, accs);
      toast(`أهلاً ${name || "بك"}! أنشأنا حسابك — ابدأ بحفظ كلماتك وستُحفظ فيه`);
    } else {
      if (extra.picture || extra.email) {
        accs[id].picture = extra.picture || accs[id].picture;
        accs[id].email = extra.email || accs[id].email;
        writeJSON(ACCOUNTS_KEY, accs);
      }
      toast(`أهلاً بعودتك يا ${accs[id].name}`);
    }
    localStorage.setItem(SESSION_KEY, id);
    setSession(id);
    setAccountsTick((t) => t + 1);
    applyData(accs[id].data);
  };
  const signInGuest = () => {
    localStorage.setItem(SESSION_KEY, "guest");
    setSession("guest");
    toast("تابع كزائر — محفوظاتك تُحفظ في هذا المتصفح");
  };
  const signOut = () => {
    saveAccountSnapshot(session);
    localStorage.setItem(SESSION_KEY, "guest");
    setSession("guest");
    toast("خرجت من الحساب — بياناتك محفوظة داخله");
  };
  const syncNow = () => { saveAccountSnapshot(session); setAccountsTick((t) => t + 1); toast("حفظنا كل بياناتك في حسابك"); };

  const exportData = () => {
    const data = { exportedAt: new Date().toISOString(), settings, saved: [...saved], phrases: [...savedPhrases], rules: [...savedRules], mic };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "lughaty-backup.json";
    a.click();
    URL.revokeObjectURL(a.href);
    toast("نزّلنا نسخة احتياطية بكل بياناتك");
  };
  const importData = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(String(reader.result));
        if (d.settings) setSettings({ ...DEFAULT_SETTINGS, ...d.settings });
        if (Array.isArray(d.saved)) setSaved(new Set(d.saved));
        if (Array.isArray(d.phrases)) setSavedPhrases(new Set(d.phrases));
        if (Array.isArray(d.rules)) setSavedRules(new Set(d.rules));
        toast("استرجعنا بياناتك من الملف بنجاح");
      } catch {
        toast("الملف غير صالح");
      }
    };
    reader.readAsText(file);
  };
  const resetAll = () => {
    if (confirm("متأكد؟ سيُحذف كل المحفوظات والإعدادات من هذا المتصفح.")) {
      ["lughaty-saved", "lughaty-saved-phrases", "lughaty-saved-rules", MIC_STORE, "lughaty-speed", "lughaty-accent", SETTINGS_KEY, "lughaty-saved-verbs"].forEach((k) => localStorage.removeItem(k));
      location.reload();
    }
  };

  const openModal = (m: ModalState) => { setModal(m); };
  const closeModal = () => { stopSpeech(); setModal(null); };

  useEffect(() => {
    document.body.style.overflow = modal ? "hidden" : "";
  }, [modal]);

  const value: Store = {
    settings, setSetting, saved, savedPhrases, savedRules, savedVerbs, toggleWord, togglePhrase, toggleRule, toggleVerb, isVerbSaved,
    mic, recordMic, clearMic, user, signIn, signInGuest, signOut, syncNow, toast, toastMsg, modal, openModal, closeModal,
    resetAll, exportData, importData,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const arNum = (n: number | string) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);
export const arCount = (n: number, one: string, two: string, few: string, many: string) => {
  if (n === 1) return `${one}`;
  if (n === 2) return `${two}`;
  if (n >= 3 && n <= 10) return `${arNum(n)} ${few}`;
  return `${arNum(n)} ${many}`;
};
