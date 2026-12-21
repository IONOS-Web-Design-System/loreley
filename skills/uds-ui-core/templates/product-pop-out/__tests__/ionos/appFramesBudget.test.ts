import { describe, it, expect, vi } from 'vitest';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';

// Task 6g (6e: 12 of 28 renders cut a word with "…": MasterDetail rows, Console titles, DomainSearch price notes, Editor
// code lines): every text slot shows a contract-legal text whole. Each slot's budget (`BUDGETS`, measured) is the length
// at which German texts fit whole in the layout's S window on 1280×549 (the tightest) and its M window on 1280×720,
// shrunk to no less than 85 % and wrapped where the slot has room, never cut. The README's contracts block states every
// budget. Long compounds ("Rechenzentrumsstandort", "Datenschutzgrundverordnung") are samples wherever the budget holds
// them.
const clock = vi.hoisted(() => ({ frame: 119, durationInFrames: 120 }));
vi.mock('remotion', async (importOriginal) => {
  const { createElement } = await import('react');
  return {
    ...(await importOriginal<typeof import('remotion')>()),
    Img: (p: Record<string, unknown>) => createElement('img', p),
    useCurrentFrame: () => clock.frame,
    useVideoConfig: () => ({
      width: 1280, height: 720, fps: 30, durationInFrames: clock.durationInFrames, id: 'test',
      defaultProps: {}, props: {}, defaultCodec: null, defaultOutName: null, defaultVideoImageFormat: null,
      defaultPixelFormat: null, defaultProResProfile: null,
    }),
  };
});

import { BUDGETS, SLOTS, samples } from './appFrameSlots';
import { compactFrame } from '../../ionos/compactFrame';
import { chromiumAvailable, layoutInChromium } from './chromium';
import { WHOLE } from './appFrameMeasure';

const COMPOUNDS = ['Rechenzentrumsstandort', 'Datenschutzgrundverordnung'];
const README = readFileSync(new URL('../../ionos/README.md', import.meta.url), 'utf8');

describe('every text slot has a budget, and the README states it (Task 6g)', () => {
  it('each slot has a measured budget; a name\'s is at least 12', () => {
    for (const s of SLOTS) expect(BUDGETS[s.id], s.id).toBeGreaterThanOrEqual(s.pool === 'name' ? 12 : 4);
    expect(Object.keys(BUDGETS).sort()).toEqual(SLOTS.map((s) => s.id).sort());
  });

  it('the README\'s contracts block states each budget exactly', () => {
    const start = README.indexOf('<!-- app-frame contracts -->');
    const block = README.slice(start, README.indexOf('```\n', README.indexOf('```tsx', start) + 6));
    const stated = Object.fromEntries([...block.matchAll(/\/\/ budgets ([A-Za-z]+): ([^\n]+)/g)].flatMap(([, comp, list]) =>
      list!.split(', ').map((x) => { const [prop, n] = x.split(' ≤ '); return [`${comp}.${prop}`, Number(n)]; })));
    expect(stated).toEqual(BUDGETS);
  });
});

describe.skipIf(!chromiumAvailable())('a text at its slot\'s budget shows whole (Task 6g)', () => {
  const sizes = [['S 1280×549', compactFrame(1280, 549, 'S').frame], ['M 1280×720', compactFrame(1280, 720, 'M').frame]] as const;
  for (const [label, f] of sizes) {
    it(`${label}: every slot, three German samples at its budget and the long compounds it holds`, () => {
      clock.frame = 119;
      const texts: Record<string, string> = {};
      const scenes: string[] = [];
      for (const sl of SLOTS) {
        const n = BUDGETS[sl.id]!;
        const list = [...samples(sl.pool, n), ...(sl.pool === 'phrase' || sl.pool === 'word' ? COMPOUNDS.filter((c) => c.length <= n) : [])];
        list.forEach((t, i) => {
          const id = `${sl.id}|${i}`;
          texts[id] = t;
          scenes.push(renderToStaticMarkup(h('div', { 'data-scene': id, style: { position: 'relative', margin: 20, width: 'fit-content' } }, sl.scene(t, f.w, f.h))));
        });
      }
      const got = layoutInChromium<{ problems: { scene: string; text: string; why: string }[]; checked: number }>(scenes.join(''), WHOLE);
      expect(got.checked).toBeGreaterThan(scenes.length * 5);
      // the slot's own text (a step keeps its number, an AI query its quotes)
      const mine = got.problems.filter((p) => {
        const t = texts[p.scene]!;
        const bare = p.text.replace(/\s+/g, ' ').replace(/^\d+\s+/, '').replace(/^„/, '').replace(/“$/, '');
        return bare === t || (p.text.length >= 58 && t.startsWith(bare.slice(0, 50)));
      }).map((p) => `${p.scene}: "${p.text}" ${p.why}`);
      expect(mine).toEqual([]);
    }, 180_000);
  }

  it('the check can fail: a slot\'s text twice its budget is cut', () => {
    const sl = SLOTS.find((s) => s.id === 'MasterDetail.rows[].title')!;
    const f = compactFrame(1280, 549, 'S').frame;
    const t = samples('name', 2 * BUDGETS[sl.id]!)[0]!;
    const got = layoutInChromium<{ problems: { text: string }[] }>(renderToStaticMarkup(h('div', { 'data-scene': 'x' }, sl.scene(t, f.w, f.h))), WHOLE);
    expect(got.problems.map((p) => p.text)).toContain(t);
  }, 60_000);
});
