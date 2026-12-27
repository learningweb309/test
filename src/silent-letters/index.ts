/**
 * Silent-letter highlighter for لُغتي.
 *
 * It scans the visible English text of the page and highlights the letters
 * that are written but NOT pronounced (kn-ow, clim-b, wr-ite, ni-gh-t, ...).
 *
 * The highlighting uses the CSS Custom Highlight API: only "Range" objects
 * are painted, the DOM is never modified, so React (which owns the page)
 * keeps working exactly as before.
 */
import { analyzeText, type SilentKind } from "./analyze";

const NAME_MAIN = "lg-silent";
const NAME_E = "lg-silent-e";
const STORE_KEY = "lughaty-silent-letters";

interface Prefs {
  main: boolean;
  e: boolean;
}

interface CacheEntry {
  text: string;
  main: Range[];
  e: Range[];
}

type HighlightRegistry = {
  set(name: string, h: unknown): void;
  delete(name: string): void;
};

const SKIP_SELECTOR =
  "script,style,noscript,textarea,input,select,option,svg,[data-silent-ignore],[contenteditable='true']";

const IPA_CHARS = /[\u0250-\u02FF]/;

function loadPrefs(): Prefs {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (raw && typeof raw === "object") {
      return { main: raw.main !== false, e: raw.e !== false };
    }
  } catch {
    /* ignore */
  }
  return { main: true, e: true };
}

function savePrefs(p: Prefs) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const CSS_TEXT = `
::highlight(${NAME_MAIN}){background-color:#ffd9df;color:#a8102b}
::highlight(${NAME_E}){background-color:#ffeec2;color:#7a4b00}
.dark ::highlight(${NAME_MAIN}){background-color:#6b2434;color:#ffc7d1}
.dark ::highlight(${NAME_E}){background-color:#57420f;color:#ffdf9a}

.lgs-ui{position:fixed;z-index:60;bottom:84px;inset-inline-end:16px;font-family:var(--font-ar,system-ui,sans-serif);direction:rtl}
.lgs-fab{display:inline-flex;align-items:center;gap:.5rem;height:42px;padding:0 .85rem;border-radius:99px;border:1px solid var(--line-strong,#0002);background:var(--surface,#fff);color:var(--ink,#111);font:600 .86rem/1 var(--font-ar,system-ui,sans-serif);box-shadow:var(--shadow-2,0 6px 20px -8px #0003);cursor:pointer;transition:transform .2s,border-color .2s}
.lgs-fab:hover{border-color:var(--accent,#0b6b5d);transform:translateY(-2px)}
.lgs-fab[aria-pressed=false]{opacity:.75}
.lgs-demo{direction:ltr;font-family:var(--font-en,Inter,system-ui,sans-serif);font-weight:700;letter-spacing:.01em}
.lgs-m{background:#ffd9df;color:#a8102b;border-radius:3px;padding:0 1px}
.lgs-e{background:#ffeec2;color:#7a4b00;border-radius:3px;padding:0 1px}
.dark .lgs-m{background:#6b2434;color:#ffc7d1}
.dark .lgs-e{background:#57420f;color:#ffdf9a}
.lgs-panel{position:absolute;bottom:52px;inset-inline-end:0;width:min(320px,calc(100vw - 32px));padding:1rem;border-radius:18px;border:1px solid var(--line-strong,#0002);background:var(--surface,#fff);color:var(--ink,#111);box-shadow:var(--shadow-3,0 20px 48px -20px #0004);display:none}
.lgs-ui.open .lgs-panel{display:block;animation:lgsIn .2s ease both}
@keyframes lgsIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.lgs-panel h4{margin:0 0 .25rem;font-size:1rem;font-weight:700}
.lgs-panel p{margin:0 0 .75rem;color:var(--muted,#555);font-size:.82rem;line-height:1.6}
.lgs-row{display:flex;align-items:center;justify-content:space-between;gap:.75rem;padding:.55rem 0;border-top:1px solid var(--line,#0001);cursor:pointer;font-size:.88rem;font-weight:600}
.lgs-row small{display:block;font-weight:400;color:var(--muted,#555);font-size:.76rem;margin-top:.1rem}
.lgs-row .lgs-demo{font-size:.9rem}
.lgs-sw{position:relative;flex:none;width:40px;height:23px;border-radius:99px;background:var(--line-strong,#0003);transition:background .2s}
.lgs-sw::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:17px;height:17px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0004;transition:inset-inline-start .2s}
.lgs-row input{position:absolute;opacity:0;pointer-events:none}
.lgs-row input:checked + .lgs-sw{background:var(--accent,#0b6b5d)}
.lgs-row input:checked + .lgs-sw::after{inset-inline-start:20px}
.lgs-row input:focus-visible + .lgs-sw{outline:3px solid var(--accent-2,#13907c);outline-offset:2px}
.lgs-ex{margin-top:.6rem;padding-top:.7rem;border-top:1px solid var(--line,#0001);display:flex;flex-wrap:wrap;gap:.35rem .9rem;direction:ltr;font-family:var(--font-en,Inter,system-ui,sans-serif);font-weight:600;font-size:.95rem}
@media(max-width:640px){.lgs-ui{bottom:84px;inset-inline-end:12px}.lgs-fab .lgs-label{display:none}.lgs-fab{padding:0 .7rem}}
`;

