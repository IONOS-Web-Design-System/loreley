/**
 * IONOS large-format MomentLayout geometry (pure data, no React): the approved designer arrangements per
 * layout kind and canvas-shape family, in board px (top-left positions), plus the fit-and-centre placement.
 * phone/board, phone/landscape, phone/tall and prompt/board are extrapolated, not from an approved mockup (phone/tall:
 * a 360-high phone centred on the 400×600 board with the card over its lower part, user-approved 2026-12-08).
 */

export type MomentKind = 'floating' | 'frame' | 'phone' | 'prompt';
export type MomentFamily = 'board' | 'landscape' | 'fourThree' | 'square' | 'tall';
export type Rect = { x: number; y: number; w: number; h: number };
export type MomentArrangement = {
  board: { w: number; h: number };
  context: Rect;
  focus?: Rect;
  result?: Rect;
  badge?: Rect;
  prompt?: { left: number; bottom: number; width: number };
};

/** Phone box width = round(height * PHONE_ASPECT). */
export const PHONE_ASPECT = 0.49;

/** Task 9j J1: the board's outer margin (board px). The approved table defines none, so 16 (every slot, its badge and its
 *  result card sit at least this far inside the board: the tightest is frame/board's badge at y 20). MomentLayout keeps a
 *  focused card that grows past its slot inside the board less this margin. */
export const MOMENT_SAFE_MARGIN = 16;

/** Task 12 fix round 1 (e2e mv-p14b-ionos-b0eb13e3: the ai-badge and the AI glow over the context card's cue): the clear
 *  margin, board px, around the focused card's badge and around the card itself for its glow. `IONOS_AI_GLOW` is a 16 px
 *  blur plus a 64 px blur spread 8: 24 px out only the outer blur's faint tail is left (under ~17 %). Every movement
 *  preset keeps the context card out of the badge's box grown by it, and the context row's cue (its disc and ring) out of
 *  the focused card grown by it (`momentClearance.test.ts`). */
export const MOMENT_GLOW_MARGIN = 24;

const FAMILIES: MomentFamily[] = ['board', 'landscape', 'fourThree', 'square', 'tall'];

const badgeOf = (f: Rect): Rect => ({ x: f.x + f.w - 20, y: f.y - 20, w: 40, h: 40 });

type Pt = [number, number];
type Board = [number, number];

function floating(board: Board, c: Pt, f: Pt, r: Pt): MomentArrangement {
  const focus = { x: f[0], y: f[1], w: 300, h: 150 };
  return {
    board: { w: board[0], h: board[1] },
    context: { x: c[0], y: c[1], w: 220, h: 92 },
    focus,
    result: { x: r[0], y: r[1], w: 272, h: 54 },
    badge: badgeOf(focus),
  };
}

function frame(board: Board, c: Pt, f: Pt): MomentArrangement {
  const focus = { x: f[0], y: f[1], w: 335, h: 206 };
  return {
    board: { w: board[0], h: board[1] },
    context: { x: c[0], y: c[1], w: 240, h: 174 },
    focus,
    badge: badgeOf(focus),
  };
}

function phone(board: Board, c: Pt, h: number, f: Pt): MomentArrangement {
  const focus = { x: f[0], y: f[1], w: 300, h: 150 };
  return {
    board: { w: board[0], h: board[1] },
    context: { x: c[0], y: c[1], w: Math.round(h * PHONE_ASPECT), h },
    focus,
    badge: badgeOf(focus),
  };
}

/** The mockup pill is 56 high at any width; the real prompt-simple is `width * 56 / 440` (PromptWindow derives it).
 *  `top` is the mockup pill's top, so the real pill is centred on the mockup pill's centre line (top + 28):
 *  bottom = board.h - top - 28 - pillHeight / 2, unrounded. */
function prompt(board: Board, c: Pt, left: number, top: number, width: number): MomentArrangement {
  return {
    board: { w: board[0], h: board[1] },
    context: { x: c[0], y: c[1], w: 335, h: 230 },
    prompt: { left, bottom: board[1] - top - 28 - (width * 56) / 440 / 2, width },
  };
}

