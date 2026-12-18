import { describe, it, expect } from 'vitest';
import { compactFrame, COMPACT_CORNERS, type Corner } from '../../ionos/compactFrame';

// Task 6c (2026-12-18, user: "reduce the app window size in large format, for more compacter and details"): the compact
// window as approved in the template gallery: M about 47 % of the canvas width with the whole window visible (440 px high
// on 1280×720, 380 on 1280×549), S about 38 % (380 / 340). The highlight straddles one of the window's corners: 62 % (M)
// / 55 % (S) of its width outside, half (M) / 38 % (S) of its height inside; the window and the card are centred on the
// canvas as one group, 6 % of the height kept clear.

const SHAPES = [[1280, 720], [1280, 549], [1080, 1080], [1280, 960], [1600, 600], [720, 1280]] as const;
const CARD = { width: 330, height: 200 };
const inside = (W: number, H: number, r: { x: number; y: number; w: number; h: number }) => {
  expect(r.x).toBeGreaterThanOrEqual(0);
  expect(r.y).toBeGreaterThanOrEqual(0);
  expect(r.x + r.w).toBeLessThanOrEqual(W);
  expect(r.y + r.h).toBeLessThanOrEqual(H);
};
const overlap = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

describe('compactFrame: the approved values', () => {
  it('1280×720 and 1280×549 give the gallery\'s windows exactly', () => {
    expect(compactFrame(1280, 720, 'M').frame).toMatchObject({ w: 602, h: 440 });
    expect(compactFrame(1280, 549, 'M').frame).toMatchObject({ w: 602, h: 380 });
    expect(compactFrame(1280, 720, 'S').frame).toMatchObject({ w: 486, h: 380 });
    expect(compactFrame(1280, 549, 'S').frame).toMatchObject({ w: 486, h: 340 });
  });

  it('with the highlight it reproduces the gallery\'s placement (conversation 1280×720: window 445,88; card 234,424)', () => {
    const g = compactFrame(1280, 720, 'M', { width: 340, height: 208, corner: 'bottom-left' });
    expect(g.frame).toEqual({ x: 445, y: 88, w: 602, h: 440 });
    expect(g.highlight).toEqual({ x: 234, y: 424 });
    // console 1280×549, S, bottom-right (ScaleCard 310×169)
    const c = compactFrame(1280, 549, 'S', { width: 310, height: 169, corner: 'bottom-right' });
    expect(c.frame.w).toBe(486);
    expect(c.highlight!.x).toBe(c.frame.x + c.frame.w - (310 - Math.round(0.55 * 310)));
  });

  it('defaults to M and to the window alone, centred', () => {
    const g = compactFrame(1280, 720);
    expect(g.frame).toEqual({ x: 339, y: 140, w: 602, h: 440 });
    expect(g.highlight).toBeUndefined();
  });
});

describe('compactFrame on every board shape', () => {
  for (const [W, H] of SHAPES) {
    for (const size of ['M', 'S'] as const) {
      it(`${W}×${H} ${size}: a whole window inside the canvas, a sane size, a corner anchor for each corner`, () => {
        const g = compactFrame(W, H, size);
        inside(W, H, g.frame);
        // never a sliver, never the whole board
        expect(g.frame.w).toBeGreaterThanOrEqual(size === 'M' ? 520 : 440);
        expect(g.frame.w).toBeLessThanOrEqual(0.9 * W);
        expect(g.frame.h).toBeGreaterThanOrEqual(size === 'M' ? 360 : 320);
        expect(g.frame.h).toBeLessThanOrEqual(H - 2 * Math.round(0.06 * H));
        // landscape-ish window: never much taller than it is wide
        expect(g.frame.h).toBeLessThanOrEqual(Math.round(1.1 * g.frame.w));
        // on a landscape board the approved share of the width
        if (W / H >= 1.25) expect(g.frame.w).toBe(Math.round((size === 'M' ? 0.47 : 0.38) * W));
        // M is the bigger window
        if (size === 'S') expect(g.frame.w).toBeLessThan(compactFrame(W, H, 'M').frame.w);
        const { x, y, w, h } = g.frame;
        expect(g.anchors).toEqual({
          'top-left': { x, y }, 'top-right': { x: x + w, y }, 'bottom-left': { x, y: y + h }, 'bottom-right': { x: x + w, y: y + h },
        });
      });

      for (const corner of COMPACT_CORNERS) {
        it(`${W}×${H} ${size}, highlight at ${corner}: window and card inside the canvas, the card on the window's corner`, () => {
          const g = compactFrame(W, H, size, { ...CARD, corner });
          const card = { ...g.highlight!, w: CARD.width, h: CARD.height };
          inside(W, H, g.frame);
          inside(W, H, card);
          // the card overlaps the window (it straddles its corner) but never hides most of it
          const o = overlap(card, g.frame);
          expect(o).toBeGreaterThan(0);
          expect(o).toBeLessThan(0.5 * g.frame.w * g.frame.h);
          // it is at the named corner: its centre is on that side of the window's centre, both ways
          const cx = card.x + card.w / 2;
          const cy = card.y + card.h / 2;
          const [v, hz] = corner.split('-') as ['top' | 'bottom', 'left' | 'right'];
          if (hz === 'left') expect(cx).toBeLessThan(g.frame.x + g.frame.w / 2);
          else expect(cx).toBeGreaterThan(g.frame.x + g.frame.w / 2);
          if (v === 'top') expect(cy).toBeLessThan(g.frame.y + g.frame.h / 2);
          else expect(cy).toBeGreaterThan(g.frame.y + g.frame.h / 2);
          // on a landscape board it sticks out past the window's side, as approved
          if (W / H >= 1.25) {
            if (hz === 'left') expect(card.x).toBeLessThan(g.frame.x);
            else expect(card.x + card.w).toBeGreaterThan(g.frame.x + g.frame.w);
          }
        });
      }
    }
  }

  it('the group is centred: the space left of the group equals the space right of it on a landscape board', () => {
    for (const [W, H] of SHAPES.filter(([w, h]) => w / h >= 1.25)) {
      for (const corner of ['bottom-left', 'bottom-right'] as Corner[]) {
        const g = compactFrame(W, H, 'M', { ...CARD, corner });
        const left = Math.min(g.frame.x, g.highlight!.x);
        const right = Math.max(g.frame.x + g.frame.w, g.highlight!.x + CARD.width);
        expect(Math.abs(left - (W - right))).toBeLessThanOrEqual(1);
      }
    }
  });

  it('`inside` sets the share of the card\'s height inside the window (a tall mobile page)', () => {
    const g = compactFrame(1280, 720, 'M', { width: 200, height: 433, corner: 'bottom-right', inside: 0.62 });
    expect(g.frame.y + g.frame.h - g.highlight!.y).toBe(Math.round(0.62 * 433));
  });
});
