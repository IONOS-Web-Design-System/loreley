import { describe, it, expect, test, vi, beforeEach } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Final review I1a (illustration movements): MomentLayout's `movement` — each movement's default arrangement of the
// floating layout (MOMENT_MOVEMENT_PLACE), the clamps (m5) and the floor growing away from the context (Task 4 deferred).
const clock = vi.hoisted(() => ({ frame: 0, durationInFrames: 150, fps: 30, width: 1280, height: 720 }));
vi.mock('remotion', async (importOriginal) => ({
  ...(await importOriginal<typeof import('remotion')>()),
  useCurrentFrame: () => clock.frame,
  useVideoConfig: () => ({
    width: clock.width, height: clock.height, fps: clock.fps, durationInFrames: clock.durationInFrames, id: 'test',
    defaultProps: {}, props: {}, defaultCodec: null, defaultOutName: null, defaultVideoImageFormat: null,
    defaultPixelFormat: null, defaultProResProfile: null,
  }),
}));

import { MomentLayout, momentFocusBand } from '../../ionos/MomentLayout';
import {
  MOMENT_ARRANGEMENTS, MOMENT_MOVEMENTS, MOMENT_MOVEMENT_PLACE, MOMENT_SAFE_MARGIN, momentMovementPlace, momentPlacement,
  type MomentKind, type MomentMovement, type Rect,
} from '../../ionos/momentGeometry';
import { walk, type StyledEl } from './helpers';
import { MOMENT_LAYOUT_CASES } from './momentLayoutCases';

type Props = Parameters<typeof MomentLayout>[0];
const CANVASES = [[1280, 549], [1280, 720], [720, 1280]] as const;
const PRESETS = MOMENT_MOVEMENTS.filter((m) => MOMENT_MOVEMENT_PLACE[m] !== null);
const tag = (id: string) => () => createElement('i', { id });
const full = (extra: Partial<Props> = {}): Props => ({
  layout: 'floating', context: tag('context'), focus: tag('focus'), result: tag('result'), marker: 'none', ...extra,
});
const E = 1e-6;

beforeEach(() => Object.assign(clock, { frame: 0, durationInFrames: 150, fps: 30, width: 1280, height: 720 }));

describe('the movement ids', () => {
  test('are the movements rule\'s twelve, in its order', () => {
    const rule = readFileSync(join(__dirname, '../../../../../uds-wireframe/rules/shared/movements.md'), 'utf8');
    const table = rule.slice(rule.indexOf('## Movements'), rule.indexOf('\n## ', rule.indexOf('## Movements') + 3));
    const ids = [...table.matchAll(/^\| `([a-z-]+)` \|/gm)].map((m) => m[1]);
    expect(ids).toEqual([...MOMENT_MOVEMENTS]);
  });
  test('every movement but act has a preset; act keeps the board', () => {
    expect(PRESETS).toHaveLength(11);
    expect(MOMENT_MOVEMENT_PLACE.act).toBeNull();
    for (const [w, h] of CANVASES) {
      const p = momentPlacement('floating', w, h, undefined, 'act');
      expect(p.arrangement).toBe(MOMENT_ARRANGEMENTS.floating[p.family]);
    }
  });
});

