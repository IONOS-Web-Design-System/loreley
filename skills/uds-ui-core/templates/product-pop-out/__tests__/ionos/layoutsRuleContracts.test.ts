import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SPECS, contractTags } from './appFrameSpecs';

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

const want = (name: string) =>
  Object.entries(SPECS[name]!).map(([k, v]) => (k === 'children' ? k : v === 'optional' ? `${k}?` : k)).sort();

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
    expect(sectionBlock(readFileSync(LAYOUTS, 'utf8'), `### \`${n}\``)).toBe(readmeContract(n));
  });

  it.each(CARD_SECTIONS)('layouts.md `%s` (highlight): the README\'s contract and budgets line', (n) => {
    expect(sectionBlock(readFileSync(LAYOUTS, 'utf8'), `### \`${n}\` (highlight)`)).toBe(readmeContract(n));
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
    for (const n of ['AiSuggestion', 'StatusCard']) expect(text).toContain(readmeContract(n));
  });
});
