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
      expect(p.context).toBe(p.arrangement.context);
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
