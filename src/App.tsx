import { useEffect } from "react";
import { BackToTop, Footer, Header } from "./components/Chrome";
import { Cursor } from "./components/Cursor";
import { Modals } from "./components/Modals";
import { useRoute } from "./lib/router";
import { StoreProvider, useStore } from "./lib/store";
import { Grammar, Phrases, Verbs, Words } from "./pages/Browse";
import Home from "./pages/Home";
import Learning from "./pages/Learning";
import { Dict, Saved, Speech, Translate } from "./pages/Tools";

const TITLES: Record<string, string> = {
  home: "لُغتي — قاموس إنجليزي عربي وتعلّم النطق",
  words: "الكلمات", verbs: "الأفعال", phrases: "التعبيرات", grammar: "القواعد", learning: "مركز التعلّم و PTE",
  dict: "القاموس الشامل", translate: "الترجمة", speech: "تدريب النطق", saved: "مكتبتي",
};

function Shell() {
  const route = useRoute();
  const { toastMsg } = useStore();
  const page = TITLES[route.path] ? route.path : "home";

  useEffect(() => {
    document.title = page === "home" ? TITLES.home : `${TITLES[page]} · لُغتي`;
    window.scrollTo({ top: 0 });
    document.getElementById("boot")?.remove();
  }, [page]);

  return (
    <>
      <div className="ambient" aria-hidden="true"><i /><i /></div>
      <a href="#main" className="sr-only" style={{ position: "absolute", left: -999 }}>تخطَّ إلى المحتوى</a>
      <Header page={page} />
      <main id="main" key={page}>
        {page === "home" && <Home />}
        {page === "words" && <Words route={route} />}
        {page === "verbs" && <Verbs route={route} />}
        {page === "phrases" && <Phrases route={route} />}
        {page === "grammar" && <Grammar />}
        {page === "learning" && <Learning />}
        {page === "dict" && <Dict />}
        {page === "translate" && <Translate />}
        {page === "speech" && <Speech />}
        {page === "saved" && <Saved />}
      </main>
      <Footer />
      <BackToTop />
      <Modals />
      {toastMsg && <div className="toast" role="status" aria-live="polite">{toastMsg}</div>}
      <Cursor />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
