import { describe, it, expect } from 'vitest';

// Task 12 fix round 1 (F2, e2e mv-p14b-ionos-b0eb13e3 and mv-p14-ionos-b0eb13e3: movement `write`, 1280×549, AI): the
// focused card's ai-badge and its AI glow sat over the context card's left edge, the cue ring partly under the badge and
// the card tinted purple. Every movement preset keeps the context card clear of the badge and its cue clear of the glow,
// on every canvas shape the presets cover. Board px throughout; the margin is MOMENT_GLOW_MARGIN.
import {
  MOMENT_GLOW_MARGIN, MOMENT_MOVEMENTS, MOMENT_MOVEMENT_PLACE, momentPlacement, type MomentMovement, type Rect,
} from '../../ionos/momentGeometry';
import { CONTEXT_CUE_BOX, CONTEXT_TWO_LINE_HEIGHT } from '../../ionos/SubContentCard';

const SHAPES = [[1280, 549], [1280, 720], [1024, 768], [1080, 1080], [720, 1280]] as const;
const PRESETS = MOMENT_MOVEMENTS.filter((m) => MOMENT_MOVEMENT_PLACE[m] !== null);
const M = MOMENT_GLOW_MARGIN;
const BADGE = 40; // the badge box (momentGeometry's badgeOf): 40 × 40, centred on the card's top-right corner
const hits = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const grown = (r: Rect, by: number): Rect => ({ x: r.x - by, y: r.y - by, w: r.w + 2 * by, h: r.h + 2 * by });
/** Where the badge can be, grown by the margin: on the card's top-right corner, for any card that fits its slot — the card
 *  hugs its content centred on the slot, so its top lies from the slot's top (a card the slot's height) down to the slot's
 *  middle (an empty card). */
const badgeSweep = (f: Rect): Rect => grown({ x: f.x + f.w - BADGE / 2, y: f.y - BADGE / 2, w: BADGE, h: f.h / 2 + BADGE }, M);
/** The context row's cue (its disc and the ring's full spread), at the card's top-left inside its padding. */
const cueOf = (c: Rect): Rect => ({ x: c.x + CONTEXT_CUE_BOX.x, y: c.y + CONTEXT_CUE_BOX.y, w: CONTEXT_CUE_BOX.w, h: CONTEXT_CUE_BOX.h });
const placed = (mv: MomentMovement, w: number, h: number) => {
  const p = momentPlacement('floating', w, h, undefined, mv);
  return { f: p.arrangement.focus!, c: p.context };
};

describe('the clearance helpers are not vacuous', () => {
  it('the margin is the glow\'s strong part (16 px blur + 8 px spread); the cue box is the disc and its ring', () => {
    expect(M).toBe(24);
    expect(CONTEXT_CUE_BOX).toEqual({ x: 10, y: 10, w: 56, h: 56 });
  });
  it('the e2e write arrangement (the pre-fix preset, 1280×549) fails both checks', () => {
    // the pre-fix write preset's board rects at 1280×549 (momentPlacement on skills 7e2eb50)
    const f = { x: 5.33, y: 26.14, w: 366.92, h: 232.73 };
    const c = { x: 372.24, y: 26.14, w: 240.38, h: 126.49 };
    expect(hits(c, badgeSweep(f))).toBe(true);
    expect(hits(cueOf(c), grown(f, M))).toBe(true);
  });
});

describe.each(SHAPES)('every movement preset on %ix%i', (w, h) => {
  it.each(PRESETS)('%s: the context card clears the badge, its cue clears the focused card\'s glow', (mv) => {
    const { f, c } = placed(mv, w, h);
    if (!c) return; // no context card (find, set-up, gather, grow)
    expect(hits(c, badgeSweep(f)), 'the context card under the badge or its glow').toBe(false);
    expect(hits(cueOf(c), grown(f, M)), 'the cue under the focused card\'s glow').toBe(false);
  });
  it('act (the board\'s own arrangement): the context card clears the badge', () => {
    const { f, c } = placed('act', w, h);
    expect(hits(c!, badgeSweep(f))).toBe(false);
  });
  // Task 14: a context title too long for its column takes two lines and the card grows down from its slot's top, up
  // to CONTEXT_TWO_LINE_HEIGHT; it still clears the badge
  it.each([...PRESETS, 'act' as const])('%s: a two-line context title keeps the card clear of the badge', (mv) => {
    const { f, c } = placed(mv, w, h);
    if (!c) return;
    expect(hits({ ...c, h: Math.max(c.h, CONTEXT_TWO_LINE_HEIGHT) }, badgeSweep(f))).toBe(false);
  });
});
