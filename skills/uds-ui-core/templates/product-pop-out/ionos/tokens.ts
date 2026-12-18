/**
 * IONOS illustration constants, measured from the Figma file "Assets for AI"
 * (StkUOHcGRMDXOZWT0E2nft, sheet docs/superpowers/specs/2026-11-26-ionos-figma-measurements.md).
 * Colours are hex on purpose: most `ionos/*` Figma variables are not UDS tokens. The Figma
 * variable name sits in each comment. Every IONOS piece is Overpass.
 */

export const FONT_FAMILY = 'Overpass';

/** `text/base` */
export const INK = '#001B41';
/** `surface/base` */
export const SURFACE_BASE = '#FFFFFF';
/** `surface/subtle` */
export const SURFACE_SUBTLE = '#F4F7FA';
/** `ionos/neutral-grey-200`: Visual/Skeleton Ton=Hell, on white cards */
export const SKELETON = '#D7D7D7';
/** `ionos/cool-grey-700`: sub-content-card-dark fill */
export const SUB_DARK = '#2E4360';
/** `ionos/cool-grey-500`: Visual/Skeleton Ton=Dunkel, on the dark context card */
export const SUB_DARK_BAR = '#718095';
/** `ionos/neutral-grey-200`: skeleton bars on the light context card */
export const SUB_LIGHT_BAR = '#D7D7D7';

/** `rounded/default` (1rem) */
export const RADIUS_CARD = 16;
/** `rounded/default`: browser-window and app-window */
export const RADIUS_WINDOW = 16;

/** `private/ai/primary-start` */
export const AI_START = '#095BB1';
/** `private/ai/primary-end` */
export const AI_END = '#D746F5';
/** AI gradient at a sheet angle, stops at 0 % and 100 %. */
export const aiGradient = (deg: number): string =>
  `linear-gradient(${deg}deg, ${AI_START} 0%, ${AI_END} 100%)`;
/** Square boxes: KI-Senden circle, ai-tile M (59.47°). Other aspects pass their own angle (L: 51.32°). */
export const IONOS_AI_GRADIENT = aiGradient(59.47);

/** `Visual/KI-Textlinien` bars: `ionos-color/ai-color/primary-2` -> `ionos/purple-100`, 90° */
export const AI_LINE_START = '#D746F5';
export const AI_LINE_END = '#FAE7FE';
export const AI_LINE_GRADIENT = `linear-gradient(90deg, ${AI_LINE_START} 0%, ${AI_LINE_END} 100%)`;

/** `elevation/ai-glow (Vorschlag)`: #D746F5 α0.70 0/0 blur 16 + α0.55 0/0 blur 64 spread 8 */
export const IONOS_AI_GLOW =
  '0px 0px 16px 0px rgba(215,70,245,0.7), 0px 0px 64px 8px rgba(215,70,245,0.55)';

/** `elevation/lg`: #000 α0.10 0/10 blur 15 spread -3 + 0/4 blur 6 spread -4 */
export const IONOS_FLOAT_SHADOW =
  '0px 10px 15px -3px rgba(0,0,0,0.1), 0px 4px 6px -4px rgba(0,0,0,0.1)';

/** `ionos/cool-grey-400`: browser-window bar dots */
export const BROWSER_DOT = '#8896AA';
/** `ionos/cool-grey-500`: browser-window URL text */
export const BROWSER_URL_TEXT = '#718095';
/** `accent`: app-window bar fill */
export const ACCENT = '#003D8F';
/** `text/base-invert`: product name on the app-window bar */
export const TEXT_INVERT = '#FFFFFF';

/** `rounded/md` (inline AI thinking block). */
export const RADIUS_INLINE = 8;
/** `ionos/purple-100`: pale AI fill of the inline AI thinking block. */
export const AI_PALE_FILL = '#FAE7FE';

/** `ionos/blue-400`: Visual/Button fill (IllustrationButton, concept default) */
export const BUTTON_BLUE = '#1474C4';
/** `rounded/md`: Visual/Button radius */
export const RADIUS_BUTTON = 8;

// R8 (2026-11-30): chat bubble 834:19622, status pill 834:19620, result card 834:19621.

/** `surface/subtlest`: status pill, tone neutral */
export const SURFACE_SUBTLEST = '#DBEDF8';
/** `surface/semantic/success`: status pill, tone success */
export const SUCCESS_FILL = '#C7FAE2';
/** `text/semantic/success`: the success pill's glyph and label, the result card's check */
export const SUCCESS_INK = '#0FA954';
/** `text/disabled`: the neutral pill's glyph */
export const TEXT_DISABLED = '#8896AA';
/** `text/subtle`: the result card's subtitle */
export const TEXT_SUBTLE = '#2E4360';
/** `border/base`: the result card's 1 px stroke (inside) */
export const BORDER_BASE = '#D7D7D7';
/** `rounded/md` value (not bound in Figma): the result card */
export const RADIUS_RESULT = 8;
/** `elevation/md`: #000 α0.10 0/4 blur 6 spread -1 + 0/2 blur 4 spread -2 (the result card) */
export const IONOS_MD_SHADOW =
  '0px 4px 6px -1px rgba(0,0,0,0.1), 0px 2px 4px -2px rgba(0,0,0,0.1)';

/** `ionos/cool-grey-300`: muted day numbers (outside the booked range) in a calendar. */
export const TEXT_MUTED = '#B8C4D3';

/** ContainerShell (Figma "IONOS Config", layout only): the shell's radius and gradient. Task 6c (user 2026-12-18: "go with
 *  shell B"): the board's #02102B → #003D8F dissolved on the flat #0B2A63 canvas of an IONOS large board, so the shell and
 *  its rail are one step lighter than the canvas and separate from it by fill alone, no line. */
export const SHELL_RADIUS = 20;
export const SHELL_GRADIENT = 'linear-gradient(135deg, #0E2D66 0%, #0A4FAF 100%)';
/** The icon rail's fill (shell B; the board's was #0B2A63, the canvas colour itself). */
export const SHELL_RAIL = '#173B7A';
/** The logo tile: square, as wide as the rail, carrying the white IONOS mark. */
export const SHELL_LOGO_TILE = '#003D8F';
/** A function area (the customer's site, a panel): light fill, radius and shadow. Task 6c (user 2026-12-18: "add more
 *  bigger and prominent shadow effect on the content container"): the gallery's "stronger" shadow, which lifts each area
 *  off the shell on every side (the board's was offset down-right: 2px 12px 26px .22, 6px 48px 48px .19, …). The
 *  customer's page on the shell (`ShellPage`) and the floating mobile page (`MobilePage`) carry it too. */
export const AREA_FILL = '#F4F7FA';
export const AREA_RADIUS = 7.4;
export const AREA_SHADOW = '0 8px 20px rgba(0,0,0,.40), 0 28px 64px rgba(0,0,0,.52), 0 0 96px 8px rgba(0,0,0,.40)';
/** The rail's glyphs: the board's muted blue-grey (the logo mark stays white). */
export const SHELL_RAIL_GLYPH = '#718095';
