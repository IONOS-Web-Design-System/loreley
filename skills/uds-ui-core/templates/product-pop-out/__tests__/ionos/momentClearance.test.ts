import { describe, it, expect } from 'vitest';

// Task 12 fix round 1 (F2, e2e mv-p14b-ionos-b0eb13e3 and mv-p14-ionos-b0eb13e3: movement `write`, 1280×549, AI): the
// focused card's ai-badge and its AI glow sat over the context card's left edge, the cue ring partly under the badge and
// the card tinted purple. Every movement preset keeps the context card clear of the badge and its cue clear of the glow,
// on every canvas shape the presets cover. Board px throughout; the margin is MOMENT_GLOW_MARGIN.
import {
  MOMENT_GLOW_MARGIN, MOMENT_MOVEMENTS, MOMENT_MOVEMENT_PLACE, momentPlacement, type MomentMovement, type Rect,
} from '../../ionos/momentGeometry';
import { CONTEXT_CUE_BOX, CONTEXT_MAX_ROW_HEIGHT } from '../../ionos/SubContentCard';
import { HEAD_PILL_LINE } from '../../ionos/HeadRow';
import { resultCardHeight } from '../../ionos/ResultCard';
import { momentFocusBand } from '../../ionos/MomentLayout';

// Task 17 (spec Addendum C): plus the second wide and slim canvases the centred stack is placed on
const SHAPES = [[1280, 549], [1600, 640], [1280, 720], [1024, 768], [1080, 1080], [720, 1280], [600, 1200]] as const;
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
  // Task 14: a context title too long for its column wraps and the card grows down from its slot's top, up to
  // CONTEXT_MAX_ROW_HEIGHT (three title lines: fix round 1, controller ruling on I3); it still clears the badge
  it.each([...PRESETS, 'act' as const])('%s: a three-line context title keeps the card clear of the badge', (mv) => {
    const { f, c } = placed(mv, w, h);
    if (!c) return;
    expect(hits({ ...c, h: Math.max(c.h, CONTEXT_MAX_ROW_HEIGHT) }, badgeSweep(f))).toBe(false);
  });
  // Task 14 fix round 1 (F5): a head row whose pill takes its own line makes the focused card HEAD_PILL_LINE taller; the
  // card grows evenly about its slot's centre, so its top (and badge) can sit half of that higher, and its glow reaches
  // that much further. The context card (one row: at most CONTEXT_MAX_ROW_HEIGHT, at its slot's top) clears both.
  // (act's board: the badge only, as above — its tall board's cue sits 14 px from the card by design, Task 12)
  it.each([...PRESETS, 'act' as const])('%s: a focused card taller by a wrapped pill keeps the badge and its glow off the (three-line) context card', (mv) => {
    const { f, c } = placed(mv, w, h);
    if (!c) return;
    const ctx = { ...c, h: CONTEXT_MAX_ROW_HEIGHT };
    const up = HEAD_PILL_LINE / 2;
    const sweep = grown({ x: f.x + f.w - BADGE / 2, y: f.y - up - BADGE / 2, w: BADGE, h: f.h / 2 + up + BADGE }, M);
    expect(hits(ctx, sweep), 'the context card under the raised badge').toBe(false);
    if (mv === 'act') return;
    expect(hits(cueOf(c), grown({ ...f, y: f.y - up, h: f.h + HEAD_PILL_LINE }, M)), 'the cue under the taller card\'s glow').toBe(false);
  });
  // ... and a result card with a two-line title and subtitle (the tallest, resultCardHeight 96) hanging off the card's
  // real bottom — from the smallest card's (its padding, the head row, the gap and a 24 px block, centred on its slot) to
  // a card its slot's height plus the pill line's (centred: 16 px past the slot) — never reaches the context card (one
  // row, at its slot's top)
  it.each(PRESETS)('%s: the tallest result card never reaches the (three-line) context card', (mv) => {
    const p = momentPlacement('floating', w, h, undefined, mv);
    const a = p.arrangement; const f = a.focus!; const c = p.context; const r = a.result;
    if (!c || !r) return;
    const rh = resultCardHeight({ title: 'Routineaufkommen eigenständig', subtitle: 'Ihr Team konzentriert sich auf die Patientinnen und Patienten vor Ort', maxWidth: r.w });
    const band = momentFocusBand({ ...a, result: { ...r, h: rh } }, { badge: true, result: true });
    const overlap = Math.max(r.y - (f.y + f.h), -20);
    const SMALLEST = 2 * 20 + 36 + 12 + 24;
    const top = f.y + f.h / 2 + SMALLEST / 2 + overlap;
    const bottom = Math.min(band.bottom, f.y + f.h + HEAD_PILL_LINE / 2) + overlap + rh;
    const sweep = { x: r.x, y: top, w: r.w, h: bottom - top };
    expect(rh).toBe(96);
    expect(hits({ ...c, h: CONTEXT_MAX_ROW_HEIGHT }, sweep)).toBe(false);
  });
});
