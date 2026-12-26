/**
 * Presentation-only parsing of the extracted PDF text.
 * Every source line is kept, in order; only line wrapping is re-flowed.
 */
export type Block =
  | { t: "label" | "heading" | "step" | "marker" | "formula" | "bullet"; text: string }
  | { t: "en"; text: string }
  | { t: "ar"; lines: string[] }
  | { t: "table"; head: string[]; rows: { wrong: string; right: string; ar: string[] }[] };
export interface Section { title: string | null; blocks: Block[] }

const AR = /[\u0600-\u06FF]/;
const SPACED = /^(?:[A-Z0-9&+·\-–] +){2,}[A-Z0-9&+·\-–]?/;
const isHeading = (l: string) =>
  !AR.test(l) && (/^(Template [A-Z]\b|Tips\b|Common mistakes)/.test(l) || (/^[A-Z][A-Z\s&/'\-]{2,40}$/.test(l) && !/^(WRONG|RIGHT)$/.test(l)));
export const sentences = (s: string) =>
  s.match(/[^.!?]+(?:[.!?]+(?!\s|["”')\]]|$)[^.!?]+)*[.!?]*["”')\]]*\s*/g)?.map((x) => x.trim()).filter(Boolean) ?? [s];

/** Join wrapped PDF lines back into one. */
function wraps(prev: string, next: string) {
  if (/[+/,\-–(]$/.test(prev)) return true;
  if (/^[a-z(]/.test(next)) return !/[.!?:]$/.test(prev);
  return prev.length > 78 && !/[.!?:]$/.test(prev);
}

export function parsePage(src: string): Section[] {
  const lines = src.split("\n").map((l) => l.trim()).filter(Boolean);
  const out: Section[] = [{ title: null, blocks: [] }];
  const blocks = () => out[out.length - 1].blocks;
  let en = "";
  const flush = () => {
    if (!en) return;
    const formula = /^(subject|Do \/|Did \+|Will \+|Am \/|Have \/|[A-Za-z/ ]+ \+ )/.test(en) || / \+ /.test(en);
    blocks().push({ t: formula ? "formula" : "en", text: en });
    en = "";
  };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^W ?R ?O ?N ?G$/.test(l) && /^R ?I ?G ?H ?T$/.test(lines[i + 1] || "")) {
      flush();
      const head = [l, lines[i + 1], lines[i + 2] || ""];
      const rows: { wrong: string; right: string; ar: string[] }[] = [];
      let j = i + 3;
      while (j < lines.length) {
        let text = "";
        let k = j;
        while (k < lines.length && !AR.test(lines[k]) && !SPACED.test(lines[k]) && !isHeading(lines[k])) text += (text ? " " : "") + lines[k++];
        const s = sentences(text);
        if (s.length !== 2) break;
        const ar: string[] = [];
        // Arabic explanation, including its short punctuation / fragment lines
        while (k < lines.length && !SPACED.test(lines[k]) && !isHeading(lines[k]) && (AR.test(lines[k]) || lines[k].length <= 14)) ar.push(lines[k++]);
        rows.push({ wrong: s[0], right: s[1], ar });
        j = k;
      }
      if (rows.length) {
        blocks().push({ t: "table", head, rows });
        i = j - 1;
        continue;
      }
    }
    if (SPACED.test(l) && !AR.test(l)) { flush(); out.push({ title: null, blocks: [{ t: "label", text: l }] }); }
    else if (isHeading(l)) { flush(); out.push({ title: l, blocks: [] }); }
    else if (/^[+−?]$/.test(l)) { flush(); blocks().push({ t: "marker", text: l }); }
    else if (/^\d{1,3}$/.test(l)) { flush(); blocks().push({ t: "step", text: l }); }
    else if (AR.test(l)) {
      flush();
      const last = blocks()[blocks().length - 1];
      if (last?.t === "ar") last.lines.push(l);
      else blocks().push({ t: "ar", lines: [l] });
    } else if (/^•/.test(l)) { flush(); en = l; }
    else if (en && wraps(en, l)) en += " " + l;
    else { flush(); en = l; }
  }
  flush();
  return out.filter((s) => s.title || s.blocks.length);
}

export interface BankItem { title: string | null; paragraphs: string[] }
export function parseBank(src: string): BankItem[] {
  const out: BankItem[] = [{ title: null, paragraphs: [] }];
  let para = "";
  const flush = () => { if (para) out[out.length - 1].paragraphs.push(para); para = ""; };
  for (const raw of src.split("\n")) {
    const l = raw.trim();
    if (!l) { flush(); continue; }
    if (/^\d{1,3}\s*[)）]/.test(l)) { flush(); out.push({ title: l, paragraphs: [] }); }
    else if (para && (wraps(para, l) || para.slice(-1).match(/[A-Za-z,]/) && raw.length > 40)) para += " " + l;
    else { flush(); para = l; }
  }
  flush();
  return out.filter((x) => x.title || x.paragraphs.length);
}
