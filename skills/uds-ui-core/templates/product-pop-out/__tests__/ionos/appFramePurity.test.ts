import { describe, it, expect } from 'vitest';
import { chromiumAvailable } from './chromium';
import { frameDoms } from './frameDom';

// Task 6g (6e: the SVG determinism warning on 11 of 15 ARM A animations): every app-frame layout and highlight card,
// placed by CompactFrame on 1280×720, renders frame N to the same DOM whether the page rendered it fresh, after frames
// 0..N−1 with the tree remounted on each frame (agent-svc's capture pass), or after them in one persistent tree.
// The cause found: Console's chart took its gradient id from `useId`, which React's client renderer draws from a page-wide
// counter, so each remount numbered it anew (reproduced with agent-svc's own svg-capture add-on: "AreaChart … svg: paint"
// differed on every probed frame of a Console, and of no other layout).
const ENTRY = `
import { createElement as h } from 'react';
import { appFrameScenes } from './appFrameCases';
import { CompactFrame } from '../../ionos/compactFrame';
const scenes = appFrameScenes('hero.jpg', 'badge.png').filter((s) => s.canvas[1] === 720).map((s) => [s.id, () =>
  h(CompactFrame, { size: s.size, corner: s.corner, ...(s.highlight ? { highlight: s.highlight } : {}), children: (w, hh) => s.frame(w, hh) })]);
export default scenes;
`;
const ENTRY_549 = ENTRY.replace('s.canvas[1] === 720', 's.canvas[1] === 549');

describe.skipIf(!chromiumAvailable())('frame purity: a frame is a function of its number and the props (Task 6g)', () => {
  for (const [label, entry, H] of [['1280×720', ENTRY, 720], ['1280×549', ENTRY_549, 549]] as const) {
    it(`${label}: every scene's frames 1, 37, 62, 99 are the same fresh, after a remounting history and in a persistent tree`, async () => {
      const doms = await frameDoms(entry, { probes: [1, 37, 62, 99], last: 119, width: 1280, height: H });
      const ids = Object.keys(doms);
      expect(ids.length).toBeGreaterThanOrEqual(8);
      for (const id of ids) {
        for (const f of [1, 37, 62, 99]) {
          const { history, persist, fresh } = doms[id]!;
          expect(fresh[f]!.length, `${id} f${f} rendered`).toBeGreaterThan(200);
          expect(history[f], `${id} frame ${f}: after a remounting history`).toBe(fresh[f]);
          expect(persist[f], `${id} frame ${f}: in a persistent tree`).toBe(fresh[f]);
        }
      }
    }, 120_000);
  }
});