describe.each(CANVASES)('every preset on %ix%i', (w, h) => {
  test.each(PRESETS)('%s: the floor, at most three surfaces, inside the board', (mv) => {
    const p = momentPlacement('floating', w, h, undefined, mv);
    const a = p.arrangement; const f = a.focus!; const b = a.board;
    // the floor: >= 40 % of the width (wide), >= 45 % of the height (tall)
    if (p.family === 'tall') expect(f.h * p.scale).toBeGreaterThanOrEqual(0.45 * h - E);
    else expect(f.w * p.scale).toBeGreaterThanOrEqual(0.4 * w - E);
    // context + focus + result (drawn only when the composition passes one): never more than three
    expect((p.context ? 1 : 0) + 1 + (a.result ? 1 : 0)).toBeLessThanOrEqual(3);
    // inside the board, its safe area too
    const m = MOMENT_SAFE_MARGIN * p.scale;
    for (const r of [f, p.context].filter(Boolean) as Rect[]) {
      expect(r.x).toBeGreaterThanOrEqual(-E); expect(r.y).toBeGreaterThanOrEqual(-E);
      expect(r.x + r.w).toBeLessThanOrEqual(b.w + E); expect(r.y + r.h).toBeLessThanOrEqual(b.h + E);
      expect(r.x * p.scale + p.offsetX).toBeGreaterThanOrEqual(m - E);
      expect((r.x + r.w) * p.scale + p.offsetX).toBeLessThanOrEqual(w - m + E);
    }
    // the result: inside horizontally; vertically it hangs off the card inside the band (the band reserves its hang)
    const r = a.result!;
    expect(r.x).toBeGreaterThanOrEqual(-E); expect(r.x + r.w).toBeLessThanOrEqual(b.w + E);
    const band = momentFocusBand(a, { badge: true, result: true });
    expect(band.bottom + r.h + Math.max(r.y - (f.y + f.h), -20)).toBeLessThanOrEqual(b.h - MOMENT_SAFE_MARGIN + E);
  });
});

describe('presets differ at a glance (no nudge of one composition)', () => {
  // a composition's signature on the board: whether it has a context card and whether the card overlaps it (stacked) or
  // stands beside it (joined), the focus centre and width, the context's centre and its box's height (one row or a list)
  const sig = (mv: MomentMovement, w: number, h: number) => {
    const p = momentPlacement('floating', w, h, undefined, mv);
    const f = p.arrangement.focus!; const c = p.context; const b = p.arrangement.board;
    return {
      ctx: !!c, ov: !!c && f.x < c.x + c.w && c.x < f.x + f.w && f.y < c.y + c.h && c.y < f.y + f.h,
      fx: (f.x + f.w / 2) / b.w, fy: (f.y + f.h / 2) / b.h, fw: f.w / b.w,
      cx: c ? (c.x + c.w / 2) / b.w : 0, cy: c ? (c.y + c.h / 2) / b.h : 0, ch: c ? c.h / b.h : 0,
    };
  };
  // Task 17: a wide (board, 1280×549) or slim canvas places one centred stack per movement — their own signature and
  // test are in momentStack.test.ts; 16:9 keeps these arrangements
  test.each([[1280, 720]] as const)('every pair on %ix%i differs in its cards, size or position', (w, h) => {
    const all = [...PRESETS, 'act' as const];
    for (let i = 0; i < all.length; i += 1) for (let j = i + 1; j < all.length; j += 1) {
      const a = sig(all[i]!, w, h); const b = sig(all[j]!, w, h);
      const differs = a.ctx !== b.ctx || a.ov !== b.ov || Math.abs(a.fx - b.fx) >= 0.12 || Math.abs(a.fy - b.fy) >= 0.15
        || Math.abs(a.fw - b.fw) >= 0.15 || Math.hypot(a.cx - b.cx, a.cy - b.cy) >= 0.2 || Math.abs(a.ch - b.ch) >= 0.3;
      expect(differs, `${all[i]} vs ${all[j]}`).toBe(true);
    }
  });
});

describe('momentMovementPlace', () => {
  test('only the floating layout takes a movement; frame, phone and prompt keep their boards', () => {
    for (const k of ['frame', 'phone', 'prompt'] as MomentKind[]) for (const mv of MOMENT_MOVEMENTS) {
      expect(momentMovementPlace(mv, k, 'landscape')).toBeUndefined();
      const p = momentPlacement(k, 1280, 720, undefined, mv);
      expect(p.arrangement).toBe(MOMENT_ARRANGEMENTS[k][p.family]);
    }
    expect(momentMovementPlace(undefined, 'floating', 'board')).toBeUndefined();
  });
  // Task 17: the tall family places the movement's stack (momentStack.test.ts); the transposed preset only gives the start
  // position a composition's pieces expect the card at (gather's), so the presets' own tall variants are gone
  test('a tall canvas takes the preset transposed, the cards readable', () => {
    for (const mv of PRESETS) {
      const t = momentMovementPlace(mv, 'floating', 'tall')!;
      const wide = MOMENT_MOVEMENT_PLACE[mv]!;
      expect(t.result).toBeUndefined();
      expect(t.focus!.y).toBe(wide.focus.x); expect(t.focus!.h).toBe(wide.focus.w);
      expect(t.focus!.w).toBeGreaterThanOrEqual(0.8 - E);
      if (wide.context) {
        expect(t.context!.y).toBe(wide.context.x); expect(t.context!.h).toBe(wide.context.w);
        expect(t.context!.w).toBeGreaterThanOrEqual(0.6 - E);
      } else expect(t.context).toBeNull();
    }
  });
});

