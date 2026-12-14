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
  /** Task 15 fix round 1: a 4:3 or square canvas's own focus (the fourThree and square families, a 448 px safe width),
   *  where the wide canvases' share leaves the card too narrow for what it holds (set-up: a 28-character typed value). */
  square?: { focus: Required<MomentRect> };
};
/**
 * Illustration movements (final review I1a): each movement's default arrangement of the floating-elements layout on a
 * 16:9, 4:3 or square canvas (the landscape, fourThree and square families), in fractions of the canvas's safe area. The
 * wide (`board`) and slim (`tall`) families take the movement's stack instead (`MOMENT_MOVEMENT_STACK`, Task 17).
 * `null` (act): the board's own arrangement. An explicit `place` overrides it key by key; the composition adds `pieces`
 * (gather's items) through `place`. Frame, phone and prompt keep their boards: the window or the phone is the named
 * product.
 */
export const MOMENT_MOVEMENT_PLACE: Record<MomentMovement, MomentPreset | null> = {
  // the chat card on the right, the channel it arrives on low left
  answer: { focus: { x: 0.44, y: 0.02, w: 0.54, h: 0.96 }, context: { x: 0.02, y: 0.56, w: 0.36, h: 0.4 }, result: { x: 0.44, w: 0.46 } },
  // one wide search card: the field over the rows it narrows; no context
  find: { focus: { x: 0.12, y: 0.02, w: 0.76, h: 0.96 }, context: null, result: { x: 0.16, w: 0.44 } },
  // the draft card large on the left, what it answers top right; Task 12 fix round 1 (e2e mv-p14b-ionos-b0eb13e3: the
  // badge and the AI glow over the context's cue): the card 0.58 -> 0.5 wide and the context from 0.6 to 0.62 (to the
  // safe area's edge, its width kept), so the badge and its glow margin end before the context card
  write: { focus: { x: 0.02, y: 0.04, w: 0.5, h: 0.92 }, context: { x: 0.62, y: 0.04, w: 0.38, h: 0.5 }, result: { x: 0.3, w: 0.46 } },
  // the checklist alone, centred; Task 15 fix round 1 (R2): its field shows a 28-character typed value whole — 0.46 -> 0.5
  // wide (1280x720's card 270 -> 293 px), and a 4:3 or square canvas's own 0.62 (206 -> 278 px)
  'set-up': {
    focus: { x: 0.25, y: 0.02, w: 0.5, h: 0.96 }, context: null, result: { x: 0.27, w: 0.46 },
    square: { focus: { x: 0.19, y: 0.02, w: 0.62, h: 0.96 } },
  },
  // the list large on the left, the lifted row's card over its right edge
  spot: { focus: { x: 0.44, y: 0.2, w: 0.54, h: 0.6 }, context: { x: 0, y: 0.02, w: 0.52, h: 0.96 }, result: { x: 0.5, w: 0.46 } },
  // the context top left, the step card low right (it slides in from the right)
  suggest: { focus: { x: 0.5, y: 0.36, w: 0.5, h: 0.64 }, context: { x: 0, y: 0, w: 0.46, h: 0.56 }, result: { x: 0.5, w: 0.44 } },
  // two tiles side by side: one service in the context, the other in the card
  connect: { focus: { x: 0.52, y: 0.1, w: 0.46, h: 0.8 }, context: { x: 0.02, y: 0.3, w: 0.42, h: 0.4 }, result: { x: 0.52, w: 0.44 } },
  // the overview card on the right, no context: the items converge into it from the left (the composition's pieces)
  gather: { focus: { x: 0.5, y: 0.06, w: 0.46, h: 0.88 }, context: null, result: { x: 0.5, w: 0.46 } },
  // the request or choice on top, the result wide below it (Task 12 fix round 1: the card from 0.26 to 0.38, so the
  // context's cue clears its glow; Task 14 fix round 1 (F5): to 0.42, so it still does when a wrapped pill makes the card
  // taller)
  build: { focus: { x: 0.14, y: 0.42, w: 0.72, h: 0.58 }, context: { x: 0.3, y: 0, w: 0.4, h: 0.3 }, result: { x: 0.18, w: 0.46 } },
  // the change's card over the dim card behind it, centred; Task 12 fix round 1: the dim card shifts left and ends
  // before the card's top-right corner, so the badge and its glow margin never sit on it; Task 14 fix round 1 (F5): 0.06 ->
  // 0.04, so its cue clears the glow of a card a wrapped pill makes taller
  protect: { focus: { x: 0.25, y: 0.3, w: 0.5, h: 0.7 }, context: { x: 0.04, y: 0, w: 0.58, h: 0.5 }, result: { x: 0.25, w: 0.46 } },
  // the figure card left, no context; a result hangs off it to the right
  grow: { focus: { x: 0.04, y: 0.02, w: 0.56, h: 0.96 }, context: null, result: { x: 0.5, w: 0.46 } },
  act: null,
};