export const MOMENT_ARRANGEMENTS: Record<MomentKind, Record<MomentFamily, MomentArrangement>> = {
  floating: {
    board: floating([618, 285], [51, 36], [255, 64], [92, 191]),
    landscape: floating([618, 348], [51, 68], [255, 96], [92, 223]),
    fourThree: floating([480, 360], [25, 60], [135, 120], [45, 246]),
    square: floating([480, 467], [30, 113], [140, 173], [50, 299]),
    tall: floating([400, 600], [25, 170], [55, 250], [25, 377]),
  },
  frame: {
    board: frame([618, 285], [35, 55], [247, 40]),
    landscape: frame([618, 348], [35, 96], [247, 81]),
    fourThree: frame([540, 405], [25, 54], [160, 144]),
    square: frame([480, 467], [25, 70], [100, 190]),
    tall: frame([400, 600], [20, 132], [30, 262]),
  },
  phone: {
    board: phone([618, 285], [110, 18], 250, [215, 80]),
    landscape: phone([618, 348], [110, 24], 300, [220, 120]),
    fourThree: phone([540, 405], [70, 45], 315, [185, 150]),
    square: phone([480, 467], [45, 70], 320, [145, 190]),
    // T12 fix round 1, U1 (user-approved): a 360-high phone centred on the board, the card over its lower part.
    tall: phone([400, 600], [112, 117], 360, [50, 333]),
  },
  prompt: {
    board: prompt([618, 285], [240, 20], 60, 200, 360),
    landscape: prompt([618, 348], [230, 56], 60, 236, 360),
    fourThree: prompt([540, 405], [150, 70], 40, 275, 330),
    square: prompt([480, 467], [110, 103], 30, 308, 320),
    tall: prompt([400, 600], [40, 172], 25, 372, 330),
  },
};

export function momentFamily(w: number, h: number): MomentFamily {
  const r = w / h;
  if (r >= 1.9) return 'board';
  if (r >= 1.6) return 'landscape';
  if (r >= 1.15) return 'fourThree';
  if (r >= 0.8) return 'square';
  return 'tall';
}

/** A placement in fractions (0-1) of the safe area: the canvas less `MOMENT_SAFE_MARGIN` (at the board's scale) on every
 *  side. `h` absent: the table's height for that card (a piece: half its width). On `place.result` only `x`, `w` and `h`
 *  count: the result card's vertical position follows the focused card's real bottom edge, so its `y` is ignored. */
export type MomentRect = { x: number; y: number; w: number; h?: number };
/** An extra floating tile: its rect, what it draws (given its box in board px) and the clip share it enters at (default:
 *  the focused card's, `MOMENT_TIMING.focus[0]`). */
export type MomentPiece = { rect: MomentRect; node: (b: { w: number; h: number }) => import('react').ReactNode; enter?: number };
/** A movement's override of the arrangement; absent keys keep the table's; `null` drops that card. */
export type MomentPlace = {
  focus?: MomentRect; context?: MomentRect | null; result?: MomentRect | null; pieces?: readonly MomentPiece[];
};
/** The arrangement `momentPlacement` returns: the table's shape, but with no `context` box when the context is dropped. */
export type PlacedArrangement = Omit<MomentArrangement, 'context'> & { context?: Rect };
export type PlacedPiece = { rect: Rect; node: MomentPiece['node']; enter?: number };

/** The canvas floor for an overridden focus box: width share of the canvas (board, landscape, fourThree, square) or, on
 *  tall canvases, height share. The card still hugs its content inside the box (the floor sets the slot, not a stretch). */
export const MOMENT_FLOOR_WIDTH = 0.4;
export const MOMENT_FLOOR_HEIGHT = 0.45;

/** The twelve illustration movements, in the order of `uds-wireframe/rules/shared/movements.md` (its ids). */
export const MOMENT_MOVEMENTS = ['answer', 'find', 'write', 'set-up', 'spot', 'suggest', 'connect', 'gather', 'build', 'protect', 'grow', 'act'] as const;
export type MomentMovement = typeof MOMENT_MOVEMENTS[number];
/** A movement's default arrangement (no pieces): the focus and context rects with their height, and the result card's
 *  `x` and `w` (it hangs off the card; it is drawn only when the composition passes `result`). */
