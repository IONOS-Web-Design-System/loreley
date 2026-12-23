/**
 * Task 6c (2026-12-18, user: "reduce the app window size in large format, for more compacter and details"): the compact
 * app window of an IONOS large board, as approved in the template gallery, and the highlight on one of its corners.
 *
 * `compactFrame(W, H, size, highlight?)` is the geometry: M is 47 % of the canvas width (440 px high on 1280×720, 380 on
 * 1280×549, the whole window visible), S 38 % (380 / 340). The height follows the canvas height on the line through those
 * two approved points; a square or tall canvas keeps the window at least 560 (M) / 480 (S) wide and never much taller than
 * wide. With a highlight it straddles the named corner: 62 % (M) / 55 % (S) of its width outside the window, `inside` of
 * its height inside (default half on M, 38 % on S), and the window and the card are centred as one group with 6 % of the
 * height kept clear; on a narrow canvas both are kept on the canvas (the card overlaps the window more).
 *
 * `<CompactFrame>` is the caller's wrapper: it reads the composition's size, places the layout (a render prop that gets
 * the window's width and height) and the highlight, and enters them: the window fades in and rises 16 px over the first
 * 15 frames, the highlight fades in and slides 36 px in from its side at 18 → 32 % of the clip. The layout positions
 * nothing itself: its `width` / `height` are the window's.
 */
import { createContext, isValidElement, useContext, type ReactNode } from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ENTRANCE } from './layoutKit';

export type FrameSize = 'M' | 'S';
export type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export const COMPACT_CORNERS: readonly Corner[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
export type CompactRect = { x: number; y: number; w: number; h: number };
export type CompactHighlight = { width: number; height: number; corner?: Corner; inside?: number };
export type CompactFrameGeometry = {
  /** The window's box on the canvas. */
  frame: CompactRect;
  /** Each corner of the window: where a highlight is anchored. */
  anchors: Record<Corner, { x: number; y: number }>;
  /** The highlight's top-left, when its size was given. */
  highlight?: { x: number; y: number };
};

/** Per size: the share of the canvas width, the floor on a square or tall canvas, the height on 1280×549 and its slope
 *  per canvas px (through the approved 440 / 380 and 380 / 340), the card's share outside and inside the window. */
const SIZES = {
  M: { share: 0.47, minW: 560, h549: 380, slope: 60 / 171, out: 0.62, inside: 0.5 },
  S: { share: 0.38, minW: 480, h549: 340, slope: 40 / 171, out: 0.55, inside: 0.38 },
} as const;

const clampTo = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));

export function compactFrame(canvasW: number, canvasH: number, size: FrameSize = 'M', highlight?: CompactHighlight): CompactFrameGeometry {
  const s = SIZES[size];
  const my = Math.round(0.06 * canvasH);
  const mx = Math.round(0.04 * canvasW);
  const w = Math.round(Math.min(canvasW - 2 * mx, Math.max(s.share * canvasW, s.minW)));
  const h = Math.round(Math.min(s.h549 + (canvasH - 549) * s.slope, 1.1 * w, canvasH - 2 * my));
  let x: number;
  let y: number;
  let hl: { x: number; y: number } | undefined;
  if (!highlight) {
    x = Math.round((canvasW - w) / 2);
    y = Math.round((canvasH - h) / 2);
  } else {
    const corner = highlight.corner ?? 'bottom-left';
    const left = corner.endsWith('left');
    const top = corner.startsWith('top');
    const share = highlight.inside ?? s.inside;
    const out = Math.round(s.out * highlight.width);
    const ins = Math.round(share * highlight.height);
    // the group: the window plus the card's part past the window's side and its top or bottom edge
    const gy = Math.max(my, Math.round((canvasH - (h + (1 - share) * highlight.height)) / 2));
    x = Math.round((canvasW - (w + out)) / 2 + (left ? out : 0));
    y = top ? gy + (highlight.height - ins) : gy;
    x = clampTo(x, mx, canvasW - mx - w);
    y = clampTo(y, my, canvasH - my - h);
    const hx = left ? x - out : x + w - (highlight.width - out);
    const hy = top ? y - (highlight.height - ins) : y + h - ins;
    hl = { x: clampTo(hx, mx, canvasW - mx - highlight.width), y: clampTo(hy, my, canvasH - my - highlight.height) };
  }
  return {
    frame: { x, y, w, h },
    anchors: {
      'top-left': { x, y }, 'top-right': { x: x + w, y }, 'bottom-left': { x, y: y + h }, 'bottom-right': { x: x + w, y: y + h },
    },
    ...(hl ? { highlight: hl } : {}),
  };
}

export type CompactFrameProps = {
  /** M or S, for a busy board. Without it the layout's own default: S for the Console on a canvas under 600 px high,
   *  M for everything else (Task 6g). */
  size?: FrameSize;
  /** The window's corner the highlight straddles; each layout has its own (README). Default bottom-left. */
  corner?: Corner;
  /** The floating highlight: the card and its size, `inside` its share inside the window. A shipped card (and the mobile
   *  page) states its own box as drawn (Task 6g): `width` / `height` are read only for a card built by hand. */
  highlight?: { node: ReactNode; width: number; height: number; inside?: number };
  /** The layout at the window's size. */
  children: (width: number, height: number) => ReactNode;
};