/**
 * Task 17 (spec Addendum C 2026-12-14: "when the format is wide or slim, keep the content in the centre … the sub and
 * focus cards partially stacked … leave the sides empty"). On the `board` (≥ 1.9 : 1) and `tall` families a movement's
 * floating elements are ONE centred group: the focused card, the context card partly stacked behind it, the result card
 * hanging off it (and gather's `pieces`); the group's box is centred on the board, which is centred on the canvas, so
 * the sides stay empty. One step places every movement (`stackPlacement`); this table holds each movement's own stack:
 * where its context peeks out of the card (`at`, `by`) and its cards' sizes, so siblings still differ.
 *
 * - `at`: where the context card peeks out, always away from the badge (the card's top-right corner). Wide: beside the
 *   card's left edge — `upper` (its top `by` above the card's top), `middle` (centred on the card) or `lower` (its bottom
 *   `by` below the card's bottom); its right edge runs `MOMENT_STACK_UNDER` under the card (its padding: the row is never
 *   covered). Slim: `above` — its bottom edge `MOMENT_STACK_UNDER` under the card's top, its left edge `by` (≥
 *   `MOMENT_STACK_PEEK`, so the cue clears the card's glow) left of the card's. MomentLayout pins the context to that edge
 *   of the card's REAL box (the card hugs its content), so the stack holds for any card height.
 * - Sizes in board px (wide: the 618 × 285 board, safe 586 × 253; slim: 400 × 600, safe 368 × 568): `focus` the card's
 *   slot (width × height; the floors may grow it), `context` the context card's width and nominal height (one row or
 *   option chips 92, the table's; three `ListRows` 154), `result` the result card's x off the card's left edge and its
 *   width.
 * - Wide keeps each movement's corner from its preset (answer's channel low left, write's and suggest's context above,
 *   connect's beside the card's middle, spot's list top-aligned beside it), mirrored to the left where it was on the
 *   badge's side; a context whose preset sat over the card (build's request on top, protect's dim card behind) peeks out
 *   above or below it. `middle` only for a context no taller than the card (connect's one row): the card then decides the
 *   group's reach, so it stays centred for any card height (a taller list rides the card's top instead). Sizes are the presets'
 *   (fractions of the board's safe area), the context narrowed where the group would leave the sides < 45 board px
 *   (spot, suggest, protect: 0.39–0.43) and build's card 0.72 → 0.57 (its 0.4 context at the row's minimum, 211).
 *   Heights fit the board's band (the badge above, the result card's hang and the stacked context reserved).
 * - Slim: every context above-left (spec: "above … left-aligned"); the card narrows by the peek (≤ 352 together, so the
 *   badge stays on the board) and stays as wide as that allows — 262, or 236 for spot's, suggest's and protect's compact
 *   cards (a narrower card ellipsized protect's "Änderung geprüft" in the render proof) — and movements differ in the
 *   peek (90 / 116) and the context's width (221–300, spot's list).
 * - gather (fix round 1): its items converge into the card and fade by its rest, so its group is the card (and its
 *   result card); they start around it (`itemsAround`); its slim card is 262 like the stacks', so they start left of it.
 * - A result card under a stacked card starts 28 px inside its left edge (wide: clear of the context's edge under it;
 *   48 under a context peeking out below the card) or 30 px out (slim, as the approved tall board), never past the
 *   card's right edge; grow's hangs off to the right.
 */
