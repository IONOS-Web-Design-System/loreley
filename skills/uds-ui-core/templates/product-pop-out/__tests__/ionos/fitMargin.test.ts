import { describe, it, expect } from 'vitest';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Fit, FitLine, FIT_FLOOR, T, faceOf, fitText } from '../../ionos/layoutKit';
import { FIT_PAD, FIT_SLACK, textWidth } from '../../ionos/textFit';
import { samples, type Pool } from './appFrameSlots';
import { appFrameFontsAvailable, layoutInChromium } from './chromium';
import { WHOLE } from './appFrameMeasure';

// Task 6l (R50): the 6g fit primitives decide with a margin. `fits` takes a text as fitting only when its estimate × 1.04
// + 2 px is within the room; FitLine sizes its words by the same width. So a text the fit says fits never draws "…": it
// shrinks or wraps first, and only a text the fit cuts (beyond its floor, beyond the slot's budget) may meet the
// ellipsis. This holds the primitives to that with WHOLE's exact ellipsis test, at rooms placed right at their decision
// edges (where the fit flips from the size to a shrink, and from the floor to the cut), ± a few tenths of a pixel.
const STYLES: (keyof typeof T)[] = ['strong', 'body', 'meta', 'label', 'title', 'headline'];
const POOLS: Pool[] = ['phrase', 'name', 'word', 'domain'];

type Case = { id: string; says: 'fits' | 'cut'; el: ReactElement };

function cases(): Case[] {
  const out: Case[] = [];
  let n = 0;
  for (const t of STYLES) {
    const { fontSize: size, fontWeight: weight, fontFamily } = T[t];
    const face = faceOf(fontFamily);
    for (const pool of POOLS) {
      for (const len of [9, 14, 21, 30]) {
        for (const text of samples(pool, len, 2)) {
          const w = textWidth(text, size, weight, face) * FIT_SLACK + FIT_PAD;
          const lo = Math.ceil(size * FIT_FLOOR * 10 - 1e-6) / 10;
          // the edges: the full size's room, and the floor's room (the estimate scales with the size); and a room a tenth
          // under the floor's, where the cut text really overflows (the anti-vacuity below)
          const floorEdge = (w - FIT_PAD) * (lo / size) + FIT_PAD;
          const rooms = [w, floorEdge].flatMap((edge) => [-1.5, -0.6, -0.2, 0, 0.2, 0.6, 1.5].map((d) => edge + d)).concat(floorEdge * 0.9);
          {
            for (const r of rooms) {
              const room = Math.round(r * 10) / 10;
              if (room < 20) continue;
              const fit = fitText(text, { size, weight, face, room });
              out.push({ id: `fit ${n++}`, says: fit.cut ? 'cut' : 'fits', el: h('div', { style: { width: room } }, h(Fit, { t, room, children: text })) });
              const two = fitText(text, { size, weight, face, room, lines: 2 });
              out.push({ id: `fit2 ${n++}`, says: two.cut ? 'cut' : 'fits', el: h('div', { style: { width: room } }, h(Fit, { t, room, lines: 2, children: text })) });
              // FitLine: its words take size × room / w, clamped between the floor and the size (k in thousandths, down)
              const k = Math.floor((100 * size * 1000) / w) / 1000;
              out.push({ id: `line ${n++}`, says: (k * room) / 100 >= lo ? 'fits' : 'cut', el: h('div', { style: { width: room } }, h(FitLine, { t, children: text })) });
            }
          }
        }
      }
    }
  }
  return out;
}

describe.skipIf(!appFrameFontsAvailable())('the fit primitives\' margin: a text the fit says fits never draws "…" (Task 6l, R50)', () => {
  it('Fit (one and two lines) and FitLine at their decision edges: no ellipsis, clamp or slice where the fit says the words fit', () => {
    const all = cases();
    const markup = all.map((c) => renderToStaticMarkup(h('div', { 'data-scene': c.id, style: { margin: 8 } }, c.el))).join('');
    const got = layoutInChromium<{ problems: { scene: string; text: string; why: string }[]; checked: number }>(markup, WHOLE);
    expect(got.checked).toBeGreaterThanOrEqual(all.length);
    const says = new Map(all.map((c) => [c.id, c.says]));
    // (a word with no hyphenation point that is wider than a two-line slot's line breaks anywhere by design, `lineCount`;
    // that is not a cut, so this test reads the cuts only: the ellipsis, the clamp, the slice)
    const wrong = got.problems.filter((p) => says.get(p.scene) === 'fits' && !p.why.startsWith('word broken'))
      .map((p) => `${p.scene}: "${p.text}" ${p.why}`);
    expect(wrong).toEqual([]);
    // anti-vacuity: the cases straddle the edges (both verdicts, many of each), and the check sees the ellipses the cut
    // ones draw
    const fitsCount = all.filter((c) => c.says === 'fits').length;
    expect(fitsCount).toBeGreaterThan(1000);
    expect(all.length - fitsCount).toBeGreaterThan(500);
    expect(got.problems.filter((p) => says.get(p.scene) === 'cut' && p.why.startsWith('ellipsis')).length).toBeGreaterThan(50);
  }, 120_000);
});
