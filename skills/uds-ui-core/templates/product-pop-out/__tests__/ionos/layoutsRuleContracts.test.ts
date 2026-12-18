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
