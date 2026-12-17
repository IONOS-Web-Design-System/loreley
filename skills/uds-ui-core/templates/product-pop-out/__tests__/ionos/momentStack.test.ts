import { describe, it, expect, test, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Task 17 (spec Addendum C 2026-12-14): on a wide (`board`, ≥ 1.9 : 1) or slim (`tall`) canvas the floating elements are
// ONE centred group — the context card partly stacked behind the focused card, the sides empty (the user, on
// mv-p14c-ionos-3cfee1fe / b0eb13e3 at 1280×549: the movement presets pushed the two cards to opposite edges; prod's
// approved board keeps a centred partial stack). 16:9, 4:3 and square keep their arrangements; so do the approved boards
// (no movement, `act`) and the frame, phone and prompt layouts.
const clock = vi.hoisted(() => ({ frame: 149, durationInFrames: 150, fps: 30, width: 1280, height: 549 }));
vi.mock('remotion', async (importOriginal) => {
  const React = await import('react');
  return {
    ...(await importOriginal<typeof import('remotion')>()),
    // the real Img wraps a Sequence that reads the composition's config; Chromium only needs the <img> box
    Img: ({ src, style }: { src?: string; style?: Record<string, unknown> }) => React.createElement('img', { src, style }),
    useCurrentFrame: () => clock.frame,
    useVideoConfig: () => ({
      width: clock.width, height: clock.height, fps: clock.fps, durationInFrames: clock.durationInFrames, id: 'test',
      defaultProps: {}, props: {}, defaultCodec: null, defaultOutName: null, defaultVideoImageFormat: null,
      defaultPixelFormat: null, defaultProResProfile: null,
    }),
  };
});

import { svgData as phone } from '@ionos-web-design-system/icon/system/filled-phone';
import { MomentLayout, momentFocusBand } from '../../ionos/MomentLayout';
import {
  MOMENT_ARRANGEMENTS, MOMENT_FLOOR_HEIGHT, MOMENT_FLOOR_WIDTH, MOMENT_GLOW_MARGIN, MOMENT_MOVEMENTS, MOMENT_MOVEMENT_PLACE,
  MOMENT_PIECE_H, MOMENT_PIECE_MIN_W, MOMENT_SAFE_MARGIN, MOMENT_STACK_PEEK, MOMENT_STACK_UNDER, momentFamily, momentHeadLowest, momentPlacement,
  type MomentKind, type MomentMovement, type MomentPlace, type Rect,
} from '../../ionos/momentGeometry';
import { MOMENT_REST_FROM } from '../../ionos/MomentLayout';
import { CONTEXT_CUE_BOX, SubContentCard, contextNodeHeight } from '../../ionos/SubContentCard';
import { FOCUS_PADDING, FocusCard } from '../../ionos/FocusCard';
import { HEAD_PILL_LINE, HEAD_ROW_HEIGHT, HeadRow } from '../../ionos/HeadRow';
import { ResultCard, resultCardHeight } from '../../ionos/ResultCard';
import { ListRows } from '../../ionos/interactions';
import { walk, type StyledEl } from './helpers';
import { chromiumAvailable, layoutInChromium } from './chromium';

const WIDE = [[1280, 549], [1600, 640]] as const;
const SLIM = [[720, 1280], [600, 1200]] as const;
const STACKED = [...WIDE, ...SLIM] as const;
const PRESETS = MOMENT_MOVEMENTS.filter((m) => MOMENT_MOVEMENT_PLACE[m] !== null);
const WITH_CONTEXT = PRESETS.filter((m) => MOMENT_MOVEMENT_PLACE[m]!.context !== null);
const M = MOMENT_GLOW_MARGIN;
const E = 1e-6;

// gather as the IONOS large rule's example drew it: its items (`place.pieces`, which the group holds too) and its marker.
// 2026-12-17: the rule file (large-format.md) is removed; the stored example is kept here verbatim so the templates' geometry
// stays pinned for the stored runs that still use it.
const gatherExample = `### \`gather\`

A movement's arrangement (\`gather\`): \`movement\` puts the overview card right, no context card; two item cards converge into its rows.

\`\`\`tsx
// + ListRows: './uds/ionos/interactions'
const { durationInFrames: d } = useVideoConfig();
const t = interpolate(useCurrentFrame(), [0.3 * d, 0.55 * d], [0, 1],
  { easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
const items = [texts.itemA ?? '', texts.itemB ?? ''];
const item = (i: number) => (b: { w: number }) => (
  <div style={{ opacity: 1 - t, transform: \`translateX(\${(i ? 140 : 180) * t}px)\` }}>
    <SubContentCard tone="light" width={b.w}><div style={{ fontSize: 15, fontWeight: 600 }}>{items[i]}</div></SubContentCard>
  </div>);
<MomentLayout layout="floating" movement="gather" transparent={transparent} context={() => null}
  place={{ pieces: [{ rect: { x: 0.02, y: 0.12, w: 0.3 }, node: item(0) }, { rect: { x: 0.08, y: 0.58, w: 0.3 }, node: item(1) }] }}
  focus={(b) => (
    <FocusCard ai={false} width={b.w} height={b.h}>
      <HeadRow title={texts.overview ?? ''} line={texts.detail} />
      <ListRows rows={items.slice(0, Math.round(2 * t)).map((title) => ({ title, line: '' }))} />
    </FocusCard>
  )}
  marker="none" />
\`\`\``;
const GATHER: MomentPlace = {
  pieces: [...gatherExample.matchAll(/rect: \{ x: ([\d.]+), y: ([\d.]+), w: ([\d.]+) \}/g)]
    .map((m) => ({ rect: { x: Number(m[1]), y: Number(m[2]), w: Number(m[3]) }, node: () => null })),
};
const GATHER_BADGE = /marker="badge"/.test(gatherExample);
const placed = (mv: MomentMovement | undefined, w: number, h: number) => (mv === 'gather'
  ? momentPlacement('floating', w, h, GATHER, mv, { badge: GATHER_BADGE })
  : momentPlacement('floating', w, h, undefined, mv));

const hits = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const area = (a: Rect, b: Rect) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x))
  * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const grown = (r: Rect, by: number): Rect => ({ x: r.x - by, y: r.y - by, w: r.w + 2 * by, h: r.h + 2 * by });