export type MomentPreset = {
  focus: Required<MomentRect>; context: Required<MomentRect> | null; result: { x: number; w: number };
  /** A tall canvas's own arrangement where the transposed one would not read (a stack that must stay a stack), or
   *  (Task 12 fix round 1) where the transposed context would reach under the focused card's badge. */
  tall?: { focus: Required<MomentRect>; context: Required<MomentRect> | null };
  /** Task 15 fix round 1: a 4:3 or square canvas's own focus (the fourThree and square families, a 448 px safe width),
   *  where the wide canvases' share leaves the card too narrow for what it holds (set-up: a 28-character typed value). */
  square?: { focus: Required<MomentRect> };
};
/**
 * Illustration movements (final review I1a): each movement's default arrangement of the floating-elements layout, in
 * fractions of the safe area of a wide canvas (board, landscape, fourThree, square); a tall canvas takes it transposed
 * (x <-> y, w <-> h) and keeps the table's result. `null` (act): the board's own arrangement. An explicit `place` overrides
 * it key by key; the composition adds `pieces` (gather's items) through `place`. Frame, phone and prompt keep their
 * boards: the window or the phone is the named product.
 */
export const MOMENT_MOVEMENT_PLACE: Record<MomentMovement, MomentPreset | null> = {
  // the chat card on the right, the channel it arrives on low left
  // (tall, Task 12 fix round 1: the transposed context, 0.36 high, reached under the badge; 0.26 holds the row)
  answer: {
    focus: { x: 0.44, y: 0.02, w: 0.54, h: 0.96 }, context: { x: 0.02, y: 0.56, w: 0.36, h: 0.4 }, result: { x: 0.44, w: 0.46 },
    tall: { focus: { x: 0.02, y: 0.44, w: 0.96, h: 0.54 }, context: { x: 0.4, y: 0.02, w: 0.6, h: 0.26 } },
  },
  // one wide search card: the field over the rows it narrows; no context
  find: { focus: { x: 0.12, y: 0.02, w: 0.76, h: 0.96 }, context: null, result: { x: 0.16, w: 0.44 } },
  // the draft card large on the left, what it answers top right; Task 12 fix round 1 (e2e mv-p14b-ionos-b0eb13e3: the
  // badge and the AI glow over the context's cue): the card 0.58 -> 0.5 wide and the context from 0.6 to 0.62 (to the
  // safe area's edge, its width kept), so the badge and its glow margin end before the context card; tall: the stack the
  // transposition gave before (the context 0.36 high, its cue clear of the card's glow); Task 14 fix round 1 (F5): the tall
  // context lower (0.62 -> 0.74, 0.24 high: the one-row card's 99 px fit), so a result card hanging off a card taller by a
  // wrapped pill line never reaches it
  write: {
    focus: { x: 0.02, y: 0.04, w: 0.5, h: 0.92 }, context: { x: 0.62, y: 0.04, w: 0.38, h: 0.5 }, result: { x: 0.3, w: 0.46 },
    tall: { focus: { x: 0.04, y: 0.02, w: 0.92, h: 0.5 }, context: { x: 0, y: 0.74, w: 0.6, h: 0.24 } },
  },
  // the checklist alone, centred; Task 15 fix round 1 (R2): its field shows a 28-character typed value whole — 0.46 -> 0.5
  // wide (1280x720's card 270 -> 293 px), and a 4:3 or square canvas's own 0.62 (206 -> 278 px)
  'set-up': {
    focus: { x: 0.25, y: 0.02, w: 0.5, h: 0.96 }, context: null, result: { x: 0.27, w: 0.46 },
    square: { focus: { x: 0.19, y: 0.02, w: 0.62, h: 0.96 } },
  },
  // the list large on the left, the lifted row's card over its right edge (tall, Task 12 fix round 1: the list on top
  // ends above the badge, three rows)
  spot: {
    focus: { x: 0.44, y: 0.2, w: 0.54, h: 0.6 }, context: { x: 0, y: 0.02, w: 0.52, h: 0.96 }, result: { x: 0.5, w: 0.46 },
    tall: { focus: { x: 0.1, y: 0.44, w: 0.8, h: 0.54 }, context: { x: 0.02, y: 0, w: 0.96, h: 0.27 } },
  },
  // the context top left, the step card low right (it slides in from the right)
  suggest: { focus: { x: 0.5, y: 0.36, w: 0.5, h: 0.64 }, context: { x: 0, y: 0, w: 0.46, h: 0.56 }, result: { x: 0.5, w: 0.44 } },
  // two tiles side by side: one service in the context, the other in the card (tall, Task 12 fix round 1: the context on
  // top ends above the badge)
  connect: {
    focus: { x: 0.52, y: 0.1, w: 0.46, h: 0.8 }, context: { x: 0.02, y: 0.3, w: 0.42, h: 0.4 }, result: { x: 0.52, w: 0.44 },
    tall: { focus: { x: 0.1, y: 0.52, w: 0.8, h: 0.46 }, context: { x: 0.2, y: 0.02, w: 0.6, h: 0.34 } },
  },
  // the overview card on the right, no context: the items converge into it from the left (the composition's pieces)
  gather: { focus: { x: 0.5, y: 0.06, w: 0.46, h: 0.88 }, context: null, result: { x: 0.5, w: 0.46 } },
  // the request or choice on top, the result wide below it (Task 12 fix round 1: the card from 0.26 to 0.38, so the
  // context's cue clears its glow; Task 14 fix round 1 (F5): to 0.42, so it still does when a wrapped pill makes the card
  // taller)
  build: {
    focus: { x: 0.14, y: 0.42, w: 0.72, h: 0.58 }, context: { x: 0.3, y: 0, w: 0.4, h: 0.3 }, result: { x: 0.18, w: 0.46 },
    tall: { focus: { x: 0.05, y: 0.36, w: 0.9, h: 0.5 }, context: { x: 0.2, y: 0.1, w: 0.6, h: 0.22 } },
  },
  // the change's card over the dim card behind it, centred; Task 12 fix round 1: the dim card shifts left and ends
  // before the card's top-right corner, so the badge and its glow margin never sit on it; Task 14 fix round 1 (F5): 0.06 ->
  // 0.04, so its cue clears the glow of a card a wrapped pill makes taller
  protect: {
    focus: { x: 0.25, y: 0.3, w: 0.5, h: 0.7 }, context: { x: 0.04, y: 0, w: 0.58, h: 0.5 }, result: { x: 0.25, w: 0.46 },
    tall: { focus: { x: 0.1, y: 0.34, w: 0.8, h: 0.5 }, context: { x: 0.04, y: 0.1, w: 0.7, h: 0.3 } },
  },
  // the figure card left, no context; a result hangs off it to the right
  grow: { focus: { x: 0.04, y: 0.02, w: 0.56, h: 0.96 }, context: null, result: { x: 0.5, w: 0.46 } },
  act: null,
};

