import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SPECS, contractTags } from './appFrameSpecs';

const README = readFileSync(new URL('../../ionos/README.md', import.meta.url), 'utf8');

describe('the README states each app-frame component\'s props contract exactly (Task 6c)', () => {
  const start = README.indexOf('<!-- app-frame contracts -->');
  const block = start < 0 ? '' : README.slice(start, README.indexOf('```\n', README.indexOf('```tsx', start) + 6));
  const tags = contractTags(block);

  it('has the contracts block', () => {
    expect(start).toBeGreaterThan(0);
    expect(tags.length).toBeGreaterThanOrEqual(Object.keys(SPECS).length);
  });

  for (const [name, s] of Object.entries(SPECS)) {
    it(`${name}: the README names every prop, marks the optional ones with ?, and names nothing else`, () => {
      const defs = tags.filter((t) => t.name === name);
      expect(defs, `${name} is defined once`).toHaveLength(1);
      const want = Object.entries(s).map(([k, v]) => (k === 'children' ? k : v === 'optional' ? `${k}?` : k)).sort();
      expect([...defs[0]!.props].sort()).toEqual(want);
    });
  }

  it('the parser reads a gallery contract the way it is written', () => {
    expect(contractTags(`<Dashboard product width height frame?="app" | "shell" title="Übersicht"
      kpis={[{ label: 'Neue Anfragen', value: '128', delta?: '+12 %' }]}   // 2–4 tiles
    />`)).toEqual([{ name: 'Dashboard', props: ['product', 'width', 'height', 'frame?', 'title', 'kpis'] }]);
    expect(contractTags('<MobilePage width={200} pill?="x">\n  <MobileSite name cta />\n</MobilePage>')).toEqual([
      { name: 'MobilePage', props: ['width', 'pill?', 'children'] }, { name: 'MobileSite', props: ['name', 'cta'] }]);
  });
});