const union = (rs: Rect[]): Rect => {
  const x = Math.min(...rs.map((r) => r.x)); const y = Math.min(...rs.map((r) => r.y));
  return { x, y, w: Math.max(...rs.map((r) => r.x + r.w)) - x, h: Math.max(...rs.map((r) => r.y + r.h)) - y };
};
type Placed = ReturnType<typeof momentPlacement>;
const onCanvas = (p: Placed, r: Rect): Rect => ({ x: p.offsetX + r.x * p.scale, y: p.offsetY + r.y * p.scale, w: r.w * p.scale, h: r.h * p.scale });
/** The group the brief centres: what rests — context ∪ focus ∪ result (the badge is not counted; fix round 1, controller
 *  ruling on I1: gather's items fade by the rest, so they are not in it). */
const groupOf = (p: Placed): Rect => union([p.arrangement.focus!, p.context, p.arrangement.result].filter((r): r is Rect => !!r));
const cueOf = (c: Rect): Rect => ({ x: c.x + CONTEXT_CUE_BOX.x, y: c.y + CONTEXT_CUE_BOX.y, w: CONTEXT_CUE_BOX.w, h: CONTEXT_CUE_BOX.h });
const badgeSweep = (f: Rect): Rect => grown({ x: f.x + f.w - 20, y: f.y - 20, w: 40, h: f.h / 2 + 40 }, M);

describe('the canvases and the constants', () => {
  test('1280×549 and 1600×640 are the board family, 720×1280 and 600×1200 the tall one', () => {
    for (const [w, h] of WIDE) expect(momentFamily(w, h)).toBe('board');
    for (const [w, h] of SLIM) expect(momentFamily(w, h)).toBe('tall');
  });
  test('the stack runs its edge under the card by the context card\'s padding; the peek clears the cue of the glow', () => {
    expect(MOMENT_STACK_UNDER).toBe(20);
    expect(MOMENT_STACK_PEEK).toBe(CONTEXT_CUE_BOX.x + CONTEXT_CUE_BOX.w + MOMENT_GLOW_MARGIN);
    expect(WITH_CONTEXT).toEqual(['answer', 'write', 'spot', 'suggest', 'connect', 'build', 'protect']);
    // the rule's gather example: two items, no badge
    expect([GATHER.pieces!.length, GATHER_BADGE, /marker="none"/.test(gatherExample)]).toEqual([2, false, true]);
  });
});