/** On a tall canvas a transposed preset's focus and context are at least these shares of the safe width. */
const MOMENT_TALL_FOCUS_WIDTH = 0.8;
const MOMENT_TALL_CONTEXT_WIDTH = 0.6;
const transpose = (r: Required<MomentRect>): Required<MomentRect> => ({ x: r.y, y: r.x, w: r.h, h: r.w });
/** `r` at least `min` wide, about its centre, inside 0–1. */
const widen = (r: Required<MomentRect>, min: number): Required<MomentRect> => {
  const w = Math.max(r.w, min);
  return { ...r, x: Math.min(Math.max(r.x - (w - r.w) / 2, 0), 1 - w), w };
};
/** The movement's default `place` for this layout and canvas family, or undefined (no movement, `act`, not floating). */
export function momentMovementPlace(movement: MomentMovement | undefined, kind: MomentKind, family: MomentFamily): MomentPlace | undefined {
  const preset = movement && kind === 'floating' ? MOMENT_MOVEMENT_PLACE[movement] : undefined;
  if (!preset) return undefined;
  if (family === 'tall') {
    if (preset.tall) return { focus: preset.tall.focus, context: preset.tall.context };
    // transposed; the cards keep a readable width (about their centres)
    return {
      focus: widen(transpose(preset.focus), MOMENT_TALL_FOCUS_WIDTH),
      context: preset.context && widen(transpose(preset.context), MOMENT_TALL_CONTEXT_WIDTH),
    };
  }
  const focus = (family === 'fourThree' || family === 'square') && preset.square ? preset.square.focus : preset.focus;
  return { focus, context: preset.context, result: { x: preset.result.x, y: 0, w: preset.result.w } };
}
/** `place` over `preset`, key by key (a key `place` leaves undefined keeps the preset's). */
function mergePlace(preset: MomentPlace | undefined, place: MomentPlace | undefined): MomentPlace | undefined {
  if (!preset) return place;
  if (!place) return preset;
  const own = Object.fromEntries(Object.entries(place).filter(([, v]) => v !== undefined)) as MomentPlace;
  return { ...preset, ...own };
}