/**
 * Task 6g: what a layout or a card says about itself, read from the element `children` returns or the highlight's node
 * (a component static, so codegen states neither): a layout's default window size for the canvas (`compactSize`, the
 * Console's: S under 600 px high) and a card's box as drawn (`box(props)`, the cards' and the mobile page's). Pure: from
 * the element's type and props, never a measurement.
 */
export type CompactSized = { compactSize?: (canvasW: number, canvasH: number) => FrameSize };
export type CardBoxed = {
  /** Task 7b: `canvas` is the composition's size (a photo card's media block is shorter on a short canvas) */
  box?: (props: never, canvas?: { width: number; height: number }) => { width: number; height: number };
  /** how far the card draws past its box's left edge (the mobile page's pill), for `HighlightZone` */
  reach?: (props: never) => { left: number };
};

/**
 * Task 6g: where the highlight lies over the window, in the window's px (its box, widened by what it draws past its left
 * edge), so a layout can keep its key words clear of it: the customer's page (`ShellPage`) keeps its headline and call to
 * action left of the mobile page. None outside `CompactFrame`, or without a highlight.
 */
export type Zone = { x: number; y: number; w: number; h: number };
const HighlightZoneContext = createContext<Zone | null>(null);
export const useHighlightZone = () => useContext(HighlightZoneContext);
const staticOf = <K extends 'compactSize' | 'box' | 'reach'>(node: ReactNode, key: K): (CompactSized & CardBoxed)[K] | undefined =>
  (isValidElement(node) && (typeof node.type === 'function' || typeof node.type === 'object')
    ? (node.type as CompactSized & CardBoxed)[key] : undefined);

/** The highlight's box: the shipped card's own (Task 7b: on `canvas`, the composition's), else the given one. */
export function highlightBox(highlight: { node: ReactNode; width: number; height: number }, canvas?: { width: number; height: number }): { width: number; height: number } {
  const box = staticOf(highlight.node, 'box');
  return box && isValidElement(highlight.node) ? box(highlight.node.props as never, canvas) : { width: highlight.width, height: highlight.height };
}

const HOLD = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export function CompactFrame({ size, corner = 'bottom-left', highlight, children }: CompactFrameProps) {
  const frame = useCurrentFrame();
  const { width: W, height: H, durationInFrames: d } = useVideoConfig();
  const own = highlight ? highlightBox(highlight, { width: W, height: H }) : undefined;
  const geometry = (s: FrameSize) => compactFrame(W, H, s, highlight && own ? { width: own.width, height: own.height, corner, ...(highlight.inside !== undefined ? { inside: highlight.inside } : {}) } : undefined);
  // the layout's default size: read from the element the layout's render prop returns at M (a pure call: it builds
  // elements), and asked again at that size when it is another
  let g = geometry(size ?? 'M');
  let layout = children(g.frame.w, g.frame.h);
  if (size === undefined) {
    const s = staticOf(layout, 'compactSize')?.(W, H) ?? 'M';
    if (s !== 'M') { g = geometry(s); layout = children(g.frame.w, g.frame.h); }
  }
  const reach = highlight && isValidElement(highlight.node) ? staticOf(highlight.node, 'reach')?.(highlight.node.props as never).left ?? 0 : 0;
  const zone: Zone | null = own && g.highlight
    ? { x: g.highlight.x - g.frame.x - reach, y: g.highlight.y - g.frame.y, w: own.width + reach, h: own.height } : null;
  // a one-frame clip is the rest; the window over the first 15 frames, the highlight at 18 → 32 % of the clip
  const win = d <= 1 ? 1 : interpolate(frame, [0, Math.min(15, d - 1)], [0, 1], { easing: ENTRANCE, ...HOLD });
  const hl = d <= 1 ? 1 : interpolate(frame, [0.18 * (d - 1), 0.32 * (d - 1)], [0, 1], { easing: ENTRANCE, ...HOLD });
  const from = corner.endsWith('left') ? -36 : 36;
  return (
    <>
      <div data-compact-window="" style={{
        position: 'absolute', left: g.frame.x, top: g.frame.y, width: g.frame.w, height: g.frame.h, opacity: win,
        transform: `translateY(${(1 - win) * 16}px)`,
      }}><HighlightZoneContext.Provider value={zone}>{layout}</HighlightZoneContext.Provider></div>
      {highlight && own && g.highlight ? (
        <div data-compact-highlight="" style={{
          position: 'absolute', left: g.highlight.x, top: g.highlight.y, width: own.width, opacity: hl,
          transform: `translateX(${(1 - hl) * from}px)`,
        }}>{highlight.node}</div>
      ) : null}
    </>
  );
}