describe.each(STACKED)('every movement preset on %ix%i: one centred group', (w, h) => {
  it.each(PRESETS)('%s: the group is centred on both axes and the sides stay empty', (mv) => {
    const p = placed(mv, w, h);
    const g = onCanvas(p, groupOf(p));
    const [left, right, top, bottom] = [g.x, w - g.x - g.w, g.y, h - g.y - g.h];
    expect(Math.abs(left - right), `left ${left.toFixed(1)} right ${right.toFixed(1)}`).toBeLessThanOrEqual(0.02 * w);
    expect(Math.abs(top - bottom), `top ${top.toFixed(1)} bottom ${bottom.toFixed(1)}`).toBeLessThanOrEqual(0.02 * h);
    // the sides it leaves empty: wide, left and right; slim, above and below
    if (p.family === 'board') expect(Math.min(left, right)).toBeGreaterThanOrEqual(0.08 * w);
    else expect(Math.min(top, bottom)).toBeGreaterThanOrEqual(0.08 * h);
  });
  it.each(WITH_CONTEXT)('%s: the context card is partly stacked behind the card, its row and cue in view', (mv) => {
    const p = placed(mv, w, h);
    const f = p.arrangement.focus!; const c = p.context!;
    expect(area(c, f), 'the context overlaps the card').toBeGreaterThan(0);
    // partly: most of it stays in view, the row (disc and words, one title line: padding 20, 40 high) never under the slot
    expect(area(c, f)).toBeLessThan(0.5 * c.w * c.h);
    const row = { x: c.x + 20, y: c.y + 20, w: c.w - 40, h: 40 };
    expect(hits(row, f), 'the row under the card').toBe(false);
    // Task 12's clearance: the cue clear of the card's glow, the card clear of the badge and its glow margin
    expect(hits(cueOf(c), grown(f, M)), 'the cue under the glow').toBe(false);
    expect(hits(c, badgeSweep(f)), 'the context under the badge').toBe(false);
    // the context peeks out on the side away from the badge (the left)
    expect(c.x).toBeLessThan(f.x);
  });
  it.each(PRESETS)('%s: the floor; every card, the badge and the result inside the board and the canvas\'s safe area', (mv) => {
    const p = placed(mv, w, h);
    const a = p.arrangement; const f = a.focus!;
    if (p.family === 'tall') expect(f.h * p.scale).toBeGreaterThanOrEqual(MOMENT_FLOOR_HEIGHT * h - E);
    else expect(f.w * p.scale).toBeGreaterThanOrEqual(MOMENT_FLOOR_WIDTH * w - E);
    expect((p.context ? 1 : 0) + 1 + (a.result ? 1 : 0)).toBeLessThanOrEqual(3);
    const m = MOMENT_SAFE_MARGIN * p.scale;
    for (const r of [f, p.context, a.result, ...p.pieces.map((q) => q.rect)].filter(Boolean) as Rect[]) {
      const k = onCanvas(p, r);
      expect(k.x).toBeGreaterThanOrEqual(m - E); expect(k.x + k.w).toBeLessThanOrEqual(w - m + E);
      expect(k.y).toBeGreaterThanOrEqual(m - E); expect(k.y + k.h).toBeLessThanOrEqual(h - m + E);
    }
    const b = onCanvas(p, a.badge!);
    expect(b.x + b.w).toBeLessThanOrEqual(p.offsetX + a.board.w * p.scale + E);
    expect(b.y).toBeGreaterThanOrEqual(p.offsetY - E);
  });
  it.each(PRESETS)('%s: the slot lies in the band (badge, result card and the stacked context reserved), so the card centres on it', (mv) => {
    const p = placed(mv, w, h);
    const a = p.arrangement; const f = a.focus!;
    const band = momentFocusBand(a, { badge: mv !== 'gather' || GATHER_BADGE, result: true }, p.stack);
    expect(f.y).toBeGreaterThanOrEqual(band.top - E);
    expect(f.y + f.h).toBeLessThanOrEqual(band.bottom + E);
  });
});

