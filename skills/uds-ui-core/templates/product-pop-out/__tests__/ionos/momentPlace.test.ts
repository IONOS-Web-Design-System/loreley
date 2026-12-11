import { describe, it, expect, test, vi, beforeEach } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Task 4 (illustration movements): MomentLayout's `place` override and the canvas floor for the focused card.
const clock = vi.hoisted(() => ({ frame: 0, durationInFrames: 150, fps: 30, width: 1280, height: 960 }));
vi.mock('remotion', async (importOriginal) => ({
  ...(await importOriginal<typeof import('remotion')>()),
  useCurrentFrame: () => clock.frame,
  useVideoConfig: () => ({
    width: clock.width, height: clock.height, fps: clock.fps, durationInFrames: clock.durationInFrames, id: 'test',
    defaultProps: {}, props: {}, defaultCodec: null, defaultOutName: null, defaultVideoImageFormat: null,
    defaultPixelFormat: null, defaultProResProfile: null,
  }),
}));

import { MomentCursor } from '../../ionos/MomentCursor';
import { MomentLayout, momentPieceEntrance, MOMENT_TIMING, type MomentBox } from '../../ionos/MomentLayout';
import {
  MOMENT_ARRANGEMENTS, MOMENT_FAMILIES, MOMENT_SAFE_MARGIN, momentPlacement, type MomentKind, type MomentRect,
} from '../../ionos/momentGeometry';
import { kids, walk, type StyledEl } from './helpers';
import { MOMENT_LAYOUT_CASES } from './momentLayoutCases';

type Props = Parameters<typeof MomentLayout>[0];
const KINDS: MomentKind[] = ['floating', 'frame', 'phone', 'prompt'];
const style = (el: StyledEl) => (el.props.style ?? {}) as Record<string, unknown>;
const tag = (id: string) => () => createElement('i', { id });
const tree = (p: Props) => MomentLayout(p) as StyledEl;
const board = (root: StyledEl) => kids(root)[0]!;
const full = (extra: Partial<Props> = {}): Props => ({
  layout: 'floating', context: tag('context'), focus: tag('focus'), result: tag('result'), marker: 'none', ...extra,
});

beforeEach(() => Object.assign(clock, { frame: 0, durationInFrames: 150, fps: 30, width: 1280, height: 960 }));

describe('momentPlacement without place', () => {
  test('is the table, scaled and centred, for every kind, family and canvas', () => {
    for (const k of KINDS) for (const [w, h] of [[1280, 960], [650, 632], [1600, 600], [720, 1080], [1280, 720]] as const) {
      const p = momentPlacement(k, w, h);
      expect(p.arrangement).toBe(MOMENT_ARRANGEMENTS[k][p.family]);
      expect(p.context).toBe(p.arrangement.context ?? null);
      expect(p.pieces).toEqual([]);
    }
    expect(MOMENT_FAMILIES).toHaveLength(5);
  });
});

describe('momentPlacement with place: the focus floor', () => {
  test('floating 1280x549, a 20 % wide focus: at least 40 % of the canvas width', () => {
    const p = momentPlacement('floating', 1280, 549, { focus: { x: 0.5, y: 0.2, w: 0.2 } });
    expect(p.arrangement.focus!.w * p.scale).toBeGreaterThanOrEqual(512 - 1e-6);
  });
  test.each([['board', 1600, 600], ['landscape', 1280, 720], ['fourThree', 1280, 960], ['square', 650, 632]] as const)(
    '%s: width floor 0.40 of the canvas', (_f, w, h) => {
      const p = momentPlacement('frame', w, h, { focus: { x: 0.3, y: 0.2, w: 0.1 } });
      expect(p.arrangement.focus!.w * p.scale).toBeGreaterThanOrEqual(0.4 * w - 1e-6);
    });
  test('tall: height floor 0.45 of the canvas height', () => {
    const p = momentPlacement('floating', 720, 1080, { focus: { x: 0.1, y: 0.2, w: 0.8, h: 0.1 } });
    expect(p.family).toBe('tall');
    expect(p.arrangement.focus!.h * p.scale).toBeGreaterThanOrEqual(0.45 * 1080 - 1e-6);
  });
  test('a wider focus is kept; the focus never leaves the safe area', () => {
    const p = momentPlacement('floating', 1280, 960, { focus: { x: 0.6, y: 0.2, w: 0.9 } });
    const f = p.arrangement.focus!;
    const m = MOMENT_SAFE_MARGIN * p.scale;
    const left = f.x * p.scale + p.offsetX;
    expect(left).toBeGreaterThanOrEqual(m - 1e-6);
    expect(left + f.w * p.scale).toBeLessThanOrEqual(1280 - m + 1e-6);
  });
  test('without a focus override the focus is the table\'s (no floor on defaults)', () => {
    const p = momentPlacement('floating', 1280, 549, { context: { x: 0, y: 0, w: 0.2 } });
    expect(p.arrangement.focus).toEqual(MOMENT_ARRANGEMENTS.floating.board.focus);
  });
});