describe('place over the movement', () => {
  test('an explicit place wins key by key; the rest stays the preset\'s', () => {
    const preset = momentPlacement('floating', 1280, 720, undefined, 'spot');
    const p = momentPlacement('floating', 1280, 720, { context: null }, 'spot');
    expect(p.context).toBeNull();
    expect(p.arrangement.focus).toEqual(preset.arrangement.focus);
    const q = momentPlacement('floating', 1280, 720, { focus: { x: 0.1, y: 0.1, w: 0.5, h: 0.5 } }, 'spot');
    expect(q.context).toEqual(preset.context);
    expect(q.arrangement.focus).not.toEqual(preset.arrangement.focus);
  });
  test('a place key left undefined keeps the preset\'s', () => {
    const preset = momentPlacement('floating', 1280, 720, undefined, 'find');
    const p = momentPlacement('floating', 1280, 720, { focus: undefined, context: undefined }, 'find');
    expect(p.arrangement.focus).toEqual(preset.arrangement.focus);
    expect(p.context).toBeNull();
  });
  test('pieces come from place and join the preset (gather\'s items)', () => {
    const p = momentPlacement('floating', 1280, 720, { pieces: [{ rect: { x: 0, y: 0.1, w: 0.2 }, node: () => null }] }, 'gather');
    expect(p.pieces).toHaveLength(1);
    expect(p.context).toBeNull();
  });
});

describe('clamps (m5) and the floor away from the context (Task 4 deferred)', () => {
  test('pieces stay inside the board and its safe area', () => {
    for (const [w, h] of CANVASES) {
      const p = momentPlacement('floating', w, h, { pieces: [
        { rect: { x: -0.2, y: -0.2, w: 0.3, h: 0.2 }, node: () => null },
        { rect: { x: 0.95, y: 0.95, w: 0.3, h: 0.2 }, node: () => null },
      ] });
      const b = p.arrangement.board; const m = MOMENT_SAFE_MARGIN * p.scale;
      for (const { rect: r } of p.pieces) {
        expect(r.x).toBeGreaterThanOrEqual(-E); expect(r.y).toBeGreaterThanOrEqual(-E);
        expect(r.x + r.w).toBeLessThanOrEqual(b.w + E); expect(r.y + r.h).toBeLessThanOrEqual(b.h + E);
        expect(r.x * p.scale + p.offsetX).toBeGreaterThanOrEqual(m - E);
      }
    }
  });
  test('a re-anchored result next to the left edge stays on the board', () => {
    for (const [w, h] of CANVASES) {
      const p = momentPlacement('floating', w, h, { focus: { x: 0, y: 0.2, w: 0.5 } });
      expect(p.arrangement.result!.x).toBeGreaterThanOrEqual(-E);
      expect(p.arrangement.result!.x + p.arrangement.result!.w).toBeLessThanOrEqual(p.arrangement.board.w + E);
    }
  });
  test('a result\'s y always hangs off the card at the table\'s gap (its y is never read)', () => {
    const t = MOMENT_ARRANGEMENTS.floating.landscape;
    const p = momentPlacement('floating', 1280, 720, { result: { x: 0.1, y: 0.01, w: 0.3 } });
    const f = p.arrangement.focus!; const r = p.arrangement.result!;
    expect(r.y - (f.y + f.h)).toBeCloseTo(t.result!.y - (t.focus!.y + t.focus!.h), 6);
  });
  test('the floor grows the focus away from the context card, never over it', () => {
    // context on the left: the focus keeps its left edge; context on the right: its right edge
    const left = momentPlacement('floating', 1280, 720, { context: { x: 0, y: 0.1, w: 0.3 }, focus: { x: 0.4, y: 0.2, w: 0.1 } });
    const leftCtx = left.context!; const lf = left.arrangement.focus!;
    expect(lf.x).toBeGreaterThanOrEqual(leftCtx.x + leftCtx.w - E);
    const right = momentPlacement('floating', 1280, 720, { context: { x: 0.7, y: 0.1, w: 0.3 }, focus: { x: 0.5, y: 0.2, w: 0.1 } });
    const rightCtx = right.context!; const rf = right.arrangement.focus!;
    expect(rf.x + rf.w).toBeLessThanOrEqual(rightCtx.x + E);
    // no context: about its centre, as before
    const none = momentPlacement('floating', 1280, 720, { context: null, focus: { x: 0.45, y: 0.2, w: 0.1 } });
    const nf = none.arrangement.focus!;
    const t = momentPlacement('floating', 1280, 720, { context: null, focus: { x: 0.45, y: 0.2, w: 0.1 } });
    expect(nf.x + nf.w / 2).toBeCloseTo(t.arrangement.focus!.x + t.arrangement.focus!.w / 2, 6);
  });
  test('tall: the floor grows the slot upward when the context lies below it', () => {
    const p = momentPlacement('floating', 720, 1280, { context: { x: 0.1, y: 0.8, w: 0.8, h: 0.15 }, focus: { x: 0.1, y: 0.5, w: 0.8, h: 0.1 } });
    const f = p.arrangement.focus!; const c = p.context!;
    expect(f.y + f.h).toBeLessThanOrEqual(c.y + E);
  });
});

