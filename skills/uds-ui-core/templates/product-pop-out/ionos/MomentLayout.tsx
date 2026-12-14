/**
 * IONOS large-format moment layouts (canvases larger than 512 px): the designer boards `765:6226` (floating elements)
 * and `765:6210` (main frame + highlighting element), plus the phone and the AI-prompt variants of the frame layout.
 * The layout owns the canvas, the virtual board and its scale (`momentPlacement`), the arrangement per canvas shape,
 * the z-order and every entrance; the caller only fills the slots. Each slot callback receives its box in board px.
 * Round 2: the natural cursor (`cursor`, `MomentCursor.tsx`) is drawn above every card. Task 9h: the focused card hugs
 * its content, centred on its slot, and what is attached to it (badge, result card, `focusOverlay`, cursor) follows its
 * real box; `focusOverlay` holds menus and lists, unclipped by the card. Task 9j: the slot is no maximum: a taller card
 * grows about its slot within the board less its margin (`momentFocusBand`).
 * Geometry is closed (no style/className/size passthrough); content is open; motion is frame-driven only.
 */
import type { CSSProperties, ReactNode } from 'react';
import { Easing, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { PromptWindow } from '../PromptWindow';
import { MomentCursor } from './MomentCursor';
import type { CursorPoint, CursorRest } from './momentCursorMotion';
import {
  MOMENT_SAFE_MARGIN, momentPlacement, momentStackReach, type MomentArrangement, type MomentKind, type MomentMovement,
  type MomentPlace, type MomentStackPin, type Rect,
} from './momentGeometry';
import { FOCUS_PADDING } from './FocusCard';
import { HEAD_ROW_BOTTOM, headRowShift } from './HeadRow';
import { resultNodeHeight } from './ResultCard';
import { contextNodeHeight } from './SubContentCard';
import { ENTRANCE } from './parts';
import { FocusLimit, MOMENT_WINDOW_INSET, MomentNeutral, MomentRowMotion, WindowInset, type RowMotion } from './windowInset';

/** The boards' navy: the canvas of every opaque IONOS large low render. */
export const MOMENT_CANVAS = '#0B2A63';

export type MomentBox = { w: number; h: number };
export type Entrance = { opacity: number; translateY: number; scale: number };
export type MomentEntrances = {
  context: Entrance; focus: Entrance; result: Entrance; badge: Entrance; prompt: Entrance;
  /** Share of the prompt text shown, 0..1. */
  typed: number;
};

/** Each entrance window as shares of the clip [from, to] (spec §5.3, §5.4). */
export const MOMENT_TIMING = {
  context: [0, 0.15],
  focus: [0.1, 0.25],
  badge: [0.18, 0.28],
  result: [0.6, 0.7],
  pill: [0, 0.11],
  typed: [0.1, 0.34],
  site: [0.4, 0.52],
} as const;
/** From 70 % of the clip every piece is at rest (the Hold); a still renders this frame. */
export const MOMENT_REST_FROM = 0.7;
/** `loop`: from 88 % the whole board fades out (the shared motion rule's exit curve), so the last frame is frame 0's
 *  empty canvas and a looping player never jump-cuts. */
export const MOMENT_LOOP_EXIT_FROM = 0.88;
const LOOP_EXIT = Easing.in(Easing.cubic);

/** Rise distances in board px. */
const FOCUS_RISE = 24;
const RESULT_RISE = 12;
const PILL_RISE = 60;
const SITE_RISE = 14;
const BADGE_FROM_SCALE = 0.6;
/** The focus card's landing, the only overshoot: out-back passes its rest once by 10 % of the rise (2.4 px of 24). */
const FOCUS_LAND = Easing.out(Easing.back(1.70158));

/** Shared by every result (frozen: a caller cannot change the next one). */
const REST: Entrance = Object.freeze({ opacity: 1, translateY: 0, scale: 1 });
const AT_REST: MomentEntrances = Object.freeze({ context: REST, focus: REST, result: REST, badge: REST, prompt: REST, typed: 1 });
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** 0 → 1 across a window of the clip, on `easing`. The ends are exact (the curves land an ulp off 0 and 1), so a
 *  piece is fully hidden before its window and exactly at rest after it. */
const progress = (frame: number, d: number, [from, to]: readonly [number, number], easing: (t: number) => number) => {
  const t = interpolate(frame, [from * d, to * d], [0, 1], clamp);
  return t <= 0 ? 0 : t >= 1 ? 1 : easing(t);
};
/** The entrance curve never overshoots: held inside [0, 1] against the same rounding. */
const entering = (frame: number, d: number, window: readonly [number, number]) =>
  Math.min(1, Math.max(0, progress(frame, d, window, ENTRANCE)));

/** Every entrance at `frame` of a `durationInFrames` clip. `still` (or any frame from 70 %) is the end frame. */
export function momentEntrance(layout: MomentKind, frame: number, durationInFrames: number, still = false): MomentEntrances {
  if (still || frame >= MOMENT_REST_FROM * durationInFrames) return AT_REST;
  const p = (w: readonly [number, number]) => entering(frame, durationInFrames, w);
  if (layout === 'prompt') {
    const pill = p(MOMENT_TIMING.pill);
    const site = p(MOMENT_TIMING.site);
    return {
      ...AT_REST,
      prompt: { opacity: pill, translateY: PILL_RISE * (1 - pill), scale: 1 },
      typed: progress(frame, durationInFrames, MOMENT_TIMING.typed, (t) => t),
      context: { opacity: site, translateY: SITE_RISE * (1 - site), scale: 1 },
    };
  }
  const badge = p(MOMENT_TIMING.badge);
  const result = p(MOMENT_TIMING.result);
  return {
    ...AT_REST,
    context: { opacity: p(MOMENT_TIMING.context), translateY: 0, scale: 1 },
    focus: {
      opacity: p(MOMENT_TIMING.focus),
      translateY: FOCUS_RISE * (1 - progress(frame, durationInFrames, MOMENT_TIMING.focus, FOCUS_LAND)),
      scale: 1,
    },
    badge: { opacity: badge, translateY: 0, scale: BADGE_FROM_SCALE + (1 - BADGE_FROM_SCALE) * badge },
    result: { opacity: result, translateY: RESULT_RISE * (1 - result), scale: 1 },
  };
}

/** A `place.pieces` tile's entrance: the focus card's window width starting at its `enter` share (default the focus
 *  band's), the shared entrance curve and the result card's rise; at rest on a still and from the hold. */
export function momentPieceEntrance(frame: number, durationInFrames: number, still: boolean, enter: number | undefined): Entrance {
  if (still || frame >= MOMENT_REST_FROM * durationInFrames) return REST;
  const from = Math.min(Math.max(enter ?? MOMENT_TIMING.focus[0], 0), MOMENT_REST_FROM - 0.15);
  const t = entering(frame, durationInFrames, [from, from + (MOMENT_TIMING.focus[1] - MOMENT_TIMING.focus[0])]);
  return { opacity: t, translateY: RESULT_RISE * (1 - t), scale: 1 };
}

/** The board's opacity on a looping render: 1 until `MOMENT_LOOP_EXIT_FROM`, then down to exactly 0 on the clip's last
 *  frame. `null` (no key at all) when it does not loop, or on a still (the end frame never fades). */
export function momentLoopExit(frame: number, durationInFrames: number, loop: boolean, still = false): number | null {
  if (!loop || still) return null;
  const end = durationInFrames - 1;
  const from = Math.min(MOMENT_LOOP_EXIT_FROM * durationInFrames, end - 1);
  if (frame <= from) return 1;
  if (frame >= end) return 0;
  return 1 - LOOP_EXIT(interpolate(frame, [from, end], [0, 1], clamp));
}

/** Task 12 (spec addendum 2026-12-14): the context row's cue, as shares of the clip: one soft pulse ring from its icon
 *  disc, where the moment starts. Its settle (the check badge on the disc) rides the result window (`MOMENT_TIMING`). */
export const MOMENT_ROW_CUE = [0.15, 0.35] as const;
const ROW_SETTLED: RowMotion = Object.freeze({ cue: 0, settle: 1 });
const ROW_QUIET: RowMotion = Object.freeze({ cue: 0, settle: 0 });
/** The movements whose context row never settles: `grow` (its context is the before figure: the focus moment does not
 *  handle it) and `protect` (its context holds the incoming change, whose verdict may be "blocked": a check would
 *  contradict it; controller ruling, Task 12 follow-up). Both keep the cue. */
export const MOMENT_ROW_NO_SETTLE: readonly MomentMovement[] = Object.freeze(['grow', 'protect']);

/** The context row's motion at `frame` (floating elements; `SubContentCard`'s `row` draws it): `cue` runs 0 → 1 across
 *  `MOMENT_ROW_CUE` and is 0 outside it (no ring); `settle` enters with the result window (60–70 %), on the entrance
 *  curve, and is 1 from the Hold and on a still, for every movement but `MOMENT_ROW_NO_SETTLE`'s, where it stays 0. */
export function momentRowMotion(frame: number, durationInFrames: number, still = false, movement?: MomentMovement): RowMotion {
  const settles = movement === undefined || !MOMENT_ROW_NO_SETTLE.includes(movement);
  if (still || frame >= MOMENT_REST_FROM * durationInFrames) return settles ? ROW_SETTLED : ROW_QUIET;
  const [from, to] = MOMENT_ROW_CUE;
  const t = (frame - from * durationInFrames) / ((to - from) * durationInFrames);
  return { cue: t > 0 && t < 1 ? t : 0, settle: settles ? entering(frame, durationInFrames, MOMENT_TIMING.result) : 0 };
}

/** An entrance as style: its opacity and its rise/scale. */
const entered = (entrance: Entrance): CSSProperties => ({
  opacity: entrance.opacity, transform: `translateY(${entrance.translateY}px) scale(${entrance.scale})`,
});
/** A slot wrapper's style: absolute at its board rect, the entrance on it; the content inside stays free. */
const slot = (rect: Rect, entrance: Entrance, zIndex: number): CSSProperties => ({
  position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, zIndex, ...entered(entrance),
});
/**
 * Task 9h H1: the focused card hugs its content in ONE box (the slot's width, the card's height). Everything attached to
 * the card lives in that box, in the card's own px, and follows its real box without measuring the DOM: the card (its
 * entrance), the result card off its lower-left edge, the badge on its top-right corner, the overlay over it, the cursor
 * on top.
 *
 * Task 9j J1: the card's height is its content's; the slot is its anchor, not its maximum. The focus band is the slot's
 * width × the band the card may fill (`momentFocusBand`), with no entrance of its own: a flex column of a spacer, the
 * hugging box and a spacer. The spacers' flex bases are the slot's distances to the band's top (`u`) and bottom (`d`),
 * so a card exactly the slot's height lands exactly on its slot. Both grow 1: a shorter card is centred on its slot
 * (exactly 9h's flex-centred slot box). Their shrink factors are each other's bases (d above, u below), so their scaled
 * shrink factors (factor × base) are equal and a taller card takes the same amount from each: it grows evenly about the
 * slot's centre. A spacer that reaches 0 is frozen there by the flexbox algorithm (its min-height) and the other gives
 * the rest, so the card slides along the band's edge and never leaves the band: its top is clamp(band top, slot's centred
 * top, band bottom − its height). The hugging box never shrinks and stops at the band's height, as `FocusCard` does:
 * the focus and overlay callbacks get the slot's design box (`b.h` = the slot's height, a composition's proportions stay
 * sane), and the band's height reaches `FocusCard` through the `FocusLimit` context, so only content taller than the whole
 * band clips (9j fix, controller ruling on concern 4).
 */
const focusArea = (r: Rect, band: MomentFocusBand): CSSProperties => ({
  position: 'absolute', left: r.x, top: band.top, width: r.w, height: band.bottom - band.top, zIndex: 2,
  display: 'flex', flexDirection: 'column',
});
/** The spacers: grow 1, shrink by `shrink`, `basis` px tall (no content). With a slot that touches the band's edge (a
 *  basis of 0) the scaled factors cannot match, so both shrink 1 and the other spacer gives everything. */
const spacer = (basis: number, shrink: number): CSSProperties => ({ flexGrow: 1, flexShrink: shrink, flexBasis: basis, minHeight: 0 });
const hugging = (r: Rect, band: MomentFocusBand): CSSProperties => ({
  position: 'relative', width: r.w, maxHeight: band.bottom - band.top, flexShrink: 0,
});
/** A piece attached to the card: absolute in the card's px (`at`), its own entrance. */
const attached = (at: CSSProperties, entrance: Entrance, zIndex: number): CSSProperties => ({
  position: 'absolute', ...at, zIndex, ...entered(entrance),
});
/**
 * Task 17 (spec Addendum C): a stacked context card (a movement on a wide or slim canvas) is pinned to the focused card's
 * REAL box, under it (z 1 < the card's 2), in the hugging box: the edge its side rides follows the card's real edge, so
 * the stack and the centred group hold for any card height (the card hugs its content, centred on its slot). `upper`:
 * its top at its offset from the card's top; `lower`: its bottom at its offset from the card's bottom; `middle`: its
 * centre at its offset from the card's centre; `above`: its bottom `MOMENT_STACK_UNDER` under the card's top. Its height
 * is its content's (a `SubContentCard` hugs), so its row is never under the card whatever its title's lines.
 */
const pinned = ({ at, context: c }: MomentStackPin, f: Rect, entrance: Entrance): CSSProperties => {
  const rise = `translateY(${entrance.translateY}px) scale(${entrance.scale})`;
  const base: CSSProperties = { position: 'absolute', left: c.x - f.x, width: c.w, zIndex: 1, opacity: entrance.opacity, transform: rise };
  if (at === 'upper') return { ...base, top: c.y - f.y };
  if (at === 'lower') return { ...base, bottom: f.y + f.h - (c.y + c.h) };
  if (at === 'middle') return { ...base, top: `calc(50% + ${c.y + c.h / 2 - (f.y + f.h / 2)}px)`, transform: `translateY(-50%) ${rise}` };
  return { ...base, bottom: `calc(100% - ${c.y + c.h - f.y}px)` };
};

const box = (r: Rect): MomentBox => ({ w: r.w, h: r.h });
/** The cursor's layer is the hugging box: the card's top-left is its origin. */
const CARD_ORIGIN = Object.freeze({ x: 0, y: 0 });
/** The result card's top relative to the card's real bottom edge: the arrangement's (−23/−24 on the boards), but never
 *  higher than the card's padding (FocusCard's 20), so on a hugging card it overlaps the padding, never the content
 *  (Task 9h, controller ruling on concern 1). */
const resultOverlap = (f: Rect, r: Rect) => Math.max(r.y - (f.y + f.h), -FOCUS_PADDING);

/** The board px the focused card's own box may fill (its top and bottom edges). */
export type MomentFocusBand = { top: number; bottom: number };
/**
 * Task 9j J1: the band the focused card may fill: the board less its outer margin (`MOMENT_SAFE_MARGIN`), less the
 * badge's overhang above the card (the table's 20 px) when the badge is drawn and the result card's hang below it (its
 * height less its overlap of the card) when the result card is drawn, so both stay inside the margin too. The table's
 * slot lies inside it in every arrangement (tested). Task 17: with a stacked context (`stack`, pinned to the card's edge)
 * also its reach past the card's top or bottom edge (`momentStackReach`), so a taller card never pushes it off the board.
 */
export function momentFocusBand(
  a: Pick<MomentArrangement, 'board' | 'focus' | 'result' | 'badge'>, drawn: { badge: boolean; result: boolean }, stack?: MomentStackPin,
): MomentFocusBand {
  const f = a.focus!;
  const reach = stack ? momentStackReach(stack, f) : { above: 0, below: 0 };
  const above = Math.max(drawn.badge && a.badge ? f.y - a.badge.y : 0, reach.above);
  const below = Math.max(drawn.result && a.result ? a.result.h + resultOverlap(f, a.result) : 0, reach.below);
  return { top: MOMENT_SAFE_MARGIN + above, bottom: a.board.h - MOMENT_SAFE_MARGIN - below };
}

/** The first `share` of the text, by characters (a pair outside the BMP is never split). */
const typedText = (text: string, share: number) => {
  const chars = Array.from(text);
  return chars.slice(0, Math.round(share * chars.length)).join('');
};

export function MomentLayout({
  layout, context, focus, focusOverlay, result, prompt, marker, badgeSrc, transparent = false, still = false, loop = false,
  cursor, place, movement,
}: {
  layout: MomentKind;
  context: (box: MomentBox) => ReactNode;
  /** The focused card (a `FocusCard`): its box is the slot's (width × height); the card fits its content, centred on its
   *  slot, and a taller card grows past it within the band (`FocusCard` reads the band's height from `FocusLimit`). */
  focus?: (box: MomentBox) => ReactNode;
  /** Drawn over the focused card in its px (top-left = the card's; the box: the slot's width × height), NOT clipped by
   *  it, with its entrance, above it and below the cursor: a `MenuList` (menu, select options, suggestions) placed at its field's or
   *  button's edge, free to pass the card's edge (inside the board). Needs a `focus`; ignored on `prompt`. */
  focusOverlay?: (box: MomentBox) => ReactNode;
  result?: (box: MomentBox) => ReactNode;
  /** `layout="prompt"` only: the request the pill types. */
  prompt?: { text: string };
  /** `'badge'` draws the catalog ai-badge (`badgeSrc`) on the focus card's top-right corner. Ignored on `prompt`. */
  marker: 'badge' | 'none';
  badgeSrc?: string;
  transparent?: boolean;
  still?: boolean;
  /** A looping render: the board fades out over the clip's last 12 % (`momentLoopExit`). Ignored on a still. */
  loop?: boolean;
  /** The natural cursor: points in the focused card's board px (`at` = the clip fraction the tip arrives, `act` =
   *  `click`, or `down` then `up` for a drag); `src` = `staticFile('cursor.png')` when listed (else the plain arrow);
   *  `size` in board px (24); `carry` = the dragged element; `rest` = where the tip rests after the last action (card
   *  px; default: a short drift off the control). Needs a `focus`; ignored on `prompt`. */
  /** A movement's placement override (fractions of the safe area, `momentPlacement`): absent keys keep the arrangement's;
   *  `context: null` / `result: null` drop that card; `pieces` are extra floating tiles above the cards. Ignored on `prompt`. */
  place?: MomentPlace;
  /** The brief's movement (final review I1a): its default arrangement of the floating layout (`MOMENT_MOVEMENT_PLACE`);
   *  `place` overrides it key by key. Ignored on frame, phone and prompt, and for `act`. */
  movement?: MomentMovement;
  cursor?: { points: readonly CursorPoint[]; src?: string; size?: number; carry?: ReactNode; rest?: CursorRest };
}) {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isPrompt = layout === 'prompt';
  const placeArgs = [layout, width, height, isPrompt ? undefined : place, isPrompt ? undefined : movement] as const;
  const first = momentPlacement(...placeArgs);
  // Task 14 fix round 1 (F4): a ResultCard whose title or subtitle takes two lines is taller than the slot's 54; the band
  // reserves its real height below the focused card (the same estimate the card wraps by), so it stays inside the board.
  const resultFor = (r: Rect | undefined) => (!isPrompt && focus && r && result ? result(box(r)) : null);
  const firstResultNode = resultFor(first.arrangement.result);
  const firstResultH = Math.max(first.arrangement.result?.h ?? 0, resultNodeHeight(firstResultNode) ?? 0);
  // Task 17: a centred group (a movement on a wide or slim canvas) is centred as drawn: with the result card's real
  // height (or without it when none is drawn) and the stacked context card's (their widths are the stack's, so the
  // estimates hold)
  const firstContextH = first.stack ? contextNodeHeight(context(box(first.stack.context))) : undefined;
  // fix round 1 (I1): gather's items start below the lowest the head row reaches, its pill's own line included
  const firstFocus = first.centred && focus && first.arrangement.focus ? first.arrangement.focus : undefined;
  const firstHead = firstFocus && focus && first.pieces.length ? headRowShift(focus(box(firstFocus)), firstFocus.w) : 0;
  const { arrangement: a, context: contextRect, pieces, scale, offsetX, offsetY, stack } = first.centred
    ? momentPlacement(...placeArgs, {
      result: firstResultNode ? firstResultH : 0, badge: !!(marker === 'badge' && badgeSrc), head: firstHead,
      ...(firstContextH === undefined ? {} : { context: firstContextH }),
    })
    : first;
  const resultNode = first.centred ? resultFor(a.result) : firstResultNode;
  const resultH = Math.max(a.result?.h ?? 0, resultNodeHeight(resultNode) ?? 0);
  const e = momentEntrance(layout, frame, durationInFrames, still);
  const exit = momentLoopExit(frame, durationInFrames, loop, still);
  const withResult = !!(a.result && result);
  const withBadge = !!(a.badge && marker === 'badge' && badgeSrc);
  const f = !isPrompt && focus ? a.focus : undefined;
  // the stacked context rides the card (pinned in its hugging box); without a focused card it stays on the board
  const pin = f && stack ? stack : undefined;
  const band = f ? momentFocusBand(a.result && resultH > a.result.h ? { ...a, result: { ...a.result, h: resultH } } : a, { badge: withBadge, result: withResult }, pin) : undefined;
  // A slot reaching past the band (a movement's arrangement or `place`; a table slot never does): its part inside it.
  const s = f && band && (f.y < band.top || f.y + f.h > band.bottom)
    ? { y: Math.max(f.y, band.top), h: Math.max(0, Math.min(f.y + f.h, band.bottom) - Math.max(f.y, band.top)) }
    : f;
  // the slot's distances to the band's edges: the spacers' bases (each the other's shrink factor; 1 and 1 at an edge)
  const u = s && band ? s.y - band.top : 0;
  const d = s && band ? band.bottom - (s.y + s.h) : 0;
  const [shrinkAbove, shrinkBelow] = u > 0 && d > 0 ? [d, u] : [1, 1];
  const focusMax = band ? band.bottom - band.top : undefined;
  // Task 14: the focused card's head row may put its pill on its own line (HeadRow); the block below it moves down by
  // `shift`, so do the cursor's points and rest below the head row and the overlay (all in the card's px, written against
  // the block's 68 px top). The same estimate decides both, so they move together.
  const focusNode = f && focus ? focus(box(f)) : null;
  const shift = f ? headRowShift(focusNode, f.w) : 0;
  const below = <P extends { y: number }>(p: P): P => (p.y >= HEAD_ROW_BOTTOM ? { ...p, y: p.y + shift } : p);
  const points = cursor && shift ? cursor.points.map(below) : cursor?.points;
  const rest = cursor?.rest && shift ? below(cursor.rest) : cursor?.rest;
  const contextBody = contextRect ? (
    <WindowInset.Provider value={MOMENT_WINDOW_INSET}>
      <MomentNeutral.Provider value>
        <MomentRowMotion.Provider value={layout === 'floating' ? momentRowMotion(frame, durationInFrames, still, movement) : undefined}>
          {context(box(contextRect))}
        </MomentRowMotion.Provider>
      </MomentNeutral.Provider>
    </WindowInset.Provider>
  ) : null;
  return (
    <div style={{
      position: 'absolute', left: 0, top: 0, width, height, background: transparent ? 'transparent' : MOMENT_CANVAS,
    }}>
      {/* The pieces are light-scheme pieces: the board stays in the IONOS light scheme on a dark request too (a scheme
          attribute without data-brand resolves nothing). */}
      <div data-brand="ionos" data-color-scheme="light" style={{
        position: 'absolute', left: offsetX, top: offsetY, width: a.board.w, height: a.board.h,
        transform: `scale(${scale})`, transformOrigin: '0 0', ...(exit === null ? {} : { opacity: exit }),
      }}>
        {/* A BrowserWindow or plain AppWindow in the context slot insets its content by itself (T12 F7); a window's
            placeholders there are neutral grey (Task 9j fix, `MomentNeutral`); on floating elements a SubContentCard
            row there runs its cue and settle (Task 12, `MomentRowMotion`). A stacked context (Task 17) is drawn in the
            focused card's box instead, pinned to its edge (below). */}
        {contextRect && !pin ? <div style={slot(contextRect, e.context, 1)}>{contextBody}</div> : null}
        {f && band && focusMax !== undefined && focus ? (
          <div style={focusArea(f, band)}>
            <div style={spacer(u, shrinkAbove)} />
            <div style={hugging(f, band)}>
              {pin ? <div style={pinned(pin, f, e.context)}>{contextBody}</div> : null}
              <div style={{ position: 'relative', zIndex: 2, ...entered(e.focus) }}>
                <FocusLimit.Provider value={focusMax}>{focusNode}</FocusLimit.Provider>
              </div>
              {/* The result card overlaps the card's real lower edge (the arrangement's horizontal offset; its overlap capped
                  at the card's padding, so it never covers content) and the badge sits on its real top-right corner:
                  neither without the card. */}
              {withResult && a.result ? (
                <div style={attached({
                  left: a.result.x - f.x, bottom: -(resultH + resultOverlap(f, a.result)),
                  width: a.result.w, height: resultH,
                }, e.result, 3)}>{resultNode}</div>
              ) : null}
              {withBadge && a.badge ? (
                <div style={attached({
                  left: a.badge.x - f.x, top: a.badge.y - f.y, width: a.badge.w, height: a.badge.h,
                }, e.badge, 4)}>
                  {/* maxWidth/maxHeight 'none': the template CSS's `img { max-width: 100% }` would squash it (BadgeSlot). */}
                  <Img src={badgeSrc} style={{
                    position: 'absolute', left: 0, top: 0, width: a.badge.w, height: a.badge.h, maxWidth: 'none', maxHeight: 'none',
                  }} />
                </div>
              ) : null}
              {/* H2: menus, option and suggestion lists over the card, outside its clip (they may pass its edge), with the
                  card's entrance; above the card, the result and the badge, below the cursor. */}
              {focusOverlay ? (
                <div style={attached({ left: 0, top: shift, width: f.w, height: f.h }, e.focus, 5)}>
                  {focusOverlay(box(f))}
                </div>
              ) : null}
              {/* The cursor closes the box (above every card, inside the loop's fade), in the card's px. Its clamp takes
                  the card's whole range (Task 9j J1): its top lies anywhere from the band's top (a card as tall as the
                  band) to its slot's middle (an empty card), and its height is at most the band's. With a result card it
                  learns the result's horizontal extent, so its rest keeps off the outcome's title. */}
              {cursor && points ? (
                <MomentCursor points={points} src={cursor.src} size={cursor.size} carry={cursor.carry}
                  focus={{ x: f.x, y: band.top, w: f.w, h: focusMax, slack: s!.y + s!.h / 2 - band.top }}
                  origin={CARD_ORIGIN} board={a.board} enter={e.focus} still={still}
                  {...(withResult && a.result ? { result: { x: a.result.x - f.x, w: a.result.w } } : {})}
                  {...(rest ? { rest } : {})} />
              ) : null}
            </div>
            <div style={spacer(d, shrinkBelow)} />
          </div>
        ) : null}
        {pieces.length ? pieces.map((p, i) => (
          <div key={i} style={slot(p.rect, momentPieceEntrance(frame, durationInFrames, still, p.enter), 6)}>{p.node(box(p.rect))}</div>
        )) : null}
        {isPrompt && a.prompt && prompt ? (
          // Board-sized, so the window's own left/bottom resolve against the board (it positions itself).
          <div style={slot({ x: 0, y: 0, w: a.board.w, h: a.board.h }, e.prompt, 5)}>
            <PromptWindow variant="prompt-simple" brand="ionos" promptText={typedText(prompt.text, e.typed)}
              width={a.prompt.width} left={a.prompt.left} bottom={a.prompt.bottom} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