describe('momentPlacement with place: context, result, pieces', () => {
  test('context: null drops the context box; result: null drops the result', () => {
    const p = momentPlacement('floating', 1280, 960, { context: null, result: null });
    expect(p.context).toBeNull();
    expect(p.arrangement.result).toBeUndefined();
  });
  test('a context rect moves it (fractions of the safe area), keeping the table height when h is absent', () => {
    const p = momentPlacement('floating', 1280, 960, { context: { x: 0, y: 0, w: 0.3 } });
    const c = p.context!;
    expect(c.h).toBe(MOMENT_ARRANGEMENTS.floating.fourThree.context.h);
    expect(c.w * p.scale).toBeCloseTo(0.3 * (1280 - 2 * MOMENT_SAFE_MARGIN * p.scale), 6);
    expect(c.x * p.scale + p.offsetX).toBeCloseTo(MOMENT_SAFE_MARGIN * p.scale, 6);
  });
  test('pieces are placed in board px', () => {
    const r: MomentRect = { x: 0.1, y: 0.1, w: 0.2, h: 0.1 };
    const p = momentPlacement('floating', 1280, 960, { pieces: [{ rect: r, node: () => null }] });
    expect(p.pieces).toHaveLength(1);
    const q = p.pieces[0]!.rect;
    expect(q.h * p.scale).toBeCloseTo(0.1 * (960 - 2 * MOMENT_SAFE_MARGIN * p.scale), 6);
  });
});

describe('place: result re-anchor, tall slot, board clamp, context drop, overrides', () => {
  test('a moved / floor-grown focus keeps the default result at the table offset from the focus', () => {
    for (const k of ['floating'] as const) for (const [w, h] of [[1280, 549], [1280, 960], [650, 632]] as const) {
      const p = momentPlacement(k, w, h, { focus: { x: 0.5, y: 0.2, w: 0.1 } });
      const t = MOMENT_ARRANGEMENTS[k][p.family];
      const f = p.arrangement.focus!; const r = p.arrangement.result!;
      expect(r.x - f.x).toBeCloseTo(t.result!.x - t.focus!.x, 6);
      expect(r.y - (f.y + f.h)).toBeCloseTo(t.result!.y - (t.focus!.y + t.focus!.h), 6);
      expect(r.w).toBe(t.result!.w);
    }
  });
  test('the cursor learns the re-anchored result x (relative to the card), as on the table', () => {
    clock.frame = 149;
    const root = tree(full({
      place: { focus: { x: 0.5, y: 0.2, w: 0.1 } }, cursor: { points: [{ x: 100, y: 60, at: 0.4, act: 'click' }] },
    }));
    const c = walk(root).find((n) => n.type === MomentCursor)!;
    const t = MOMENT_ARRANGEMENTS.floating.fourThree;
    expect(c.props.result).toEqual({ x: t.result!.x - t.focus!.x, w: t.result!.w });
  });
  test('tall: the focus SLOT is at least 45 % of the canvas height (the card still hugs inside it)', () => {
    for (const [w, h] of [[720, 1080], [400, 600], [500, 1000]] as const) {
      const p = momentPlacement('frame', w, h, { focus: { x: 0.1, y: 0.1, w: 0.8, h: 0.05 } });
      expect(p.family).toBe('tall');
      expect(p.arrangement.focus!.h * p.scale).toBeGreaterThanOrEqual(0.45 * h - 1e-6);
    }
  });
  test('the focus stays inside the board when the canvas is not the board shape', () => {
    for (const [w, h] of [[1280, 549], [1280, 960], [720, 1080], [650, 632], [1600, 600]] as const) {
      for (const f of [{ x: 0, y: 0, w: 0.2 }, { x: 0.95, y: 0.95, w: 0.2 }, { x: 0.5, y: 0.5, w: 0.5, h: 0.9 }]) {
        const p = momentPlacement('floating', w, h, { focus: f });
        const r = p.arrangement.focus!; const b = p.arrangement.board;
        expect(r.x).toBeGreaterThanOrEqual(-1e-6); expect(r.y).toBeGreaterThanOrEqual(-1e-6);
        expect(r.x + r.w).toBeLessThanOrEqual(b.w + 1e-6); expect(r.y + r.h).toBeLessThanOrEqual(b.h + 1e-6);
      }
    }
  });
  test('context: null leaves no context box in the arrangement at all', () => {
    const p = momentPlacement('floating', 1280, 960, { context: null });
    expect('context' in p.arrangement).toBe(false);
    expect(p.context).toBeNull();
  });
  test('a result rect override sets its x, w and h (y follows the card)', () => {
    const p = momentPlacement('floating', 1280, 960, { result: { x: 0.1, y: 0.9, w: 0.3, h: 0.08 } });
    const r = p.arrangement.result!; const m = MOMENT_SAFE_MARGIN * p.scale;
    expect(r.w * p.scale).toBeCloseTo(0.3 * (1280 - 2 * m), 6);
    expect(r.h * p.scale).toBeCloseTo(0.08 * (960 - 2 * m), 6);
  });
  test('a piece without h is half its width high', () => {
    const p = momentPlacement('floating', 1280, 960, { pieces: [{ rect: { x: 0.1, y: 0.1, w: 0.2 }, node: () => null }] });
    expect(p.pieces[0]!.rect.h).toBeCloseTo(p.pieces[0]!.rect.w / 2, 6);
  });
  test('the focus override applies on frame and phone, and prompt ignores place', () => {
    for (const k of ['frame', 'phone'] as const) {
      const p = momentPlacement(k, 1280, 720, { focus: { x: 0.5, y: 0.2, w: 0.1 } });
      expect(p.arrangement.focus!.w * p.scale).toBeGreaterThanOrEqual(0.4 * 1280 - 1e-6);
      expect(p.arrangement.badge).toBeDefined();
    }
    const root = tree({ ...full({ layout: 'prompt', prompt: { text: 'x' }, place: { context: null, pieces: [{ rect: { x: 0, y: 0, w: 0.1 }, node: tag('piece') }] } }) });
    expect(walk(root).some((n) => n.type === 'i' && n.props.id === 'context')).toBe(true);
    expect(walk(root).some((n) => n.type === 'i' && n.props.id === 'piece')).toBe(false);
  });
  test('a piece mid-entrance is partly visible in the tree', () => {
    clock.frame = 25;
    const root = tree(full({ place: { pieces: [{ rect: { x: 0, y: 0, w: 0.2, h: 0.1 }, node: tag('piece') }] } }));
    const holder = walk(board(root)).find((n) => kids(n).some((k) => k.type === 'i' && k.props.id === 'piece'))!;
    const o = style(holder).opacity as number;
    expect(o).toBeGreaterThan(0); expect(o).toBeLessThan(1);
  });
});