describe('MomentLayout with movement', () => {
  test('no movement and no place: the markup is as before, byte for byte', () => {
    for (const c of MOMENT_LAYOUT_CASES().slice(0, 40)) {
      Object.assign(clock, { width: c.width, height: c.height, frame: c.frame });
      const a = renderToStaticMarkup(createElement(MomentLayout, c.props));
      const b = renderToStaticMarkup(createElement(MomentLayout, { ...c.props, movement: undefined, place: undefined }));
      expect(b).toBe(a);
    }
  });
  test('act, and any movement on frame, phone or prompt: the markup is the board\'s, byte for byte', () => {
    for (const c of MOMENT_LAYOUT_CASES().filter((x) => x.name.endsWith(' f149'))) {
      Object.assign(clock, { width: c.width, height: c.height, frame: c.frame });
      const a = renderToStaticMarkup(createElement(MomentLayout, c.props));
      if (c.props.layout === 'floating') {
        expect(renderToStaticMarkup(createElement(MomentLayout, { ...c.props, movement: 'act' }))).toBe(a);
      } else {
        for (const mv of PRESETS) expect(renderToStaticMarkup(createElement(MomentLayout, { ...c.props, movement: mv }))).toBe(a);
      }
    }
  });
  test('a movement on floating moves the slots: no context slot for find, the context slot at the preset\'s box for spot', () => {
    clock.frame = 149;
    const find = MomentLayout(full({ movement: 'find' })) as StyledEl;
    expect(walk(find).some((n) => n.type === 'i' && n.props.id === 'context')).toBe(false);
    const spot = MomentLayout(full({ movement: 'spot' })) as StyledEl;
    const holder = walk(spot).find((n) => (n.props.children as StyledEl | undefined)?.props?.value !== undefined
      && walk(n).some((k) => k.type === 'i' && k.props.id === 'context'))!;
    const c = momentPlacement('floating', 1280, 720, undefined, 'spot').context!;
    expect(holder.props.style).toMatchObject({ left: c.x, top: c.y, width: c.w, height: c.h });
  });
  it('a slot past the band: the spacers\' bases are never negative', () => {
    clock.frame = 149;
    for (const [w, h] of CANVASES) for (const mv of PRESETS) {
      Object.assign(clock, { width: w, height: h });
      const root = MomentLayout(full({ movement: mv, marker: 'badge', badgeSrc: 'badge.png' })) as StyledEl;
      for (const n of walk(root)) {
        const s = (n.props.style ?? {}) as Record<string, unknown>;
        if (typeof s.flexBasis === 'number') expect(s.flexBasis, `${mv} ${w}x${h}`).toBeGreaterThanOrEqual(0);
      }
    }
  });
});
