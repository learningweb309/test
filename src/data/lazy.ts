/* Lazily evaluated heavy datasets (kept byte-identical in ./raw). */
/* eslint-disable @typescript-eslint/no-explicit-any */
let glossP: Promise<Record<string, Record<string, string>>> | null = null;
export function loadGlosses() {
  glossP ||= import("./raw/data-dict-glosses.js?raw").then((m) => new Function(m.default + "\n;return dictGloss;")());
  return glossP;
}

let trP: Promise<any> | null = null;
export function loadTranslate() {
  trP ||= import("./raw/data-translate.js?raw").then((m) =>
    new Function(m.default + "\n;return {TR_LANGS, TR_ORDER, TR_TOPICS, TR_ROWS, trTranslate};")()
  );
  return trP;
}

let pteP: Promise<any> | null = null;
export function loadPte() {
  pteP ||= Promise.all([
    import("./raw/pte-resources.js?raw"),
    import("./raw/pte-handout-content.js?raw"),
    import("./raw/pte-weekly-bank.js?raw"),
  ]).then(([a, b, c]) => {
    const w: any = {};
    new Function("window", a.default)(w);
    new Function("window", b.default)(w);
    new Function("window", c.default)(w);
    return {
      resources: w.LUGHATY_PTE_RESOURCES,
      handouts: w.LUGHATY_PTE_HANDOUTS,
      bank: w.LUGHATY_PTE_WEEKLY_BANK as any[],
    };
  });
  return pteP;
}
