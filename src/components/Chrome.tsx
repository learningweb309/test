import { useEffect, useRef, useState } from "react";
import { href } from "../lib/router";
import { arNum, useStore } from "../lib/store";
import { BrandMark, Icon } from "./Icons";

export const NAV = [
  { path: "home", label: "الرئيسية", icon: "🏠" },
  { path: "words", label: "الكلمات", icon: "📖" },
  { path: "verbs", label: "الأفعال", icon: "🏃" },
  { path: "phrases", label: "التعبيرات", icon: "💬" },
  { path: "grammar", label: "القواعد", icon: "🧩" },
  { path: "learning", label: "مركز التعلّم", icon: "🎓" },
  { path: "dict", label: "القاموس الشامل", icon: "🔎" },
];
export const MORE = [
  { path: "translate", label: "الترجمة", icon: "🌐" },
  { path: "speech", label: "تدريب النطق", icon: "🎤" },
  { path: "saved", label: "مكتبتي", icon: "❤️" },
];

export function Header({ page }: { page: string }) {
  const { settings, setSetting, user, openModal, saved, savedPhrases, savedRules, savedVerbs } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [more, setMore] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const total = saved.size + savedPhrases.size + savedRules.size + savedVerbs.length;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setDrawer(false), [page]);
  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
  }, [drawer]);
  useEffect(() => {
    if (!more) return;
    const on = (e: MouseEvent) => { if (!moreRef.current?.contains(e.target as Node)) setMore(false); };
    document.addEventListener("mousedown", on);
    return () => document.removeEventListener("mousedown", on);
  }, [more]);

  return (
    <>
      <header className={`header ${scrolled ? "scrolled" : ""}`}>
        <div className="container header-inner">
          <a className="brand" href={href("home")} aria-label="لُغتي — الرئيسية">
            <BrandMark />
            <span>لُغتي</span>
          </a>
          <nav className="nav" aria-label="التنقل الرئيسي">
            {NAV.map((n) => (
              <a key={n.path} href={href(n.path)} className={page === n.path ? "active" : ""} aria-current={page === n.path ? "page" : undefined}>{n.label}</a>
            ))}
            <div style={{ position: "relative" }} ref={moreRef}>
              <button className={`nav-more ${MORE.some((m) => m.path === page) ? "active" : ""}`} onClick={() => setMore(!more)} aria-expanded={more}
                style={{ padding: ".5rem .8rem", borderRadius: 12, border: 0, background: MORE.some((m) => m.path === page) ? "var(--accent-soft)" : "transparent", color: MORE.some((m) => m.path === page) ? "var(--accent-text)" : "var(--ink-2)", fontWeight: 600, fontSize: ".94rem", display: "inline-flex", gap: ".3rem", alignItems: "center" }}>
                المزيد <Icon name="chev" style={{ width: 15, height: 15, transform: more ? "rotate(180deg)" : "none", transition: "transform .3s" }} />
              </button>
              {more && (
                <div className="dd-panel" style={{ width: 230, top: "calc(100% + 10px)" }}>
                  <div className="dd-list">
                    {MORE.map((m) => (
                      <a key={m.path} href={href(m.path)} className={`dd-item ${page === m.path ? "on" : ""}`} onClick={() => setMore(false)}>
                        <span className="di">{m.icon}</span><span className="dt">{m.label}</span>
                        {m.path === "saved" && total > 0 && <span className="dn">{arNum(total)}</span>}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>
          <div className="header-actions">
            <a className="icon-btn" href={href("saved")} aria-label="مكتبتي" title="مكتبتي" style={{ position: "relative" }}>
              <Icon name="heart" />
              {total > 0 && <span style={{ position: "absolute", top: -5, insetInlineEnd: -5, minWidth: 19, height: 19, borderRadius: 99, background: "var(--accent)", color: "var(--on-accent)", fontSize: ".66rem", fontWeight: 800, display: "grid", placeItems: "center", padding: "0 4px" }}>{arNum(total)}</span>}
            </a>
            <button className="icon-btn" onClick={() => setSetting("accent", settings.accent === "US" ? "UK" : "US")} aria-label={`لهجة النطق الافتراضية: ${settings.accent === "US" ? "أمريكية" : "بريطانية"} — اضغط للتبديل`} title={`لهجة النطق: ${settings.accent === "US" ? "أمريكية 🇺🇸" : "بريطانية 🇬🇧"} — اضغط للتبديل`} style={{ fontSize: ".78rem", fontWeight: 800, fontFamily: "var(--font-en)", width: "auto", padding: "0 .7rem", gap: ".3rem", display: "inline-flex", alignItems: "center" }}>
              <span aria-hidden="true">{settings.accent === "US" ? "🇺🇸" : "🇬🇧"}</span>{settings.accent}
            </button>
            <button className="icon-btn" onClick={() => setSetting("dark", !settings.dark)} aria-label={settings.dark ? "الوضع النهاري" : "الوضع الليلي"} title={settings.dark ? "الوضع النهاري" : "الوضع الليلي"}>
              <Icon name={settings.dark ? "sun" : "moon"} />
            </button>
            <button className="icon-btn" onClick={() => openModal({ kind: "settings" })} aria-label="الإعدادات" title="الإعدادات"><Icon name="settings" /></button>
            <button className="acct-btn" onClick={() => openModal({ kind: "account" })} aria-label="الحساب">
              <span className="avatar">{user?.picture ? <img src={user.picture} alt="" referrerPolicy="no-referrer" /> : user ? (user.provider === "Google" ? "G" : "👤") : "👤"}</span>
              <span className="nm">{user ? user.name : "حسابي"}</span>
            </button>
            <button className="icon-btn burger" onClick={() => setDrawer(!drawer)} aria-label="القائمة" aria-expanded={drawer}><Icon name={drawer ? "close" : "menu"} /></button>
          </div>
        </div>
      </header>
      {drawer && (
        <div className="drawer">
          {[...NAV, ...MORE].map((n) => (
            <a key={n.path} href={href(n.path)} className={page === n.path ? "active" : ""}><b>{n.icon}</b>{n.label}</a>
          ))}
        </div>
      )}
    </>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-main">
          <div>
            <a className="brand" href={href("home")}><BrandMark /><span>لُغتي</span></a>
            <p className="muted" style={{ marginTop: ".9rem", maxWidth: 340 }}>قاموس عربي–إنجليزي ومساحة تعلّم متكاملة: المعنى في سياقه، والنطق المسموع، والتدريب بالمايك.</p>
          </div>
          <div>
            <h4>تعلّم</h4>
            <div className="footer-links">
              <a href={href("words")}>الكلمات</a><a href={href("verbs")}>الأفعال</a><a href={href("phrases")}>التعبيرات</a><a href={href("grammar")}>القواعد</a>
            </div>
          </div>
          <div>
            <h4>أدوات</h4>
            <div className="footer-links">
              <a href={href("learning")}>مركز التعلّم و PTE</a><a href={href("dict")}>القاموس الشامل</a><a href={href("translate")}>الترجمة</a><a href={href("speech")}>تدريب النطق</a><a href={href("saved")}>مكتبتي</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p className="signature" lang="ar">
            <span className="gem" aria-hidden="true">✦</span>
            <span className="txt">صنع بإحسان في المدينة المنورة 2027</span>
            <span className="gem" aria-hidden="true">✦</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

export function BackToTop() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      setP(Math.min(1, window.scrollY / Math.max(1, h.scrollHeight - h.clientHeight)));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const C = 2 * Math.PI * 22;
  return (
    <button className={`to-top ${p < 0.06 ? "hide" : ""}`} aria-label="للأعلى" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
      <svg className="pr" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" strokeDasharray={C} strokeDashoffset={C * (1 - p)} /></svg>
      <Icon name="up" style={{ width: 20, height: 20 }} />
    </button>
  );
}
