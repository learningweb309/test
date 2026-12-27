/**
 * Silent-letter analyser for English words.
 *
 * Every rule is a regular expression in which the letters that are NOT
 * pronounced are wrapped in capture groups.  All captured groups of every
 * match are reported as silent.  `skip` cancels a rule for special words.
 *
 * Two kinds of marks are produced:
 *   - "main"  : consonants / digraphs that are written but never pronounced
 *               (kn-ow, clim-b, wr-ite, ni-gh-t, ...)
 *   - "e"     : the final silent "e" (mak-e, tabl-e, ...)
 */

export type SilentKind = "main" | "e";

export interface SilentMark {
  /** index of the first silent letter inside the word */
  start: number;
  /** index after the last silent letter */
  end: number;
  kind: SilentKind;
}

interface Rule {
  re: RegExp;
  skip?: RegExp;
}

const r = (re: RegExp, skip?: RegExp): Rule => ({
  re: new RegExp(re.source, "dg"),
  skip,
});

/* ------------------------------------------------------------------ */
/*  Rules for the "main" category                                      */
/* ------------------------------------------------------------------ */
const MAIN_RULES: Rule[] = [
  /* ---- silent first letter of a cluster ---- */
  r(/^(?:un|pen|pocket)?(k)n/), //            knee · know · knife · unknown
  r(/^(g)n/), //                              gnome · gnaw · gnat
  r(/^(p)s/), //                              psychology · psalm · pseudo
  r(/^(p)n/), //                              pneumonia
  r(/^(p)t(?:ero|omaine|armigan|olem)/), //   pterodactyl
  r(/^(m)n/), //                              mnemonic
  r(/(?<![aou])(w)r/), //                       write · wrong · wrap · typewriter
  r(/^a(w)ry/), //                            awry
  r(/^t(w)o(?:s)?$/), //                      two
  r(/^s(w)ord/), //                           sword
  r(/ans(w)er/), //                           answer

  /* ---- wh- ---- */
  r(/^(w)h(?=o(?:$|m|se|ever|le|lly))/), //   who · whom · whose · whole
  r(/^w(h)(?!o(?:$|m|se|ever|le|lly))/), //   what · when · where · which · why
  r(/^(?:some|any|every|no|else|mean|over|under)w(h)/), // somewhere · meanwhile

  /* ---- -mb / -mn ---- */
  r(/m(b)(?:s|ed|ing)?$/), //                 climb · thumb · comb · bomb
  r(/^(?:bom|clim|plum|dum)(b)(?:er|ers)$/), // bomber · climber · plumber
  r(/m(n)(?:s|ed|ing)?$/), //                 autumn · column · hymn · damn

  /* ---- -gn / -gm ---- */
  r(/^(?!wagner)[a-z]*[aeiouy](g)n(?:s|ed|ing|er|ers|ment|ments|ly)?$/), // sign · design · foreign · reign
  r(/^(?:colo|champa|lasa)(g)ne$/), //        cologne · champagne
  r(/^(?:paradi|diaphra|phle)(g)m/), //       paradigm · diaphragm · phlegm

  /* ---- gh ---- */
  r(/(?<=i)(gh)/), //                         night · light · high · weigh · eight
  r(/(?<=au)(gh)/, /laugh|draught/), //       caught · daughter · taught
  r(
    /(?<=ou)(gh)/,
    /^(?:un)?(?:rough|tough|enough|cough|trough|hiccough|chough|slough)/
  ), //                                       though · through · thought · bought

  /* ---- silent l ---- */
  r(/(?<=a)(l)k/, /^alk|^balkan|valk|^alkal|goalk/), // walk · talk · chalk · stalk
  r(/(?<=o)(l)k/, /volk/), //                 folk · yolk
  r(/^(?:(?:be)?h|c)a(l)f/), //               half · calf · behalf
  r(/^(?:h|c)a(l)ve/), //                     halve · calves
  r(/^(?:c|p|b|ps|qu|emb|nap)a(l)m/), //      calm · palm · balm · psalm
  r(/^a(l)mond/), //                          almond
  r(/^sa(l)mon/, /salmonella/), //            salmon
  r(/^a(l)ms$/), //                           alms
  r(/^(?:c|w|sh)ou(l)d(?:$|n)/), //             could · would · should

  /* ---- silent b ---- */
  r(/(?:(?<=de)|(?<=dou))(b)t/), //           debt · doubt · indebted
  r(/su(b)tl/), //                            subtle · subtly

  /* ---- silent t ---- */
  r(/s(t)l(?:e(?:s|d|toe)?|ing|ers?)$/), //   castle · whistle · bustle · mistletoe
  r(/s(t)en(?:s|ed|ing|er|ers)?$/, /tungsten|kirsten|austen|carsten|kristen/), // listen · fasten
  r(/f(t)en(?:s|ed|ing|er|ers)?$/), //        soften · often
  r(/chris(t)mas/), //                        Christmas
  r(/mor(t)gage/), //                         mortgage
  r(
    /^(?:balle|bouque|buffe|cabare|chale|gourme|sache|vale|croque|parque|bere|bide|cache|ricoche|croche|tourniquet|sorbe|duve|gile|beigne)(t)s?$/
  ),
  r(/^(?:depo|rappor|merlo|taro|ragou)(t)s?$/),
  r(/^debu(t)(?:s|ed|ing)?$/),
  r(/as(th)ma/), //                           asthma

  /* ---- silent h ---- */
  r(/^(?:dis)?(h)(?:onest|onor|onour|our|eir)/), // hour · honest · heir
  r(/^ex(h)(?:aust|ibit|ilarat|ort|um)/), //  exhaust · exhibit
  r(/ve(h)icle/), //                          vehicle
  r(/ve(h)ement/), //                         vehement
  r(/anni(h)ilat/), //                        annihilate
  r(/^r(h)/), //                              rhyme · rhythm · rhino
  r(/rr(h)/), //                              diarrhea · hemorrhage · myrrh
  r(/^jo(h)n$/), //                           John

  /* ---- silent c ---- */
  r(
    /(?<=s)(c)(?=[eiy])/,
    /^scept|consci|luscious|fasci(?:a|s)|crescend/
  ), //                                       science · scene · ascend · descend · scissors
  r(/(?<=mus|pus)(c)le/), //                  muscle
  r(/^indi(c)t/), //                          indict

  /* ---- silent p / s ---- */
  r(/recei(p)t/), //                          receipt
  r(/cu(p)board/), //                         cupboard
  r(/ras(p)berr/), //                         raspberry
  r(/^cou(p)s?$/), //                         coup
  r(/^cor(ps)$/), //                          corps
  r(/^i(s)land/), //                          island
  r(/^i(s)le/), //                            isle
  r(/^ai(s)le/), //                           aisle
  r(/^debri(s)$/), //                         debris
  r(/^vi(s)count/), //                        viscount

  /* ---- silent d ---- */
  r(/^we(d)nesday/), //                       Wednesday
  r(/^han(d)some/), //                        handsome
  r(/^san(d)wich/), //                        sandwich
  r(/han(d)kerchief/), //                     handkerchief
  r(/^gran(d)(?:ma|pa|mother|father|son)/), // grandma · grandfather

  /* ---- silent u / ue ---- */
  r(
    /^g(u)(?=[aeiy])/,
    /^gua(?:m|temala|dalupe|va|no|camole|n)/
  ), //                                       guess · guide · guitar · guard
  r(/disg(u)ise/), //                         disguise
  r(/g(ue)(?:s|d|ly)?$/, /^argu|ague|segue|^dengue/), // league · tongue · plague · dialogue
  r(/^(?:re|out)?b(u)il[dt]/), //             build · built
  r(/^b(u)y/), //                             buy
  r(/^b(u)r(?:y|ied|ies|ial)/), //            bury · buried
  r(/bisc(u)it/), //                          biscuit
  r(/circ(u)it/), //                          circuit
  r(/^que(ue)(?:s|d)?$/), //                  queue

  /* ---- other vowels ---- */
  r(/fr(i)end/), //                           friend
  r(/bus(i)ness/), //                         business
  r(/pe(o)ple/), //                           people
  r(/le(o)pard/), //                          leopard
  r(/je(o)pard/), //                          jeopardy

  /* ---- misc. ---- */
  r(/ya(ch)t/), //                            yacht
  r(/feb(r)uary/), //                         February
];