describe('MomentLayout with place', () => {
  test('no place: the markup is as before (the pre-cursor cases carry no place)', () => {
    for (const c of MOMENT_LAYOUT_CASES().slice(0, 12)) {
      Object.assign(clock, { width: c.width, height: c.height, frame: c.frame });
      const a = renderToStaticMarkup(createElement(MomentLayout, c.props));
      const b = renderToStaticMarkup(createElement(MomentLayout, { ...c.props, place: undefined }));
      expect(b).toBe(a);
    }
  });
  test('context: null renders no context slot; the focus slot is the board\'s first child', () => {
    const root = tree(full({ place: { context: null } }));
    const hasContext = walk(root).some((n) => n.type === 'i' && n.props.id === 'context');
    expect(hasContext).toBe(false);
    expect(walk(root).some((n) => n.type === 'i' && n.props.id === 'focus')).toBe(true);
  });
  test('result: null renders no result card', () => {
    const root = tree(full({ place: { result: null } }));
    expect(walk(root).some((n) => n.type === 'i' && n.props.id === 'result')).toBe(false);
  });
  test('a piece renders at its rect, receives its box, and enters on the entrance curve', () => {
    clock.frame = 149;
    let seen: MomentBox | undefined;
    const piece = { rect: { x: 0.1, y: 0.1, w: 0.2, h: 0.1 }, node: (b: MomentBox) => { seen = b; return createElement('i', { id: 'piece' }); } };
    const placement = momentPlacement('floating', 1280, 960, { pieces: [piece] });
    const root = tree(full({ place: { pieces: [piece] } }));
    const holder = walk(board(root)).find((n) => kids(n).some((k) => k.type === 'i' && k.props.id === 'piece'))!;
    const r = placement.pieces[0]!.rect;
    expect(style(holder)).toMatchObject({ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, opacity: 1 });
    expect(seen).toEqual({ w: r.w, h: r.h });
  });
  test('a piece is hidden before its enter share and at rest from the hold; default enter = the focus window', () => {
    expect(momentPieceEntrance(0, 150, false, undefined).opacity).toBe(0);
    expect(momentPieceEntrance(0.1 * 150 - 1, 150, false, undefined).opacity).toBe(0);
    expect(momentPieceEntrance(20, 150, false, undefined).opacity).toBeGreaterThan(0);
    expect(momentPieceEntrance(20, 150, false, 0.5).opacity).toBe(0);
    expect(momentPieceEntrance(120, 150, false, 0.5).opacity).toBe(1);
    expect(momentPieceEntrance(5, 150, true, 0.5)).toEqual({ opacity: 1, translateY: 0, scale: 1 });
    expect(MOMENT_TIMING.focus[0]).toBe(0.1);
  });
  test('a piece draws in the tree', () => {
    clock.frame = 149;
    const root = tree(full({ place: { pieces: [{ rect: { x: 0, y: 0, w: 0.2, h: 0.1 }, node: tag('piece') }] } }));
    expect(walk(root).some((n) => n.type === 'i' && n.props.id === 'piece')).toBe(true);
  });
});
