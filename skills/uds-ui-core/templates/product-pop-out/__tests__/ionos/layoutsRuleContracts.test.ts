import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SPECS, contractTags } from './appFrameSpecs';
import { BUDGETS } from './appFrameSlots';

// Task 6d (2026-12-18): codegen reads the app-frame components' props only from the rules — the named layout's section and
// its card's in `uds-wireframe/rules/ionos/layouts.md`, and `CompactFrame` and `ShellPage` in `ionos/frame-choice.md` (the
// README is not copied into the render workspace). So every contract a rule writes must be the exported props type's: every
// prop, each optional one marked `?`, nothing else. `SPECS` holds each component's props, checked against its type by tsc
// (appFrameSpecs.ts); this test holds the rules to SPECS.

const rule = (name: string) =>
  fileURLToPath(new URL(`../../../../../uds-wireframe/rules/ionos/${name}`, import.meta.url));
const LAYOUTS = rule('layouts.md');
const FRAME_CHOICE = rule('frame-choice.md');

/** Every contract tag in the ```tsx blocks of `text`, and those in its inline code spans that open a JSX tag; a rule's
 *  `## Example` section (a usage, not a contract) is left out. */
function ruleTags(rule: string): { name: string; props: string[] }[] {
  const at = rule.indexOf('\n## Example');
  const text = at < 0 ? rule : rule.slice(0, at);
  const blocks = [...text.matchAll(/```tsx\n([\s\S]*?)```/g)].map((m) => m[1]!);
  const prose = text.replace(/```tsx\n[\s\S]*?```/g, '');
  const spans = [...prose.matchAll(/`(<[A-Z][^`]*>)`/g)].map((m) => m[1]!);
  return [...blocks, ...spans].flatMap((src) => contractTags(src));
}

/** Task 7 fix round 1 (ruling R57): the props the rules never quote. An illustration's `photo` slots are documented only in
 *  the images-scoped codegen rule (`uds-ui-core/rules/shared/illustration-images.md`), so a run without images, and every
 *  hybrid, never sees them; the README (and the props types) keep them. The Editor's is a key of its `site`. */
export const RULE_OMITTED: Record<string, string[]> = { AiSuggestion: ['photo'], StatusCard: ['photo'] };
const RULE_OMITTED_TEXT: Record<string, string> = { AiSuggestion: ' photo?', StatusCard: ' photo?', Editor: ', photo?' };
const want = (name: string) =>
  Object.entries(SPECS[name]!).filter(([k]) => !(RULE_OMITTED[name] ?? []).includes(k))
    .map(([k, v]) => (k === 'children' ? k : v === 'optional' ? `${k}?` : k)).sort();

describe('the rules state each app-frame component\'s props as its type does (Task 6d)', () => {
  it('both rules exist', () => {
    expect(existsSync(LAYOUTS), LAYOUTS).toBe(true);
    expect(existsSync(FRAME_CHOICE), FRAME_CHOICE).toBe(true);
  });

  for (const [label, file] of [['layouts.md', LAYOUTS], ['frame-choice.md', FRAME_CHOICE]] as const) {
    it(`${label}: every contract of a known component names every prop, marks the optional ones and names nothing else`, () => {
      const tags = ruleTags(readFileSync(file, 'utf8')).filter((t) => SPECS[t.name]);
      expect(tags.length, `${label} states some contract`).toBeGreaterThan(0);
      for (const t of tags) expect([...t.props].sort(), `${label}: <${t.name}>`).toEqual(want(t.name));
    });
  }

  it('layouts.md states every layout and every card once; frame-choice.md states CompactFrame and ShellPage', () => {
    const named = ruleTags(readFileSync(LAYOUTS, 'utf8')).map((t) => t.name);
    for (const n of ['Conversation', 'MasterDetail', 'Setup', 'Editor', 'Calendar', 'Console', 'Dashboard', 'DomainSearch', 'ShellPage',
      'AiSuggestion', 'IncomingCall', 'StatusCard', 'ControlCard', 'DomainCard', 'MobilePage', 'MobileSite']) {
      expect(named.filter((x) => x === n), `layouts.md: <${n}>`).toHaveLength(1);
    }
    const fc = ruleTags(readFileSync(FRAME_CHOICE, 'utf8')).map((t) => t.name);
    for (const n of ['CompactFrame', 'ShellPage']) expect(fc, `frame-choice.md: <${n}>`).toContain(n);
  });

  it('the parser reads a rule\'s inline contract span the way it is written', () => {
    expect(ruleTags('the page: `<ShellPage name headline links services cta? photo? text? />`, no light area'))
      .toEqual([{ name: 'ShellPage', props: ['name', 'headline', 'links', 'services', 'cta?', 'photo?', 'text?'] }]);
  });
});

// Task 6h (2026-12-21): the rules quote the README's contracts block as Task 6g left it, verbatim: each layout's and card's
// contract with its counts (Conversation 3 messages, MasterDetail's facts and activity "give them", the Editor's services and
// code lines) and its budgets line (`// budgets <Component>: …`, measured by appFramesBudget.test.ts), so a render carries
// the words the templates fit whole; frame-choice.md's CompactFrame contract carries the README's size line (the Console's S
// by itself, no `size`: frame-choice.md states it without the threshold); large-hybrid.md quotes the two shipped cards a photo hybrid floats (Task 6e: its panels were bars).
const HYBRID = rule('large-hybrid.md');
const README = readFileSync(new URL('../../ionos/README.md', import.meta.url), 'utf8');
const BLOCK = (() => {
  const s = README.indexOf('<!-- app-frame contracts -->');
  return s < 0 ? '' : README.slice(s, README.indexOf('```\n', README.indexOf('```tsx', s) + 6));
})();
/** The README's lines for `name`: from the line that opens its tag (ShellPage: its shell's; MobileSite: its MobilePage's) to
 *  its budgets line and the gloss that follows it (`// (…)`, DomainSearch's), all included. */
function readmeContract(name: string): string {
  const lines = BLOCK.split('\n');
  const open = ({ ShellPage: '<ContainerShell', MobileSite: '<MobilePage' } as Record<string, string>)[name] ?? `<${name} `;
  const i = lines.findIndex((l) => l.trimStart().startsWith(open));
  let j = lines.findIndex((l, k) => i >= 0 && k > i && l.startsWith(`// budgets ${name}:`));
  expect(i, `${name}: its tag in the README`).toBeGreaterThanOrEqual(0);
  expect(j, `${name}: its budgets line in the README`).toBeGreaterThan(i);
  while (lines[j + 1]?.startsWith('// (')) j += 1;
  return lines.slice(i, j + 1).join('\n');
}
/** The README's contract for `name` as the rules quote it: without the `photo` slots (R57). The README must carry each one,
 *  so the strip is never a no-op. */
function ruleQuote(name: string): string {
  const c = readmeContract(name);
  const omit = RULE_OMITTED_TEXT[name];
  if (!omit) return c;
  expect(c.split(omit).length - 1, `${name}: the README states its photo slot once`).toBe(1);
  return c.replace(omit, '');
}
/** The one ```tsx block of the section `heading` (its line up to the next `### `), or undefined. */
function sectionBlock(text: string, heading: string): string | undefined {
  const at = text.indexOf(`\n${heading}\n`);
  if (at < 0) return undefined;
  const next = text.indexOf('\n### ', at + 1);
  const blocks = [...text.slice(at, next < 0 ? undefined : next).matchAll(/```tsx\n([\s\S]*?)\n```/g)].map((m) => m[1]!);
  return blocks.length === 1 ? blocks[0] : undefined;
}
const LAYOUT_SECTIONS = ['Conversation', 'MasterDetail', 'Setup', 'Editor', 'Calendar', 'Console', 'Dashboard', 'DomainSearch', 'ShellPage'];
const CARD_SECTIONS = ['AiSuggestion', 'IncomingCall', 'StatusCard', 'ControlCard', 'DomainCard', 'MobileSite'];

describe('the rules quote the README contracts as Task 6g left them: counts, budgets, the Console\'s default size (Task 6h)', () => {
  it('the README states a budgets line for every layout and card', () => {
    for (const n of [...LAYOUT_SECTIONS, ...CARD_SECTIONS]) expect(readmeContract(n)).toMatch(new RegExp(`// budgets ${n}: \\S`));
  });

  it.each(LAYOUT_SECTIONS)('layouts.md `%s`: its section\'s contract is the README\'s, its counts and budgets line included', (n) => {
    expect(sectionBlock(readFileSync(LAYOUTS, 'utf8'), `### \`${n}\``)).toBe(ruleQuote(n));
  });

  it.each(CARD_SECTIONS)('layouts.md `%s` (highlight): the README\'s contract and budgets line', (n) => {
    expect(sectionBlock(readFileSync(LAYOUTS, 'utf8'), `### \`${n}\` (highlight)`)).toBe(ruleQuote(n));
  });

  // The README's size line names the Console's threshold; frame-choice.md reaches every plain render, so it states the
  // default without the number (the 6f review: "600 px" in its example's intro was a size cue in every prompt, and 6e's
  // codegen copied the Console's `size={height < 600 ? 'S' : 'M'}` onto other layouts); the threshold lives in the Console's
  // own section of layouts.md alone.
  it('frame-choice.md\'s CompactFrame contract: the layout\'s default size, a shipped card by its own box; no 600 px cue', () => {
    const size = BLOCK.split('\n').find((l) => l.startsWith('// size: '));
    expect(size, 'the README states the default size').toBe("// size: the layout's default without it (S: the Console under 600 px high); a shipped card is placed by its own box");
    const fc = readFileSync(FRAME_CHOICE, 'utf8');
    const contract = [...fc.matchAll(/```tsx\n([\s\S]*?)\n```/g)].map((m) => m[1]!).find((b) => b.startsWith('<CompactFrame size?='));
    expect(contract, 'frame-choice.md states the CompactFrame contract').toBeDefined();
    expect(contract!.split('\n')).toContain("// size: the layout's default without it (set none); a shipped card is placed by its own box");
    expect(fc).not.toMatch(/\b600\b/);
  });

  // Task 6j fix round 1 (review finding 2, ruling R48): the Conversation's composer gives way to a result that needs its
  // room, so its contract no longer promises it always; layouts.md quotes the README's line (the test above holds them equal).
  it('the Conversation\'s `input`: the composer is drawn unless a `result` needs its room (README and layouts.md)', () => {
    const line = readmeContract('Conversation').split('\n').find((l) => l.trimStart().startsWith('input?='));
    expect(line).toContain('(the composer is drawn unless a `result` needs its room)');
    expect(readmeContract('Conversation')).not.toContain('always drawn');
    expect(sectionBlock(readFileSync(LAYOUTS, 'utf8'), '### `Conversation`')).toContain('(the composer is drawn unless a `result` needs its room)');
  });

  it('large-hybrid.md: the shipped AiSuggestion and StatusCard as their types, each with the README\'s contract and budgets', () => {
    expect(existsSync(HYBRID), HYBRID).toBe(true);
    const text = readFileSync(HYBRID, 'utf8');
    const tags = ruleTags(text).filter((t) => SPECS[t.name]);
    expect(tags.map((t) => t.name).sort()).toEqual(['AiSuggestion', 'StatusCard']);
    for (const t of tags) expect([...t.props].sort(), `large-hybrid.md: <${t.name}>`).toEqual(want(t.name));
    for (const n of ['AiSuggestion', 'StatusCard']) expect(text).toContain(ruleQuote(n));
  });

  // Task 7 fix round 1 (R57): no rule a run without images reads names an illustration's photo slot on the cards or the
  // Editor's page; the customer site's `photo` (ShellPage, MobileSite) was there before Task 7 and stays.
  it('layouts.md\'s AiSuggestion, StatusCard and Editor sections and large-hybrid.md never name `photo` (R57)', () => {
    const layouts = readFileSync(LAYOUTS, 'utf8');
    for (const h of ['### `AiSuggestion` (highlight)', '### `StatusCard` (highlight)', '### `Editor`']) {
      const at = layouts.indexOf(`\n${h}\n`);
      expect(at, h).toBeGreaterThan(0);
      const next = layouts.indexOf('\n### ', at + 1);
      expect(layouts.slice(at, next < 0 ? undefined : next), h).not.toMatch(/\bphoto\b/);
    }
    expect(readFileSync(HYBRID, 'utf8')).not.toMatch(/\bphoto\?/);
    for (const n of ['AiSuggestion', 'StatusCard', 'Editor']) expect(readmeContract(n), `the README keeps ${n}'s photo slot`).toMatch(/\bphoto\?/);
  });
});

// Task 7 (carried from the 6l review): a contract's example words are what codegen copies, so each must fit its own
// budget (6l: MasterDetail's `['Letzter Kontakt', 'vor 9 Tagen']` against `facts[][0] ≤ 12, facts[][1] ≤ 9` drew "…").
// Every string literal of a budgeted component's tag, in the README's contracts block and in each rule that quotes it
// (layouts.md, frame-choice.md, large-hybrid.md), is at most its slot's budget (`BUDGETS`, the README's numbers); a slot
// written with a fixed index (`results[0].domain`) holds for that element, `[]` for every element.
type Lit = { path: (string | number)[]; value: string };
/** The string literals of a JS-like literal expression (objects, arrays, `a | b` unions, `key?:`, shorthand keys, `…`). */
export function exprLiterals(src: string): Lit[] {
  const toks = [...src.matchAll(/('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|([A-Za-z_$][\w$]*\??)|(-?\d+(?:\.\d+)?)|([{}[\],:|])|\S/g)].map((m) => m[0]);
  let i = 0;
  const out: Lit[] = [];
  const value = (path: (string | number)[]): void => {
    const t = toks[i];
    if (t === '{') { i += 1; object(path); } else if (t === '[') { i += 1; array(path); } else if (t !== undefined && /^['"]/.test(t)) { out.push({ path, value: t.slice(1, -1) }); i += 1; } else i += 1;
    while (toks[i] === '|') { i += 1; value(path); }
  };
  function object(path: (string | number)[]) {
    while (i < toks.length && toks[i] !== '}') {
      const key = toks[i]!.replace(/^['"]|['"]$/g, '').replace(/\?$/, '');
      i += 1;
      if (toks[i] === ':') { i += 1; value([...path, key]); }
      if (toks[i] === ',') i += 1;
    }
    i += 1;
  }
  function array(path: (string | number)[]) {
    let k = 0;
    while (i < toks.length && toks[i] !== ']') { value([...path, k]); k += 1; if (toks[i] === ',') i += 1; }
    i += 1;
  }
  while (i < toks.length) value([]);
  return out;
}
/** Every attribute's string literals of each `<Name …>` tag in `code` (comments dropped), with the attribute's path. */
export function tagLiterals(code: string): { name: string; lits: Lit[] }[] {
  const bare = code.split('\n').map((l) => l.replace(/(^|\s)\/\/.*$/, '$1')).join('\n');
  const out: { name: string; lits: Lit[] }[] = [];
  for (const m of bare.matchAll(/<([A-Z]\w*)\b/g)) {
    const lits: Lit[] = [];
    let j = m.index! + m[0].length;
    while (j < bare.length) {
      while (/\s/.test(bare[j] ?? '')) j += 1;
      if (bare[j] === '>' || bare.startsWith('/>', j)) break;
      const a = /^([A-Za-z_]\w*)\??/.exec(bare.slice(j));
      if (!a) { j += 1; continue; }
      j += a[0].length;
      if (bare[j] !== '=') continue;
      j += 1;
      let expr = '';
      if (bare[j] === '"' || bare[j] === "'") {
        // a string attribute and its `| "b"` alternatives
        const s = /^(?:(?:"[^"]*"|'[^']*')\s*\|\s*)*(?:"[^"]*"|'[^']*')/.exec(bare.slice(j))!;
        expr = s[0]; j += s[0].length;
      } else if (bare[j] === '{') {
        let depth = 0; let q = '';
        const start = j;
        for (; j < bare.length; j += 1) {
          const c = bare[j]!;
          if (q) { if (c === q) q = ''; continue; }
          if (c === '"' || c === "'") { q = c; continue; }
          if (c === '{') depth += 1;
          if (c === '}') { depth -= 1; if (depth === 0) { j += 1; break; } }
        }
        expr = bare.slice(start + 1, j - 1);
      }
      for (const l of exprLiterals(expr)) lits.push({ path: [a[1]!, ...l.path], value: l.value });
    }
    out.push({ name: m[1]!, lits });
  }
  return out;
}
/** Whether the budget key `rows[].title` / `facts[][0]` / `results[0].domain` names the literal at `path`. */
const keyNames = (key: string, path: (string | number)[]): boolean => {
  const segs = [...key.matchAll(/([A-Za-z_]\w*)|\[(\d*)\]/g)].map((m) => (m[1] !== undefined ? m[1] : m[2] === '' ? '[]' : Number(m[2])));
  return segs.length === path.length && segs.every((s, k) => (s === '[]' ? typeof path[k] === 'number' : s === path[k]));
};
/** Every literal of a budgeted tag in `code` that is longer than a budget naming it. */
function overBudget(label: string, code: string): string[] {
  const out: string[] = [];
  for (const t of tagLiterals(code)) {
    for (const l of t.lits) {
      for (const [id, n] of Object.entries(BUDGETS)) {
        const [comp, ...rest] = id.split('.');
        if (comp !== t.name || !keyNames(rest.join('.'), l.path)) continue;
        if ([...l.value].length > n) out.push(`${label}: <${t.name}> ${rest.join('.')} "${l.value}" is ${[...l.value].length} characters, over its budget ${n}`);
      }
    }
  }
  return out;
}

describe('every contract example\'s words fit their own budgets (Task 7, carried from the 6l review)', () => {
  it('the parser reads a contract\'s literals with their paths', () => {
    const tags = tagLiterals(`<MasterDetail product width height selected?={0}
      rows={[{ title: 'Hannah', line?: 'Angebot', meta?: 'Di.', glyph? }]}  // 3–6: it's a comment
      facts?={[['Wert', '4.800 €'], ['Kontakt', '9. Dez.']]} frame?="app" | "shell" />`);
    expect(tags).toEqual([{ name: 'MasterDetail', lits: [
      { path: ['rows', 0, 'title'], value: 'Hannah' }, { path: ['rows', 0, 'line'], value: 'Angebot' }, { path: ['rows', 0, 'meta'], value: 'Di.' },
      { path: ['facts', 0, 0], value: 'Wert' }, { path: ['facts', 0, 1], value: '4.800 €' }, { path: ['facts', 1, 0], value: 'Kontakt' }, { path: ['facts', 1, 1], value: '9. Dez.' },
      { path: ['frame'], value: 'app' }, { path: ['frame'], value: 'shell' },
    ] }]);
    expect(keyNames('facts[][1]', ['facts', 1, 1])).toBe(true);
    expect(keyNames('results[0].note', ['results', 1, 'note'])).toBe(false);
    expect(keyNames('results[0].note', ['results', 0, 'note'])).toBe(true);
  });

  it('the check can fail: the 6l example is over its budgets', () => {
    expect(overBudget('fixture', "<MasterDetail facts?={[['Angebotswert', '4.800 €'], ['Letzter Kontakt', 'vor 9 Tagen']]} />")).toEqual([
      'fixture: <MasterDetail> facts[][0] "Letzter Kontakt" is 15 characters, over its budget 12',
      'fixture: <MasterDetail> facts[][1] "vor 9 Tagen" is 11 characters, over its budget 9',
    ]);
  });

  it('the README\'s contracts block and the rules that quote it: no example word over its budget', () => {
    const blocks = (text: string) => [...text.matchAll(/```tsx\n([\s\S]*?)```/g)].map((m) => m[1]!).join('\n');
    const found = [
      ...overBudget('README', BLOCK),
      ...overBudget('layouts.md', blocks(readFileSync(LAYOUTS, 'utf8'))),
      ...overBudget('frame-choice.md', blocks(readFileSync(FRAME_CHOICE, 'utf8'))),
      ...overBudget('large-hybrid.md', blocks(readFileSync(HYBRID, 'utf8'))),
    ];
    // anti-vacuity: the block's examples are read (every layout and card states some literal)
    expect(tagLiterals(BLOCK).filter((t) => t.lits.length).length).toBeGreaterThanOrEqual(15);
    expect(found).toEqual([]);
  });
});
