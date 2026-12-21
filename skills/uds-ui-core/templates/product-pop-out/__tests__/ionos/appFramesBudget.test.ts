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
const clock = vi.hoisted(() => ({ frame: 119, durationInFrames: 120, width: 1280, height: 720 }));
vi.mock('remotion', async (importOriginal) => {
  const { createElement } = await import('react');
  return {
    ...(await importOriginal<typeof import('remotion')>()),
    Img: (p: Record<string, unknown>) => createElement('img', p),
    useCurrentFrame: () => clock.frame,
    useVideoConfig: () => ({
      width: clock.width, height: clock.height, fps: 30, durationInFrames: clock.durationInFrames, id: 'test',
      defaultProps: {}, props: {}, defaultCodec: null, defaultOutName: null, defaultVideoImageFormat: null,
      defaultPixelFormat: null, defaultProResProfile: null,
    }),
  };
});

import { BUDGETS, SLOTS, samples } from './appFrameSlots';
import { compactFrame } from '../../ionos/compactFrame';
import { appFrameFontsAvailable, layoutInChromium } from './chromium';
import { WHOLE } from './appFrameMeasure';

const COMPOUNDS = ['Rechenzentrumsstandort', 'Datenschutzgrundverordnung'];
/** The parts the S window (486 px) leaves out by design, for the scenes' content: Setup's line and its tiles' second
 *  lines (dropped when the step is taller than the body), the Editor's line and service row (likewise), the Console's
 *  instances (none fits under the chart's least height) and the Dashboard's list (wide bodies only). Their budgets are
 *  the M window's. */
const NOT_AT_S_SLOTS: string[] = ['Setup.text', 'Setup.options[].meta', 'Editor.site.text', 'Editor.services[].label',
  'Console.nodes[].name', 'Console.nodes[].meta', 'Console.nodes[].status', 'Dashboard.list.rows[][0]', 'Dashboard.list.rows[][1]'];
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

describe.skipIf(!appFrameFontsAvailable())('a text at its slot\'s budget shows whole (Task 6g)', () => {
  const sizes = [['S 1280×549', compactFrame(1280, 549, 'S').frame], ['M 1280×720', compactFrame(1280, 720, 'M').frame]] as const;
  for (const [label, f] of sizes) {
    it(`${label}: every slot, three German samples at its budget and the long compounds it holds`, () => {
      clock.frame = 119;
      clock.height = f.h < 360 ? 549 : 720;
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

  // anti-vacuity: a slot whose text is not drawn at a size proves nothing there. Each slot's text is drawn at both sizes,
  // but for the parts a window leaves out by design (listed: the S window has no room for them)
  const NOT_AT_S = new Set(NOT_AT_S_SLOTS);
  it('every slot\'s text is drawn at both sizes (but the parts the S window leaves out, listed)', () => {
    const drawn = (f: { w: number; h: number }) => {
      clock.height = f.h < 360 ? 549 : 720;
      const scenes = SLOTS.map((sl) => renderToStaticMarkup(h('div', { 'data-scene': sl.id }, sl.scene(samples(sl.pool, Math.min(12, BUDGETS[sl.id]!))[0]!, f.w, f.h))));
      return layoutInChromium<Record<string, string>>(scenes.join(''), `const o = {}; for (const sc of document.querySelectorAll('[data-scene]')) o[sc.getAttribute('data-scene')] = sc.textContent.replaceAll('\\u00AD', ''); return o;`);
    };
    const [s, m] = [drawn(sizes[0][1]), drawn(sizes[1][1])];
    const missing: string[] = [];
    for (const sl of SLOTS) {
      const t = samples(sl.pool, Math.min(12, BUDGETS[sl.id]!))[0]!;
      if (!m[sl.id]!.includes(t)) missing.push(`${sl.id} at M`);
      if (!s[sl.id]!.includes(t) && !NOT_AT_S.has(sl.id)) missing.push(`${sl.id} at S`);
      if (s[sl.id]!.includes(t) && NOT_AT_S.has(sl.id)) missing.push(`${sl.id} is drawn at S: take it off the list`);
    }
    expect(missing).toEqual([]);
  }, 60_000);

  it('the check can fail: a slot\'s text twice its budget is cut', () => {
    const sl = SLOTS.find((s) => s.id === 'MasterDetail.rows[].title')!;
    const f = compactFrame(1280, 549, 'S').frame;
    const t = samples('name', 2 * BUDGETS[sl.id]!)[0]!;
    clock.height = 549;
    const got = layoutInChromium<{ problems: { text: string }[] }>(renderToStaticMarkup(h('div', { 'data-scene': 'x' }, sl.scene(t, f.w, f.h))), WHOLE);
    expect(got.problems.map((p) => p.text)).toContain(t);
  }, 60_000);
});