const clampTo = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const centre = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

/** `movement` (final review I1a): the movement's default arrangement (`momentMovementPlace`) under `place`. */
export function momentPlacement(kind: MomentKind, w: number, h: number, place?: MomentPlace, movement?: MomentMovement) {
  const family = momentFamily(w, h);
  const table = MOMENT_ARRANGEMENTS[kind][family];
  const scale = Math.min(w / table.board.w, h / table.board.h);
  const offsetX = (w - table.board.w * scale) / 2;
  const offsetY = (h - table.board.h * scale) / 2;
  const p = mergePlace(momentMovementPlace(movement, kind, family), place);
  if (!p) return { family, arrangement: table, context: table.context as Rect | null, pieces: [] as PlacedPiece[], scale, offsetX, offsetY };

  // the safe area in canvas px, then board px
  const m = MOMENT_SAFE_MARGIN * scale;
  const sw = w - 2 * m;
  const sh = h - 2 * m;
  const toBoard = (r: MomentRect, fallbackH: number): Rect => ({
    x: (m + r.x * sw - offsetX) / scale, y: (m + r.y * sh - offsetY) / scale,
    w: (r.w * sw) / scale, h: r.h === undefined ? fallbackH : (r.h * sh) / scale,
  });
  // inside the safe area AND the board (the offsets can exceed the margin when the canvas is not the board's shape)
  const minX = Math.max(0, (m - offsetX) / scale); const maxX = Math.min(table.board.w, (w - m - offsetX) / scale);
  const minY = Math.max(0, (m - offsetY) / scale); const maxY = Math.min(table.board.h, (h - m - offsetY) / scale);
  const fit = (r: Rect): Rect => {
    const fw = Math.min(r.w, maxX - minX); const fh = Math.min(r.h, maxY - minY);
    return { x: clampTo(r.x, minX, maxX - fw), y: clampTo(r.y, minY, maxY - fh), w: fw, h: fh };
  };
  const context: Rect | null = p.context === null ? null : p.context ? fit(toBoard(p.context, table.context.h)) : table.context;
  let focus = table.focus;
  if (p.focus && table.focus) {
    const r = toBoard(p.focus, table.focus.h);
    // Tall: the SLOT is >= 45 % of the canvas height; the card still hugs its content inside it (user ruling: no
    // min-height on the card). The movement's content is what fills that share, not the template.
    // The floor grows the box away from the context card (Task 4 deferred: never over it), else about its centre.
    if (family === 'tall') {
      const grown = Math.max(r.h, (MOMENT_FLOOR_HEIGHT * h) / scale);
      if (context && centre(context).y > centre(r).y) r.y -= grown - r.h;
      r.h = grown;
    } else {
      const grown = Math.max(r.w, (MOMENT_FLOOR_WIDTH * w) / scale);
      if (!context) r.x -= (grown - r.w) / 2;
      else if (centre(context).x > centre(r).x) r.x -= grown - r.w;
      r.w = grown;
    }
    focus = fit(r);
  }
  let result = table.result;
  if (p.result === null) result = undefined;
  else if (table.result && table.focus && focus && (p.result || focus !== table.focus)) {
    // it hangs off the card: the table's gap under the focus (its `y` is never read); x and w from `place.result`, else
    // the table's offset from the focus; inside the board's safe range (m5)
    const base = p.result ? toBoard(p.result, table.result.h) : { ...table.result, x: focus.x + (table.result.x - table.focus.x) };
    const rw = Math.min(base.w, maxX - minX);
    result = { ...base, x: clampTo(base.x, minX, maxX - rw), w: rw, y: focus.y + focus.h + (table.result.y - (table.focus.y + table.focus.h)) };
  }
  const arrangement: PlacedArrangement = { ...table, ...(focus ? { focus, badge: badgeOf(focus) } : {}) };
  if (context) arrangement.context = context; else delete arrangement.context;
  if (result) arrangement.result = result; else delete arrangement.result;
  const pieces = (p.pieces ?? []).map((q) => ({
    rect: fit(toBoard(q.rect, (q.rect.w * sw) / scale / 2)), node: q.node, ...(q.enter === undefined ? {} : { enter: q.enter }),
  }));
  return { family, arrangement, context, pieces, scale, offsetX, offsetY };
}

export { FAMILIES as MOMENT_FAMILIES };
