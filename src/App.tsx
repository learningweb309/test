import { useMemo, useState } from "react";
import { CURSORS, cursorCss, svgUrl, type CursorDef } from "./cursors";

const CHANGED = ["pencil", "quill", "bolt"];

function Hotspot({ x, y }: { x: number; y: number }) {
  return (
    <span
      className="pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500 ring-2 ring-white"
      style={{ left: `${(x / 32) * 100}%`, top: `${(y / 32) * 100}%` }}
    />
  );
}

function Preview({ svg, x, y, size = 96 }: { svg: string; x: number; y: number; size?: number }) {
  return (
    <div
      className="relative rounded-2xl border border-slate-200 bg-[linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%),linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%)] bg-[length:16px_16px] bg-[position:0_0,8px_8px]"
      style={{ width: size, height: size }}
    >
      <img src={svgUrl(svg)} alt="" width={size} height={size} draggable={false} />
      <Hotspot x={x} y={y} />
    </div>
  );
}

function CompareCard({ c }: { c: CursorDef }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 className="mb-4 text-lg font-bold text-slate-800">{c.name}</h3>
      <div className="flex items-center justify-center gap-4">
        <div className="text-center">
          <Preview svg={c.legacySvg!} x={c.legacyX!} y={c.legacyY!} />
          <p className="mt-2 text-xs text-slate-500">قبل</p>
        </div>
        <span className="text-2xl text-slate-300">←</span>
        <div className="text-center">
          <Preview svg={c.svg} x={c.x} y={c.y} />
          <p className="mt-2 text-xs font-semibold text-emerald-600">بعد</p>
        </div>
      </div>
      <p className="mt-3 text-center text-sm text-slate-600">{c.note}</p>
    </div>
  );
}

export default function App() {
  const [selected, setSelected] = useState("quill");
  const current = useMemo(() => CURSORS.find((c) => c.id === selected)!, [selected]);
  const leaf = CURSORS.find((c) => c.id === "leaf")!;

  return (
    <div dir="rtl" className="min-h-screen bg-[#f6f5f0] px-4 py-10 text-slate-900" style={{ fontFamily: "'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif" }}>
      <div className="mx-auto max-w-5xl space-y-10">
        <header className="space-y-3 text-center">
          <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            مؤشرات الماوس — لُغتي
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">اتجاه المؤشرات زي الورقة الخضراء</h1>
          <p className="mx-auto max-w-2xl text-slate-600">
            الورقة الخضراء نقطتها فوق الشمال وجسمها بيمتد لتحت اليمين. القلم والبرق راسهم دلوقتي فوق، والريشة مؤخرتها فوق —
            من غير ما الأشكال نفسها تتغيّر، دي تدوير بس.
          </p>
        </header>

        {/* Before / after */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold">قبل وبعد</h2>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-3xl bg-emerald-50 p-5 ring-1 ring-emerald-200">
              <h3 className="mb-4 text-lg font-bold text-emerald-900">{leaf.name} (المرجع)</h3>
              <div className="flex justify-center">
                <Preview svg={leaf.svg} x={leaf.x} y={leaf.y} />
              </div>
              <p className="mt-3 text-center text-sm text-emerald-800">النقطة الحمراء = مكان الضغط</p>
            </div>
            {CURSORS.filter((c) => CHANGED.includes(c.id)).map((c) => (
              <CompareCard key={c.id} c={c} />
            ))}
          </div>
        </section>

        {/* Live test */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold">جرّب المؤشر</h2>
          <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
            <div
              className="flex min-h-[320px] items-center justify-center rounded-3xl border-2 border-dashed border-emerald-300 bg-white p-6 text-center"
              style={{ cursor: cursorCss(current) }}
            >
              <div>
                <p className="text-lg font-bold text-slate-800">حرّك الماوس هنا</p>
                <p className="mt-1 text-sm text-slate-500">
                  المؤشر الحالي: <b>{current.name}</b>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 content-start gap-2 rounded-3xl bg-white p-3 ring-1 ring-slate-200">
              {CURSORS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelected(c.id)}
                  aria-pressed={selected === c.id}
                  className={`flex flex-col items-center gap-1 rounded-2xl border p-2 text-xs font-semibold transition ${
                    selected === c.id
                      ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 text-slate-600 hover:border-emerald-300"
                  }`}
                >
                  <img src={svgUrl(c.svg)} alt="" width={36} height={36} draggable={false} />
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </section>

        <footer className="pb-6 text-center text-xs text-slate-500">
          التعريفات كلها في <code dir="ltr" className="rounded bg-slate-200 px-1.5 py-0.5">src/cursors.ts</code> — الـ hotspot بيتحسب أوتوماتيك مع التدوير.
        </footer>
      </div>
    </div>
  );
}