export type MomentStackAt = 'upper' | 'middle' | 'lower' | 'above';
export type MomentStackPlace = {
  focus: readonly [w: number, h: number];
  context: readonly [w: number, h: number] | null;
  at?: MomentStackAt; by?: number;
  result: readonly [x: number, w: number];
};
/** A stacked context card, as MomentLayout pins it: its side and its box for a card exactly its slot's height. */
export type MomentStackPin = { at: MomentStackAt; context: Rect };
/** How far the stacked context's edge runs under the card: `SubContentCard`'s padding, so its row is never under it. */
export const MOMENT_STACK_UNDER = 20;
/** The least a slim stack's context peeks out left of the card: its cue's right edge (`CONTEXT_CUE_BOX`, 66) plus the
 *  glow margin (`MOMENT_GLOW_MARGIN`, 24), so the cue never sits in the card's glow. */
export const MOMENT_STACK_PEEK = 90;
type StackedMovement = Exclude<MomentMovement, 'act'>;
export const MOMENT_MOVEMENT_STACK: Record<StackedMovement, Record<'board' | 'tall', MomentStackPlace>> = {
  answer: {
    board: { focus: [316, 182], context: [211, 92], at: 'lower', by: 28, result: [48, 260] },
    tall: { focus: [262, 320], context: [221, 92], at: 'above', by: 90, result: [-30, 272] },
  },
  find: {
    board: { focus: [445, 182], context: null, result: [23, 258] },
    tall: { focus: [353, 320], context: null, result: [0, 272] },
  },
  write: {
    board: { focus: [293, 182], context: [223, 92], at: 'upper', by: 0, result: [28, 265] },
    tall: { focus: [262, 320], context: [247, 92], at: 'above', by: 90, result: [-30, 272] },
  },
  'set-up': {
    board: { focus: [293, 182], context: null, result: [12, 270] },
    tall: { focus: [300, 320], context: null, result: [0, 272] },
  },
  spot: {
    board: { focus: [316, 152], context: [231, 154], at: 'upper', by: 0, result: [28, 270] },
    tall: { focus: [236, 320], context: [300, 154], at: 'above', by: 116, result: [-30, 266] },
  },
  suggest: {
    board: { focus: [293, 162], context: [254, 92], at: 'upper', by: 60, result: [28, 265] },
    tall: { focus: [236, 320], context: [221, 92], at: 'above', by: 116, result: [-30, 266] },
  },
  connect: {
    board: { focus: [270, 182], context: [246, 92], at: 'middle', by: 0, result: [28, 242] },
    tall: { focus: [262, 320], context: [273, 92], at: 'above', by: 90, result: [-30, 272] },
  },
  gather: {
    board: { focus: [270, 182], context: null, result: [0, 270] },
    tall: { focus: [262, 320], context: null, result: [0, 262] },
  },
  build: {
    board: { focus: [336, 147], context: [211, 92], at: 'upper', by: 60, result: [28, 270] },
    tall: { focus: [262, 320], context: [300, 92], at: 'above', by: 90, result: [-30, 272] },
  },
  protect: {
    board: { focus: [293, 153], context: [254, 92], at: 'lower', by: 60, result: [48, 245] },
    tall: { focus: [236, 320], context: [260, 92], at: 'above', by: 116, result: [-30, 266] },
  },
  grow: {
    board: { focus: [328, 182], context: null, result: [270, 270] },
    tall: { focus: [262, 320], context: null, result: [90, 262] },
  },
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
/** The movement's default `place` for this layout and canvas family, or undefined (no movement, `act`, not floating). On
 *  the board and tall families `momentPlacement` places the movement's stack instead (`MOMENT_MOVEMENT_STACK`); only the
 *  focus's position here (where a composition's `pieces` expect the card: gather's) reaches it. */
export function momentMovementPlace(movement: MomentMovement | undefined, kind: MomentKind, family: MomentFamily): MomentPlace | undefined {
  const preset = movement && kind === 'floating' ? MOMENT_MOVEMENT_PLACE[movement] : undefined;
  if (!preset) return undefined;
  if (family === 'tall') {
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

/** How far a stacked context reaches past the focused card's top and bottom edges while it is pinned to them (board px,
 *  for a card exactly its slot's height): `upper` and `above` ride the card's top edge, `lower` its bottom edge; `middle`
 *  rides its centre, which a card growing about its slot never moves. MomentLayout's band keeps that room, so a taller
 *  card never pushes its context off the board. */
export function momentStackReach(pin: MomentStackPin, f: Rect): { above: number; below: number } {
  const c = pin.context;
  return {
    above: pin.at === 'upper' || pin.at === 'above' ? Math.max(0, f.y - c.y) : 0,
    below: pin.at === 'lower' ? Math.max(0, c.y + c.h - (f.y + f.h)) : 0,
  };
}

/** The badge's overhang above the card (the table's), and the most a result card overlaps the card's lower edge
 *  (`FocusCard`'s padding: MomentLayout's `resultOverlap` caps the table's 23 there), board px. */
const BADGE_RISE = 20;
const RESULT_OVERLAP_MAX = 20;
/** The smallest focused card (its padding, the head row, the gap and a 24 px block): a stack's slot is never cut below
 *  it. A result card under a card with a context beside it starts at least this far inside the card's left edge. */
const STACK_MIN_SLOT = 2 * 20 + 36 + 12 + 24;
const STACK_RESULT_X = MOMENT_STACK_UNDER + 8;
/** `FocusCard`'s padding and `HeadRow`'s height (board px; the template's, tested equal). */
const CARD_PAD = 20;
const HEAD_ROW = 36;
/** Task 17 fix round 1: a converging item's box (`place.pieces` without its own `h`) on a wide or slim canvas — an item
 *  card: `SubContentCard`'s padding and one line — and the gap between items and below the head row. */
export const MOMENT_PIECE_H = 64;
/** ... and its least width there (its padding and a ~14-character item word at 15 px SemiBold: the rule example's 0.3 of a
 *  slim canvas's 368 px safe width, 110 px, let "Visitenkarten" run past the card's edge). */
export const MOMENT_PIECE_MIN_W = 160;
const PIECE_GAP = 8;
/**
 * Task 17 fix round 1 (controller ruling on I1): the lowest the focused card's head row (disc, title, meta) can reach, board
 * px: the card hugs its content and grows about its slot's centre, so the head row sits lowest on the smallest card — its
 * head row alone (and its pill's own line, `headShift`). Anything below it never covers the head row's words, however the
 * card grows. MomentLayout's `focus` box `f`.
 */
export function momentHeadLowest(f: Rect, headShift = 0): number {
  const smallest = 2 * CARD_PAD + HEAD_ROW + headShift;
  return f.y + f.h / 2 - smallest / 2 + CARD_PAD + HEAD_ROW + headShift;
}
const union = (rs: readonly Rect[]): Rect => {
  const x = Math.min(...rs.map((r) => r.x)); const y = Math.min(...rs.map((r) => r.y));
  return { x, y, w: Math.max(...rs.map((r) => r.x + r.w)) - x, h: Math.max(...rs.map((r) => r.y + r.h)) - y };
};
const shift = (r: Rect, dx: number, dy: number): Rect => ({ ...r, x: r.x + dx, y: r.y + dy });

/**
 * Task 17 fix round 1 (controller ruling on I1: on 720x1280 gather's "Visitenkarten" covered "Alle Kontakte"): converging
 * items start around the card, inside the safe area and below the lowest its head row can reach (`momentHeadLowest`), so
 * an item sliding into the card's rows (gather's example moves each right, `translateX`) never crosses the head row's
 * words in any frame. Their order, widths (at least `MOMENT_PIECE_MIN_W`) and horizontal offsets are the composition's; the column of them ends
 * `MOMENT_STACK_UNDER` inside the card's left edge (or at the safe area's left edge); they are `PIECE_GAP` apart, closer
 * (overlapping, the later one on top) where the safe area's height is short (wide: about 54 px of 64).
 */
function itemsAround(items: readonly MomentPiece[], f: Rect, safe: Rect, headShift: number): Array<{ rect: Rect; q: MomentPiece }> {
  if (!items.length) return [];
  const boxes = items.map((q) => ({ q, x: q.rect.x * safe.w, y: q.rect.y * safe.h, w: clampTo(q.rect.w * safe.w, MOMENT_PIECE_MIN_W, safe.w), h: q.rect.h === undefined ? MOMENT_PIECE_H : q.rect.h * safe.h }));
  const order = [...boxes].sort((a, b) => a.y - b.y);
  const left = Math.min(...boxes.map((b) => b.x));
  const span = Math.max(...boxes.map((b) => b.x - left + b.w));
  const x0 = clampTo(f.x + MOMENT_STACK_UNDER - span, safe.x, safe.x + safe.w - span);
  const top = momentHeadLowest(f, headShift) + PIECE_GAP;
  const bottom = safe.y + safe.h;
  const tallest = Math.max(...boxes.map((b) => b.h));
  const step = order.length > 1 ? Math.max(0, Math.min(tallest + PIECE_GAP, (bottom - top - order[order.length - 1]!.h) / (order.length - 1))) : 0;
  return boxes.map((b) => {
    const y = Math.min(top + order.indexOf(b) * step, bottom - b.h);
    return { rect: { x: x0 + b.x - left, y, w: b.w, h: b.h }, q: b.q };
  });
}

/**
 * Task 17 (spec Addendum C): a movement on a wide or slim canvas — ONE group (the focused card, its stacked context, its
 * result card), centred on the board; gather's converging items start around it (`itemsAround`, fix round 1). Sizes are the movement's stack (`MOMENT_MOVEMENT_STACK`) in board px,
 * so every canvas of the family shows the same group, scaled; `place` fractions (pieces, a result) are of the board's safe
 * area. The focus floor still holds (wide: ≥ 40 % of the canvas width; slim: its slot ≥ 45 % of the height). The slot's
 * height is cut, about its centre, to the band the badge (unless `drawn.badge` is false), the result card (`drawn.result`:
 * its drawn height, 0 when none is drawn; default the table's) and the context's reach leave, so the card hugs its
 * content centred on it; a group whose height cannot clear the band is nudged into it instead. `drawn.context`: the
 * context card's drawn height (`contextNodeHeight`; default the stack's nominal one).
 */
function stackPlacement(
  family: 'board' | 'tall', w: number, h: number, scale: number, offsetX: number, offsetY: number,
  movement: StackedMovement, place: MomentPlace | undefined, drawn: MomentDrawn | undefined,
) {
  const table = MOMENT_ARRANGEMENTS.floating[family];
  const own = MOMENT_MOVEMENT_STACK[movement][family];
  const bw = table.board.w; const bh = table.board.h; const m = MOMENT_SAFE_MARGIN;
  const safe = { x: m, y: m, w: bw - 2 * m, h: bh - 2 * m };
  // the card where the preset puts it (only `pieces` read it: gather's items converge into the card from there)
  const start = momentMovementPlace(movement, 'floating', family)!.focus!;
  const fx = safe.x + start.x * safe.w; const fy = safe.y + start.y * safe.h;
  const fw = Math.min(family === 'tall' ? own.focus[0] : Math.max(own.focus[0], (MOMENT_FLOOR_WIDTH * w) / scale), safe.w);
  const floorH = family === 'tall' ? (MOMENT_FLOOR_HEIGHT * h) / scale : 0;
  const ctx = place?.context === null || !own.context ? null : { w: own.context[0], h: drawn?.context ?? own.context[1] };
  const under = MOMENT_STACK_UNDER;
  const by = own.by ?? 0;
  const at = ctx ? own.at! : undefined;
  // relative to the card's top-left: the context by its side, the result hanging off the card's bottom edge
  const contextOf = (fh: number): Rect | null => {
    if (!ctx) return null;
    const x = at === 'above' ? -by : under - ctx.w;
    const y = at === 'upper' ? -by : at === 'middle' ? (fh - ctx.h) / 2 : at === 'lower' ? fh + by - ctx.h : under - ctx.h;
    return { x, y, w: ctx.w, h: ctx.h };
  };
  const tr = table.result!; const tf = table.focus!;
  const hang = Math.max(tr.y - (tf.y + tf.h), -RESULT_OVERLAP_MAX);
  const asked = place?.result ? { x: place.result.x * safe.w + safe.x - fx, w: place.result.w * safe.w } : { x: own.result[0], w: own.result[1] };
  // beside the card, a context's edge runs under the card's lower-left: the result card starts clear of it
  const ownResult = ctx && at !== 'above' ? { ...asked, x: Math.max(asked.x, STACK_RESULT_X) } : asked;
  const rh = drawn?.result ?? tr.h;
  const resultOf = (fh: number): Rect => ({ x: ownResult.x, y: fh + hang, w: Math.min(ownResult.w, safe.w), h: tr.h });
  const withResult = place?.result !== null && rh > 0;
  const fh0 = Math.max(own.focus[1], floorH);
  // `pieces` (gather's items). Fix round 1 (controller ruling on I1): they converge into the card and fade by its rest, so
  // the group centred is what rests (the card, its result card); they start AROUND the card, placed after it
  // (`itemsAround`). Beside a context (no movement draws both) they stay where the composition put them, in the group.
  const around = !ctx;
  const fixed = around ? [] : (place?.pieces ?? []).map((q) => {
    const pw = q.rect.w * safe.w;
    return { rect: { x: safe.x + q.rect.x * safe.w - fx, y: safe.y + q.rect.y * safe.h - fy, w: pw, h: q.rect.h === undefined ? pw / 2 : q.rect.h * safe.h }, q };
  });
  const groupOf = (fh: number): Rect => union([
    { x: 0, y: 0, w: fw, h: fh }, ...(contextOf(fh) ? [contextOf(fh)!] : []),
    ...(withResult ? [{ ...resultOf(fh), h: rh }] : []), ...fixed.map((p) => p.rect),
  ]);
  /** The band the card's slot must lie in (board px: its top's least, its bottom's most): the board less its margin, the
   *  badge above it (unless `drawn.badge` is false), the drawn result card's hang and the stacked context's reach. */
  const bandOf = (fh: number) => {
    const c = contextOf(fh);
    const reach = c && at ? momentStackReach({ at, context: c }, { x: 0, y: 0, w: fw, h: fh }) : { above: 0, below: 0 };
    return { top: m + Math.max(drawn?.badge === false ? 0 : BADGE_RISE, reach.above), bottom: bh - m - Math.max(withResult ? rh + hang : 0, reach.below) };
  };
  /** How far the card, once the group is centred, passes that band. */
  const overrun = (fh: number) => {
    const g = groupOf(fh);
    const top = (bh - g.h) / 2 - g.y;
    const band = bandOf(fh);
    return Math.max(0, band.top - top) + Math.max(0, top + fh - band.bottom);
  };
  // the slot's height: the movement's (at least the floor), cut to the tallest that fits the band — never below the floor
  // or the smallest card; when even that cannot clear it (pieces reaching past), the tallest that does no worse
  let fh = fh0;
  const lowest = Math.min(fh0, Math.max(floorH, STACK_MIN_SLOT));
  const target = overrun(lowest) + 1e-9;
  if (overrun(fh) > target) {
    let lo = lowest; let hi = fh;
    for (let i = 0; i < 40; i += 1) { const mid = (lo + hi) / 2; if (overrun(mid) > target) hi = mid; else lo = mid; }
    fh = lo;
  }
  const g = groupOf(fh);
  const dx = (bw - g.w) / 2 - g.x;
  // centred; a group the slot cannot clear the band in is nudged into it instead
  const band = bandOf(fh);
  const centredY = (bh - g.h) / 2 - g.y;
  const dy = centredY < band.top ? Math.min(band.top, band.bottom - fh)
    : centredY + fh > band.bottom ? Math.max(band.bottom - fh, band.top) : centredY;
  const focus = { x: dx, y: dy, w: fw, h: fh };
  const c = contextOf(fh);
  const context = c ? shift(c, dx, dy) : null;
  const arrangement: PlacedArrangement = { ...table, focus, badge: badgeOf(focus) };
  if (context) arrangement.context = context; else delete arrangement.context;
  if (place?.result === null) delete arrangement.result; else arrangement.result = shift(resultOf(fh), dx, dy);
  const pieces = around ? itemsAround(place?.pieces ?? [], focus, safe, drawn?.head ?? 0) : fixed.map(({ rect, q }) => ({ rect: shift(rect, dx, dy), q }));
  const placedPieces: PlacedPiece[] = pieces.map(({ rect, q }) => ({ rect, node: q.node, ...(q.enter === undefined ? {} : { enter: q.enter }) }));
  const stack: MomentStackPin | undefined = context && at ? { at, context } : undefined;
  return { family, arrangement, context, pieces: placedPieces, scale, offsetX, offsetY, stack, centred: true };
}

/** What MomentLayout draws of a centred group (Task 17): the result card's height (0: none), the stacked context card's
 *  height, whether the badge is drawn, the focused card's head-row pill line (`headRowShift`: its pill on its own line).
 *  Absent: the table's result, the stack's nominal context, the badge, no pill line. */
export type MomentDrawn = { result?: number; context?: number; badge?: boolean; head?: number };
/** `movement` (final review I1a): the movement's default arrangement (`momentMovementPlace`) under `place`. Task 17: on
 *  the board and tall families a movement (not `act`) on floating elements is placed as one centred group
 *  (`stackPlacement`) unless `place` gives the focus or the context a box of its own; `drawn` (`MomentDrawn`) says what
 *  MomentLayout draws there, so the group it draws is the one centred. */
export function momentPlacement(kind: MomentKind, w: number, h: number, place?: MomentPlace, movement?: MomentMovement, drawn?: MomentDrawn) {
  const family = momentFamily(w, h);
  const table = MOMENT_ARRANGEMENTS[kind][family];
  const scale = Math.min(w / table.board.w, h / table.board.h);
  const offsetX = (w - table.board.w * scale) / 2;
  const offsetY = (h - table.board.h * scale) / 2;
  if (kind === 'floating' && (family === 'board' || family === 'tall') && movement && movement !== 'act' && !place?.focus && !place?.context) {
    return stackPlacement(family, w, h, scale, offsetX, offsetY, movement, place, drawn);
  }
  const p = mergePlace(momentMovementPlace(movement, kind, family), place);
  const none = { stack: undefined as MomentStackPin | undefined, centred: false };
  if (!p) return { family, arrangement: table, context: table.context as Rect | null, pieces: [] as PlacedPiece[], scale, offsetX, offsetY, ...none };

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
  return { family, arrangement, context, pieces, scale, offsetX, offsetY, ...none };
}

export { FAMILIES as MOMENT_FAMILIES };