describe('movements still differ (each keeps its own peek corner, offset and card sizes)', () => {
  /** Board px: with a context, where it peeks out of the card (left, above), its box and the card's width; without, the
   *  card's width, where it sits in the group (gather's items, grow's result) and its result's offset. */
  const sig = (mv: MomentMovement | 'act', w: number, h: number): Record<string, number> => {
    const p = placed(mv, w, h);
    const f = p.arrangement.focus!; const c = p.context; const r = p.arrangement.result;
    return c
      ? { ctx: 1, peekX: f.x - c.x, peekY: f.y - c.y, cw: c.w, ch: c.h, fw: f.w }
      // (gather's items, converging in from the left, are part of its clip: two more cards on screen)
      : { ctx: 0, fw: f.w, fc: f.x + f.w / 2 - p.arrangement.board.w / 2, rx: r ? r.x - f.x : 0, items: p.pieces.length * 24 };
  };
  const STEP = 24; // board px: ~46 canvas px on 1280×549, ~43 on 720×1280
  test.each(STACKED)('on %ix%i every pair differs by at least 24 board px somewhere, or in having a context', (w, h) => {
    const all = [...PRESETS, 'act' as const];
    for (let i = 0; i < all.length; i += 1) for (let j = i + 1; j < all.length; j += 1) {
      const a = sig(all[i]!, w, h); const b = sig(all[j]!, w, h);
      const differs = a.ctx !== b.ctx || Object.keys(a).some((k) => Math.abs(a[k]! - b[k]!) >= STEP);
      expect(differs, `${all[i]} vs ${all[j]} ${JSON.stringify(a)} ${JSON.stringify(b)}`).toBe(true);
    }
  });
  test('the evidence pair (write, answer): wide, the context peeks above one card and below the other', () => {
    for (const [w, h] of WIDE) {
      const write = placed('write', w, h); const answer = placed('answer', w, h);
      const top = (p: Placed) => p.context!.y - p.arrangement.focus!.y;
      const bottom = (p: Placed) => p.context!.y + p.context!.h - (p.arrangement.focus!.y + p.arrangement.focus!.h);
      expect(top(write)).toBeLessThanOrEqual(0); // its top at or above the card's
      expect(bottom(answer)).toBeGreaterThan(0); // its bottom below the card's
    }
  });
});

describe('what stays as it was', () => {
  const PINNED = JSON.parse(readFileSync(join(__dirname, 'fixtures/momentPlacement-pre-t17.json'), 'utf8')) as Record<string, unknown>;
  const round = (v: unknown): unknown => JSON.parse(JSON.stringify(v, (_k, x) => (typeof x === 'number' ? Math.round(x * 1e6) / 1e6 : x)));
  test('16:9, 4:3, square (every movement), frame, phone and prompt, and the approved boards (no movement, act) on wide and slim canvases: placed as before', () => {
    const keys = Object.keys(PINNED);
    expect(keys.length).toBeGreaterThan(140);
    for (const key of keys) {
      const [kind, size, mv] = key.split(' ') as [MomentKind, string, string];
      const [w, h] = size.split('x').map(Number) as [number, number];
      const p = momentPlacement(kind, w, h, undefined, mv === '-' ? undefined : (mv as MomentMovement));
      expect(round({ family: p.family, arrangement: p.arrangement, context: p.context, scale: p.scale, offsetX: p.offsetX, offsetY: p.offsetY }), key).toEqual(PINNED[key]);
    }
  });
  test('no movement and act on wide and slim canvases: the approved board itself, not stacked', () => {
    for (const [w, h] of STACKED) for (const mv of [undefined, 'act'] as const) {
      const p = momentPlacement('floating', w, h, undefined, mv);
      expect(p.arrangement).toBe(MOMENT_ARRANGEMENTS.floating[p.family]);
      expect(p.stack).toBeUndefined();
    }
  });
  test('under a stack, a composition\'s `context: null` centres the card alone; its `result` stays clear of the context\'s edge; far pieces never collapse the slot', () => {
    for (const [w, h] of STACKED) {
      const alone = momentPlacement('floating', w, h, { context: null }, 'answer');
      expect(alone.context).toBeNull(); expect(alone.stack).toBeUndefined(); expect(alone.centred).toBe(true);
      const g = onCanvas(alone, groupOf(alone));
      expect(Math.abs(g.x - (w - g.x - g.w))).toBeLessThanOrEqual(0.02 * w);
      const own = momentPlacement('floating', w, h, { result: { x: 0, y: 0, w: 0.3 } }, 'answer');
      if (own.family === 'board') expect(own.arrangement.result!.x).toBeGreaterThanOrEqual(own.context!.x + own.context!.w + 8 - E);
      const far = momentPlacement('floating', w, h, { pieces: [{ rect: { x: 0, y: 0.9, w: 0.3, h: 0.9 }, node: () => null }] }, 'set-up');
      expect(far.arrangement.focus!.h).toBeGreaterThanOrEqual(112 - E);
      // an AI gather (its items decide the group's height, the badge drawn): nudged into the band, near the centre
      const ai = momentPlacement('floating', w, h, GATHER, 'gather', { badge: true });
      const band = momentFocusBand(ai.arrangement, { badge: true, result: true });
      expect(ai.arrangement.focus!.y).toBeGreaterThanOrEqual(band.top - E);
      expect(ai.arrangement.focus!.y + ai.arrangement.focus!.h).toBeLessThanOrEqual(band.bottom + E);
      const k = onCanvas(ai, groupOf(ai));
      expect(Math.abs(k.y - (h - k.y - k.h))).toBeLessThanOrEqual(0.03 * h);
    }
  });
  test('a composition\'s own focus or context box keeps today\'s placement (no stack)', () => {
    for (const [w, h] of STACKED) {
      const own = momentPlacement('floating', w, h, { context: { x: 0.6, y: 0.1, w: 0.3 } }, 'answer');
      expect(own.stack).toBeUndefined();
      expect(own.context!.x).toBeGreaterThan(own.arrangement.focus!.x);
    }
  });
});

