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

export function momentPlacement(kind: MomentKind, w: number, h: number, place?: MomentPlace) {
  const family = momentFamily(w, h);
  const table = MOMENT_ARRANGEMENTS[kind][family];
  const scale = Math.min(w / table.board.w, h / table.board.h);
  const offsetX = (w - table.board.w * scale) / 2;
  const offsetY = (h - table.board.h * scale) / 2;
  if (!place) return { family, arrangement: table, context: table.context as Rect | null, pieces: [] as PlacedPiece[], scale, offsetX, offsetY };

  // the safe area in canvas px, then board px
  const m = MOMENT_SAFE_MARGIN * scale;
  const sw = w - 2 * m;
  const sh = h - 2 * m;
  const toBoard = (r: MomentRect, fallbackH: number): Rect => ({
    x: (m + r.x * sw - offsetX) / scale, y: (m + r.y * sh - offsetY) / scale,
    w: (r.w * sw) / scale, h: r.h === undefined ? fallbackH : (r.h * sh) / scale,
  });
  let focus = table.focus;
  if (place.focus && table.focus) {
    const r = toBoard(place.focus, table.focus.h);
    // Tall: the SLOT is >= 45 % of the canvas height; the card still hugs its content inside it (user ruling: no
    // min-height on the card). The movement's content is what fills that share, not the template.
    if (family === 'tall') r.h = Math.max(r.h, (MOMENT_FLOOR_HEIGHT * h) / scale);
    else {
      const grown = Math.max(r.w, (MOMENT_FLOOR_WIDTH * w) / scale);
      r.x -= (grown - r.w) / 2; // grown about its centre
      r.w = grown;
    }
    // inside the safe area AND the board (the offsets can exceed the margin when the canvas is not the board's shape)
    const minX = Math.max(0, (m - offsetX) / scale); const maxX = Math.min(table.board.w, (w - m - offsetX) / scale);
    const minY = Math.max(0, (m - offsetY) / scale); const maxY = Math.min(table.board.h, (h - m - offsetY) / scale);
    r.w = Math.min(r.w, maxX - minX); r.h = Math.min(r.h, maxY - minY);
    r.x = Math.min(Math.max(r.x, minX), maxX - r.w); r.y = Math.min(Math.max(r.y, minY), maxY - r.h);
    focus = r;
  }
  const context: Rect | null = place.context === null ? null : place.context ? toBoard(place.context, table.context.h) : table.context;
  let result = table.result;
  if (place.result === null) result = undefined;
  else if (place.result && table.result) result = toBoard(place.result, table.result.h);
  else if (focus && table.focus && table.result && focus !== table.focus) {
    // moved or floor-grown focus, default result: it keeps the table's offset from the focus (it hangs off the card)
    result = {
      ...table.result, x: focus.x + (table.result.x - table.focus.x),
      y: focus.y + focus.h + (table.result.y - (table.focus.y + table.focus.h)),
    };
  }
  const arrangement: PlacedArrangement = { ...table, ...(focus ? { focus, badge: badgeOf(focus) } : {}) };
  if (context) arrangement.context = context; else delete arrangement.context;
  if (result) arrangement.result = result; else delete arrangement.result;
  const pieces = (place.pieces ?? []).map((p) => ({
    rect: toBoard(p.rect, (p.rect.w * sw) / scale / 2), node: p.node, ...(p.enter === undefined ? {} : { enter: p.enter }),
  }));
  return { family, arrangement, context, pieces, scale, offsetX, offsetY };
}

export { FAMILIES as MOMENT_FAMILIES };