/* ------------------------------------------------------------------ */
/*  Scanner                                                            */
/* ------------------------------------------------------------------ */
function start() {
  const registry: HighlightRegistry | undefined = (
    globalThis as unknown as { CSS?: { highlights?: HighlightRegistry } }
  ).CSS?.highlights;
  const HighlightCtor = (globalThis as unknown as { Highlight?: new (...r: Range[]) => unknown })
    .Highlight;
  if (!registry || !HighlightCtor) return; // very old browser: do nothing

  const prefs = loadPrefs();
  const cache = new WeakMap<Text, CacheEntry>();
  let timer: number | undefined;
  let allMain: Range[] = [];
  let allE: Range[] = [];

  const style = document.createElement("style");
  style.setAttribute("data-silent-ignore", "");
  style.textContent = CSS_TEXT;
  document.head.appendChild(style);

  function paint() {
    if (prefs.main && allMain.length) registry!.set(NAME_MAIN, new HighlightCtor!(...allMain));
    else registry!.delete(NAME_MAIN);
    if (prefs.e && allE.length) registry!.set(NAME_E, new HighlightCtor!(...allE));
    else registry!.delete(NAME_E);
  }

  function analyzeNode(node: Text): CacheEntry {
    const text = node.data;
    const entry: CacheEntry = { text, main: [], e: [] };
    if (!/[A-Za-z]{2}/.test(text)) return entry;
    // phonetic transcriptions such as /ˈtrækɪŋ/ or [kæt] are not spelling
    if (IPA_CHARS.test(text) || /^\s*[/[].*[/\]]\s*$/.test(text)) return entry;
    const parent = node.parentElement;
    if (!parent || parent.closest(SKIP_SELECTOR)) return entry;

    for (const mk of analyzeText(text)) {
      const range = document.createRange();
      range.setStart(node, mk.start);
      range.setEnd(node, mk.end);
      (mk.kind as SilentKind) === "main" ? entry.main.push(range) : entry.e.push(range);
    }
    return entry;
  }

  function scan() {
    timer = undefined;
    const main: Range[] = [];
    const e: Range[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n: Node | null;
    while ((n = walker.nextNode())) {
      const node = n as Text;
      let entry = cache.get(node);
      if (!entry || entry.text !== node.data) {
        entry = analyzeNode(node);
        cache.set(node, entry);
      }
      if (entry.main.length) main.push(...entry.main);
      if (entry.e.length) e.push(...entry.e);
    }
    allMain = main;
    allE = e;
    paint();
  }

  function schedule() {
    if (timer !== undefined) return;
    timer = window.setTimeout(scan, 90);
  }

  new MutationObserver(schedule).observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  buildUi(prefs, () => {
    savePrefs(prefs);
    paint();
  });

  scan();
}

/* ------------------------------------------------------------------ */
/*  Small control (button + panel)                                     */
/* ------------------------------------------------------------------ */
function buildUi(prefs: Prefs, onChange: () => void) {
  const root = document.createElement("div");
  root.className = "lgs-ui";
  root.setAttribute("data-silent-ignore", "");
  root.innerHTML = `
    <div class="lgs-panel" role="dialog" aria-label="الحروف الصامتة">
      <h4>الحروف الصامتة</h4>
      <p>الحرف المظلّل مكتوب في الكلمة لكنه <b>لا يُنطق</b>. مثال: في <span class="lgs-demo"><span class="lgs-m">k</span>now</span> نقول «نو».</p>
      <label class="lgs-row">
        <span>الحروف الصامتة
          <small>kn · wr · mb · gh · lk · ...</small>
        </span>
        <input type="checkbox" data-k="main" />
        <span class="lgs-sw"></span>
      </label>
      <label class="lgs-row">
        <span>حرف e الأخير
          <small>الـ e الصامتة في آخر الكلمة</small>
        </span>
        <input type="checkbox" data-k="e" />
        <span class="lgs-sw"></span>
      </label>
      <div class="lgs-ex" aria-hidden="true">
        <span><span class="lgs-m">k</span>nee</span>
        <span>clim<span class="lgs-m">b</span></span>
        <span><span class="lgs-m">w</span>rite</span>
        <span>ni<span class="lgs-m">gh</span>t</span>
        <span>lis<span class="lgs-m">t</span>en</span>
        <span>mak<span class="lgs-e">e</span></span>
      </div>
    </div>
    <button type="button" class="lgs-fab" aria-expanded="false" aria-pressed="true" title="تمييز الحروف الصامتة">
      <span class="lgs-demo" aria-hidden="true"><span class="lgs-m">k</span>now</span>
      <span class="lgs-label">الحروف الصامتة</span>
    </button>`;
  document.body.appendChild(root);

  const fab = root.querySelector<HTMLButtonElement>(".lgs-fab")!;
  const inputs = root.querySelectorAll<HTMLInputElement>("input[data-k]");

  const sync = () => {
    inputs.forEach((i) => {
      i.checked = prefs[i.dataset.k as keyof Prefs];
    });
    fab.setAttribute("aria-pressed", String(prefs.main || prefs.e));
  };
  sync();

  fab.addEventListener("click", () => {
    const open = root.classList.toggle("open");
    fab.setAttribute("aria-expanded", String(open));
  });
  inputs.forEach((i) =>
    i.addEventListener("change", () => {
      prefs[i.dataset.k as keyof Prefs] = i.checked;
      sync();
      onChange();
    })
  );
  document.addEventListener("pointerdown", (ev) => {
    if (root.classList.contains("open") && !root.contains(ev.target as Node)) {
      root.classList.remove("open");
      fab.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && root.classList.contains("open")) {
      root.classList.remove("open");
      fab.setAttribute("aria-expanded", "false");
      fab.focus();
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", start, { once: true });
} else {
  start();
}