/** Words whose final "e" IS pronounced (or is not a "magic e"). */
const FINAL_E_PRONOUNCED = new Set(
  (
    "maybe recipe simile apostrophe catastrophe sesame epitome hyperbole anemone acne " +
    "karate coyote adobe finale cafe forte guacamole abalone penne syncope calliope " +
    "nike jesse pele kobe resume cliche fiance karaoke anime latte chipotle machete " +
    "belvedere monte allele ukulele sake pesto"
  ).split(" ")
);

const VOWELS = /[aeiouy]/;

/**
 * Returns the silent letters of one alphabetic word (no apostrophes / digits).
 * Marks are sorted and never overlap.
 */
export function analyzeWord(word: string): SilentMark[] {
  const w = word.toLowerCase();
  if (w.length < 2 || !/^[a-z]+$/.test(w)) return [];

  const main = new Set<number>();

  for (const rule of MAIN_RULES) {
    if (rule.skip && rule.skip.test(w)) continue;
    rule.re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.re.exec(w))) {
      const idx = (m as RegExpExecArray & { indices?: Array<[number, number] | undefined> })
        .indices;
      if (idx) {
        for (let g = 1; g < idx.length; g++) {
          const span = idx[g];
          if (!span) continue;
          for (let i = span[0]; i < span[1]; i++) main.add(i);
        }
      }
      if (m[0].length === 0) rule.re.lastIndex++;
    }
  }

  const marks: SilentMark[] = [];
  const sorted = [...main].sort((a, b) => a - b);
  for (const i of sorted) {
    const last = marks[marks.length - 1];
    if (last && last.kind === "main" && last.end === i) last.end = i + 1;
    else marks.push({ start: i, end: i + 1, kind: "main" });
  }

  /* ---- final silent e (consonant + e, with another vowel before) ---- */
  const n = w.length;
  if (
    w[n - 1] === "e" &&
    n >= 3 &&
    !VOWELS.test(w[n - 2]) &&
    VOWELS.test(w.slice(0, n - 2)) &&
    !FINAL_E_PRONOUNCED.has(w) &&
    !main.has(n - 1)
  ) {
    marks.push({ start: n - 1, end: n, kind: "e" });
  }

  return marks;
}

/**
 * Splits free text into English words and returns the absolute character
 * ranges of the silent letters inside `text`.
 */
export function analyzeText(text: string): SilentMark[] {
  const out: SilentMark[] = [];
  // a "token" is a run of latin letters; apostrophes split the pieces
  const tokenRe = /[A-Za-z]+/g;
  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(text))) {
    const start = m.index;
    const end = start + m[0].length;
    // ignore pieces glued to IPA symbols, digits or underscores (e.g. "/ˈtrækɪŋ/")
    const before = start > 0 ? text[start - 1] : "";
    const after = end < text.length ? text[end] : "";
    if (/[\u00C0-\u02FF\u0370-\u03FF0-9_]/.test(before + after)) continue;
    for (const mk of analyzeWord(m[0])) {
      out.push({ start: start + mk.start, end: start + mk.end, kind: mk.kind });
    }
  }
  return out;
}