// Fix round 1 (review I1 + controller ruling): gather's items converge into the card and fade by its rest. On a wide or
// slim canvas the group centred is what rests (the card, its result); the items start around the card, inside the safe
// area, and never cover the head row's words (disc, title, meta) in any frame — on 720x1280 "Visitenkarten" covered
// "Alle Kontakte". Geometry here (every card height the card may hug, every frame of the rule example's motion); Chromium's
// layout of the rule example itself is in ruleExamples.test.ts.
describe('gather on wide and slim canvases: the card centred, the items around it, never over its head row', () => {
  // the rule example's motion: t runs 0 → 1 over [from, to] of the clip, each item fades (1 − t) and moves right by its dx · t
  const motion = /interpolate\(useCurrentFrame\(\), \[([\d.]+) \* d, ([\d.]+) \* d\]/.exec(gatherExample);
  const dx = /translateX\(\$\{\(i \? (\d+) : (\d+)\) \* t\}px\)/.exec(gatherExample);
  test('the example: its items fade out (1 − t) by 55 %, before the rest (70 %), each moving right 180 / 140 px', () => {
    expect(gatherExample).toContain('opacity: 1 - t');
    expect([Number(motion![1]), Number(motion![2])]).toEqual([0.3, 0.55]);
    expect(Number(motion![2])).toBeLessThan(MOMENT_REST_FROM);
    expect([Number(dx![2]), Number(dx![1])]).toEqual([180, 140]);
    // the template's head-row metrics momentHeadLowest reads
    expect([FOCUS_PADDING, HEAD_ROW_HEIGHT]).toEqual([20, 36]);
  });
  describe.each(STACKED)('%ix%i', (w, h) => {
    const p = placed('gather', w, h);
    const f = p.arrangement.focus!;
    it('(a) what rests — the card and its result card — is centred to 2 % on both axes', () => {
      const g = onCanvas(p, union([f, p.arrangement.result!]));
      expect(Math.abs(g.x - (w - g.x - g.w))).toBeLessThanOrEqual(0.02 * w);
      expect(Math.abs(g.y - (h - g.y - g.h))).toBeLessThanOrEqual(0.02 * h);
    });
    it('(b) every item starts inside the safe area, beside the card\'s left edge, in the composition\'s order', () => {
      expect(p.pieces).toHaveLength(2);
      const m = MOMENT_SAFE_MARGIN * p.scale;
      for (const { rect } of p.pieces) {
        const k = onCanvas(p, rect);
        expect(k.x).toBeGreaterThanOrEqual(m - E); expect(k.x + k.w).toBeLessThanOrEqual(w - m + E);
        expect(k.y).toBeGreaterThanOrEqual(m - E); expect(k.y + k.h).toBeLessThanOrEqual(h - m + E);
        expect(rect.h).toBe(MOMENT_PIECE_H);
        expect(rect.w).toBeGreaterThanOrEqual(MOMENT_PIECE_MIN_W); // its words fit (the slim 0.3 was 110 px)
        expect(rect.x).toBeLessThan(f.x); // it starts out left of the card and converges in
      }
      expect(p.pieces[0]!.rect.y).toBeLessThan(p.pieces[1]!.rect.y);
    });
    it('(c) no item ever crosses the head row\'s words: any card height the card may hug, any frame of the motion', () => {
      const band = momentFocusBand(p.arrangement, { badge: GATHER_BADGE, result: false });
      const centre = f.y + f.h / 2;
      let checked = 0;
      for (const pill of [0, HEAD_PILL_LINE]) {
        const items = pill ? momentPlacement('floating', w, h, GATHER, 'gather', { badge: GATHER_BADGE, head: pill }).pieces : p.pieces;
        for (let H = 2 * FOCUS_PADDING + HEAD_ROW_HEIGHT + pill; H <= band.bottom - band.top; H += 2) {
          const top = Math.max(band.top, Math.min(centre - H / 2, band.bottom - H)); // centred on the slot, inside the band
          const words = { x: f.x + FOCUS_PADDING, y: top + FOCUS_PADDING, w: f.w - 2 * FOCUS_PADDING, h: HEAD_ROW_HEIGHT + pill };
          for (let t = 0; t < 1; t += 0.05) for (const [i, { rect }] of items.entries()) {
            const moved = { ...rect, x: rect.x + [Number(dx![2]), Number(dx![1])][i]! * t };
            expect(hits(moved, words), `item ${i} card ${H} t ${t.toFixed(2)} pill ${pill}`).toBe(false);
            checked += 1;
          }
        }
      }
      expect(checked).toBeGreaterThan(400);
      // not vacuous: the first item sits right under the lowest head row (its gap); 10 px higher would cross it
      expect(p.pieces[0]!.rect.y - momentHeadLowest(f)).toBeCloseTo(8, 6);
      const higher = { ...p.pieces[0]!.rect, y: p.pieces[0]!.rect.y - 10, x: p.pieces[0]!.rect.x + 180 * 0.5 };
      const smallest = 2 * FOCUS_PADDING + HEAD_ROW_HEIGHT;
      expect(hits(higher, { x: f.x + 20, y: centre - smallest / 2 + 20, w: f.w - 40, h: 36 })).toBe(true);
    });
  });
});

// MomentLayout draws the stacked context pinned to the focused card's real box, so the stack holds for any card height
// (the card hugs its content, centred on its slot): inside the box that hugs the card, under the card (z 1 < 2).
type Props = Parameters<typeof MomentLayout>[0];
const tag = (id: string) => () => createElement('i', { id });
const style = (el: StyledEl) => (el.props.style ?? {}) as Record<string, unknown>;
describe('MomentLayout pins the stacked context to the card', () => {
  beforeEach(() => Object.assign(clock, { frame: 149, width: 1280, height: 549 }));
  const props = (mv: MomentMovement): Props => ({
    layout: 'floating', movement: mv, context: tag('context'), focus: tag('focus'), result: tag('result'), marker: 'badge', badgeSrc: 'b.png',
  });
  const parts = (root: StyledEl) => {
    const all = walk(root);
    const holder = all.find((n) => walk(n).some((k) => k.type === 'i' && k.props.id === 'context')
      && typeof style(n).position === 'string' && style(n).zIndex === 1)!;
    const hug = all.find((n) => style(n).flexShrink === 0 && style(n).position === 'relative')!;
    return { holder, hug };
  };
  it.each(STACKED)('on %ix%i the context lies in the hugging box, before the card, under it', (w, h) => {
    Object.assign(clock, { width: w, height: h });
    for (const mv of WITH_CONTEXT) {
      const root = MomentLayout(props(mv)) as StyledEl;
      const { holder, hug } = parts(root);
      expect(holder, mv).toBeDefined();
      expect(walk(hug).includes(holder), `${mv}: pinned to the card`).toBe(true);
      const kids = (hug.props.children as unknown[]).filter(Boolean) as StyledEl[];
      expect(kids[0], `${mv}: drawn before the card`).toBe(holder);
      expect(style(holder).position).toBe('absolute');
    }
  });
  it('each side pins its own edge: upper its top to the card\'s top, lower its bottom to the card\'s bottom, middle its centre, above its bottom under the card\'s top', () => {
    const pins: Record<string, string[]> = {};
    for (const [w, h] of STACKED) {
      Object.assign(clock, { width: w, height: h });
      for (const mv of WITH_CONTEXT) {
        const p = momentPlacement('floating', w, h, undefined, mv);
        const f = p.arrangement.focus!; const c = p.context!;
        const s = style(parts(MomentLayout(props(mv)) as StyledEl).holder);
        expect(s.left, mv).toBeCloseTo(c.x - f.x, 6);
        expect(s.width).toBeCloseTo(c.w, 6);
        if (p.stack!.at === 'upper') expect(s.top).toBeCloseTo(c.y - f.y, 6);
        if (p.stack!.at === 'lower') expect(s.bottom).toBeCloseTo(f.y + f.h - c.y - c.h, 6);
        if (p.stack!.at === 'middle') { expect(s.top).toBe(`calc(50% + ${c.y + c.h / 2 - (f.y + f.h / 2)}px)`); expect(String(s.transform)).toMatch(/^translateY\(-50%\)/); }
        if (p.stack!.at === 'above') expect(s.bottom).toBe(`calc(100% - ${c.y + c.h - f.y}px)`);
        (pins[p.family] ??= []).push(p.stack!.at);
      }
    }
    // wide: beside the card (above it would take the board's little height); slim: above it, left-aligned
    expect(new Set(pins.board)).toEqual(new Set(['upper', 'middle', 'lower']));
    expect(new Set(pins.tall)).toEqual(new Set(['above']));
  });
  it('16:9 keeps the context slot on the board (not pinned), at its box', () => {
    Object.assign(clock, { width: 1280, height: 720 });
    const root = MomentLayout(props('answer')) as StyledEl;
    const { holder, hug } = parts(root);
    const c = momentPlacement('floating', 1280, 720, undefined, 'answer').context!;
    expect(walk(hug).includes(holder)).toBe(false);
    expect(style(holder)).toMatchObject({ left: c.x, top: c.y, width: c.w, height: c.h });
  });
});

// Chromium's layout of the real markup (gated, chromium.ts): the stack holds for a short and a tall card, a one-line and a
// three-line context title (and spot's own list), with the AI card, its badge and a result card; the visible group is
// centred whenever the card fits its slot (a card taller than its band is clamped there: the band's job, not the group's).
type Box = { x: number; y: number; w: number; h: number };
const TITLES = { one: 'Terminanfrage', three: 'Neue Terminanfrage Sprechstunde' };
const LIST = [{ title: 'Anna Schulz', line: 'gestern', initials: 'AS' }, { title: 'Mehmet Yilmaz', line: 'vor 3 Tagen', initials: 'MY' }, { title: 'Clara Neumann', line: 'vor 5 Tagen', initials: 'CN' }];
const contextNode = (title: string | 'list', w: number) => (title === 'list'
  ? createElement(SubContentCard, { tone: 'light', width: w }, createElement(ListRows, { rows: LIST }))
  : createElement(SubContentCard, { tone: 'light', width: w, row: { icon: phone, title, meta: 'Frau Dr. Weber' } }));
const RESULT = { title: 'Erreichbar', subtitle: 'Praxis Dr. med.' };
const scene = (mv: MomentMovement, title: string | 'list', block: number): Props => ({
  layout: 'floating', movement: mv, still: true, marker: 'badge', badgeSrc: 'b.png',
  context: (b) => contextNode(title, b.w),
  focus: (b) => createElement('div', { 'data-probe': 'focus' }, createElement(FocusCard, { ai: true, width: b.w, height: b.h },
    createElement(HeadRow, { title: 'Julia Lehmann', line: '+49 172 4892 310' }) as ReactNode,
    createElement('div', { style: { height: block } }))),
  result: (b) => createElement(ResultCard, { ...RESULT, maxWidth: b.w }),
});
// the card (the focus probe's FocusCard); the box that hugs it holds the pinned context first (its SubContentCard inside)
const MEASURE = `const r=(e)=>{const b=e.getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height}};`
  + `const probe=document.querySelector('[data-probe=focus]');const hug=probe.parentElement.parentElement;`
  + `const ctx=hug.firstElementChild.firstElementChild;`
  + `const words=[...ctx.querySelectorAll('div')].filter((d)=>d.childNodes.length===1&&d.firstChild.nodeType===3).map(r);`
  + `const res=[...document.querySelectorAll('div')].find((d)=>d.childNodes.length===1&&d.firstChild.nodeType===3&&d.textContent==='Erreichbar');`
  + `let card=res;while(card&&card.parentElement&&card.parentElement.style.zIndex!=='3')card=card.parentElement;`
  + `return{context:r(ctx),focus:r(probe.firstElementChild),result:r(card),words};`;
describe.skipIf(!chromiumAvailable())('the stack in Chromium (CHROME_HEADLESS_SHELL, OVERPASS_DIR)', () => {
  const CASES = [[1280, 549], [720, 1280]] as const;
  it.each(CASES)('%ix%i: every context movement, a short and a tall card, a one- and a three-line title (spot: its list too)', (w, h) => {
    Object.assign(clock, { width: w, height: h, frame: 149 });
    let centred = 0;
    for (const mv of WITH_CONTEXT) for (const title of [TITLES.one, TITLES.three, ...(mv === 'spot' ? ['list'] : [])]) for (const block of [24, 120]) {
      const name = `${mv} "${title}" block ${block}`;
      const o = layoutInChromium<{ context: Box; focus: Box; result: Box; words: Box[] }>(
        renderToStaticMarkup(createElement(MomentLayout, scene(mv, title, block))), MEASURE);
      // the placement MomentLayout drew (its drawn result and context heights)
      const nominal = momentPlacement('floating', w, h, undefined, mv);
      const p = momentPlacement('floating', w, h, undefined, mv, {
        result: resultCardHeight({ ...RESULT, maxWidth: nominal.arrangement.result!.w }),
        context: contextNodeHeight(contextNode(title, nominal.context!.w))!,
      });
      const k = p.scale;
      expect(area(o.context, o.focus), `${name}: stacked`).toBeGreaterThan(0);
      expect(o.words.length, name).toBeGreaterThanOrEqual(2);
      for (const word of o.words) expect(hits(word, o.focus), `${name}: a word under the card`).toBe(false);
      const cue = { x: o.context.x + CONTEXT_CUE_BOX.x * k, y: o.context.y + CONTEXT_CUE_BOX.y * k, w: CONTEXT_CUE_BOX.w * k, h: CONTEXT_CUE_BOX.h * k };
      if (title !== 'list') expect(hits(cue, grown(o.focus, M * k)), `${name}: the cue under the glow`).toBe(false);
      // the estimate MomentLayout centres with is the drawn height, or one title line more (textFit's estimate is
      // conservative: a borderline title it counts on three lines, Chromium sets on two)
      expect(o.context.h / k, `${name}: the context's height`).toBeLessThanOrEqual(p.context!.h + 0.5);
      expect(p.context!.h - o.context.h / k, `${name}: the context's height`).toBeLessThanOrEqual(19 + 0.5);
      for (const b of [o.context, o.focus, o.result]) {
        expect(b.x, name).toBeGreaterThanOrEqual(-E); expect(b.y, name).toBeGreaterThanOrEqual(-E);
        expect(b.x + b.w, name).toBeLessThanOrEqual(w + E); expect(b.y + b.h, name).toBeLessThanOrEqual(h + E);
      }
      // the visible group: centred to 2 % whatever the card's height (the context follows its edge), while it fits its slot
      const g = union([o.context, o.focus, o.result]);
      expect(Math.abs(g.x - (w - g.x - g.w)), `${name}: horizontal`).toBeLessThanOrEqual(0.02 * w);
      // (a context taller than the card — spot's list over a 112 px card — decides the group's reach itself, which the
      // card's unknown height moves: within 4 % there)
      if (o.focus.h / k <= p.arrangement.focus!.h + 0.5) {
        centred += 1;
        const tol = o.context.h <= o.focus.h ? 0.02 : 0.04;
        expect(Math.abs(g.y - (h - g.y - g.h)), `${name}: vertical`).toBeLessThanOrEqual(tol * h);
      }
    }
    expect(centred).toBeGreaterThanOrEqual(WITH_CONTEXT.length * 2); // not vacuous: every movement's short card at least
  }, 600_000);
});
