/**
 * Task 6c (2026-12-18): the shared type scale, colours, glyphs, small drawn pieces and the clock of the app-frame layouts
 * (`Conversation`, `MasterDetail`, `Setup`, `Editor`, `Calendar`, `Console`, `Dashboard`, `DomainSearch`, `MobileSite`)
 * and the highlight cards, as the user approved them in the template gallery. IONOS fill throughout, no structural
 * lines (a line only on a selection). Type follows `ionos-typography.md` at the compact scale of a 1280 canvas: Overpass
 * for names, headings and figures (headline 20, title 16, figure 26), Open Sans for UI text (body 14, meta 13, label 12).
 * Words never overflow: a one-line text ends in an ellipsis, a wrapping one is hyphenated (`hyphenate.ts`) and clamped.
 */
import type { CSSProperties, ReactNode } from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { svgData as phone } from '@ionos-web-design-system/icon/system/filled-phone';
import { svgData as envelope } from '@ionos-web-design-system/icon/system/filled-envelope';
import { svgData as note } from '@ionos-web-design-system/icon/system/filled-edit-square';
import { svgData as calendar } from '@ionos-web-design-system/icon/system/filled-calendar';
import { svgData as chat } from '@ionos-web-design-system/icon/system/filled-chat';
import { svgData as user } from '@ionos-web-design-system/icon/system/filled-user';
import { svgData as users } from '@ionos-web-design-system/icon/system/filled-user-group';
import { svgData as brush } from '@ionos-web-design-system/icon/system/filled-brush';
import { svgData as heart } from '@ionos-web-design-system/icon/system/filled-heart';
import { svgData as cart } from '@ionos-web-design-system/icon/system/filled-cart';
import { svgData as home } from '@ionos-web-design-system/icon/system/filled-home';
import { svgData as gear } from '@ionos-web-design-system/icon/system/filled-gear';
import { svgData as globe } from '@ionos-web-design-system/icon/system/filled-globe';
import { svgData as server } from '@ionos-web-design-system/icon/system/filled-server';
import { svgData as database } from '@ionos-web-design-system/icon/system/filled-database';
import { svgData as shield } from '@ionos-web-design-system/icon/system/filled-shield-checkmark';
import { svgData as folder } from '@ionos-web-design-system/icon/system/filled-folder';
import { svgData as documentGlyph } from '@ionos-web-design-system/icon/system/filled-document';
import { svgData as image } from '@ionos-web-design-system/icon/system/filled-image';
import { svgData as layout } from '@ionos-web-design-system/icon/system/filled-layout';
import { svgData as task } from '@ionos-web-design-system/icon/system/filled-circle-checkmark';
import { svgData as clockGlyph } from '@ionos-web-design-system/icon/system/filled-clock';
import { svgData as bolt } from '@ionos-web-design-system/icon/system/filled-bolt';
import { svgData as cloud } from '@ionos-web-design-system/icon/system/filled-cloud';
import { svgData as lock } from '@ionos-web-design-system/icon/system/filled-lock';
import { svgData as invoice } from '@ionos-web-design-system/icon/system/filled-invoice';
import { svgData as check } from '@ionos-web-design-system/icon/system/filled-checkmark';
import { svgData as undo } from '@ionos-web-design-system/icon/system/filled-undo';
import { svgData as redo } from '@ionos-web-design-system/icon/system/filled-redo';
import { svgData as desktop } from '@ionos-web-design-system/icon/system/filled-device-display';
import { svgData as mobile } from '@ionos-web-design-system/icon/system/filled-device-mobile';
import { svgData as eye } from '@ionos-web-design-system/icon/system/filled-visibility';
import { svgData as upload } from '@ionos-web-design-system/icon/system/filled-cloud-upload';
import { svgData as code } from '@ionos-web-design-system/icon/system/filled-square-code';
import { svgData as chevronLeft } from '@ionos-web-design-system/icon/system/chevron-left';
import { svgData as chevronRight } from '@ionos-web-design-system/icon/system/chevron-right';
import { svgData as arrowUp } from '@ionos-web-design-system/icon/system/filled-arrow-top';
import { svgData as performance } from '@ionos-web-design-system/icon/system/filled-performance';
import { svgData as star } from '@ionos-web-design-system/icon/system/filled-star';
import { svgData as location } from '@ionos-web-design-system/icon/system/filled-location';
import { svgData as tag } from '@ionos-web-design-system/icon/system/filled-hangtag';
import { svgData as search } from '@ionos-web-design-system/icon/system/filled-search';
import { FlatIcon } from '../promptWindow.icons';
import { copyLang, hyphenate } from './hyphenate';
import { FIT_PAD, FIT_SLACK, fits, lineCount, textWidth, type Face } from './textFit';
import {
  ACCENT, AI_END, AI_PALE_FILL, AI_START, BUTTON_BLUE, FONT_FAMILY, INK, SUCCESS_FILL, SUCCESS_INK, SURFACE_BASE,
  SURFACE_SUBTLE, SURFACE_SUBTLEST, TEXT_MUTED, TEXT_SUBTLE, aiGradient,
} from './tokens';

/** The layouts' palette: the IONOS tokens plus the semantic tones the layouts need (`ionos-color-palette.md`). */
export const C = {
  canvas: '#0B2A63',
  ink: INK,
  sub: TEXT_SUBTLE,
  meta: '#718095',
  muted: TEXT_MUTED,
  base: SURFACE_BASE,
  subtle: SURFACE_SUBTLE,
  subtlest: SURFACE_SUBTLEST,
  selected: '#EAF2FC',
  blue: BUTTON_BLUE,
  accent: ACCENT,
  active: '#095BB1',
  success: SUCCESS_INK,
  successFill: SUCCESS_FILL,
  caution: '#A35A00',
  cautionFill: '#FFEDC7',
  aiStart: AI_START,
  aiEnd: AI_END,
  aiPale: AI_PALE_FILL,
  aiText: '#8212C2',
} as const;

export const AI_GRADIENT = (deg = 24) => aiGradient(deg);
/** A highlight card's float shadow, and an AI card's glow (the sheet's AI glow, its wide halo at 45 %). */
export const FLOAT_SHADOW = '0 16px 32px rgba(0,0,0,0.18), 0 16px 48px rgba(0,0,0,0.14)';
export const AI_GLOW = '0px 0px 16px 0px rgba(215,70,245,0.7), 0px 0px 64px 8px rgba(215,70,245,0.45)';

export const OVERPASS = FONT_FAMILY;
export const OPEN_SANS = 'Open Sans';
/** One line that ends in an ellipsis (it shrinks in a flex row). */
export const ONE_LINE: CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 };

/** The compact type scale (canvas px at 1280 wide). Every line height is explicit. */
export const T = {
  headline: { fontFamily: OVERPASS, fontWeight: 600, fontSize: 20, lineHeight: '26px', color: C.ink },
  title: { fontFamily: OVERPASS, fontWeight: 600, fontSize: 16, lineHeight: '21px', color: C.ink },
  figure: { fontFamily: OVERPASS, fontWeight: 600, fontSize: 26, lineHeight: '30px', color: C.ink },
  body: { fontFamily: OPEN_SANS, fontWeight: 400, fontSize: 14, lineHeight: '20px', color: C.sub },
  strong: { fontFamily: OPEN_SANS, fontWeight: 600, fontSize: 14, lineHeight: '20px', color: C.ink },
  meta: { fontFamily: OPEN_SANS, fontWeight: 400, fontSize: 13, lineHeight: '18px', color: C.meta },
  label: { fontFamily: OPEN_SANS, fontWeight: 600, fontSize: 12, lineHeight: '16px', color: C.meta },
} as const satisfies Record<string, CSSProperties>;

/** Wrapping text: hyphenated (German soft hyphens), clamped at `lines`, a word longer than the line broken anywhere. */
export const clamp = (lines: number): CSSProperties => ({
  display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines, overflow: 'hidden', minWidth: 0,
  hyphens: 'manual', overflowWrap: 'anywhere',
});
/**
 * `s` with German soft hyphens only in the words that need them: a word wider than `room` px (the Overpass estimate of
 * `textFit.ts`; Open Sans, the wider face, taken 12 % wider), so a line breaks between words wherever it can, as the
 * gallery drew it ("Kunden, / Bestellungen"), and a compound too long for any line still breaks inside. Without `room`,
 * the words of 12 letters or more.
 */
export function wrapText(s: string, room?: number, size = 14, weight = 400, face: 'overpass' | 'open-sans' = 'open-sans'): string {
  const lang = copyLang();
  const k = face === 'open-sans' ? 1.12 : 1;
  return s.split(/(\s+)/).map((w) => {
    if (!w.trim()) return w;
    const long = room === undefined ? [...w].length >= 12 : !fits(k * textWidth(w, size, weight), room);
    return long ? hyphenate(w, lang) : w;
  }).join('');
}

/** Text in the scale: one line with an ellipsis, or with `lines` a wrap clamped at that many lines (hyphenated where a
 *  word does not fit `room`, the text's width in px when the caller knows it). */
export function Txt({ t, children, style, lines, room }: { t: keyof typeof T; children: ReactNode; style?: CSSProperties; lines?: number; room?: number }) {
  if (lines) {
    const st = { ...T[t], ...style };
    const face = st.fontFamily === OVERPASS ? 'overpass' : 'open-sans';
    return <div style={{ ...st, ...clamp(lines) }}>{typeof children === 'string' ? wrapText(children, room, Number(st.fontSize), Number(st.fontWeight), face) : children}</div>;
  }
  return <div style={{ ...T[t], ...ONE_LINE, ...style }}>{children}</div>;
}

/** The face a type-scale entry is set in, for `textFit.ts`'s estimate. */
export const faceOf = (fontFamily: unknown): Face => (fontFamily === OVERPASS ? 'overpass' : String(fontFamily).includes('Mono') ? 'mono' : 'open-sans');

/** How far a slot's words may shrink before they wrap (or, on a one-line slot, are cut): 85 % of the slot's size. */
export const FIT_FLOOR = 0.85;

export type FitOptions = {
  size: number; weight: number; face: Face;
  /** the slot's width in px */
  room: number;
  /** the lines the slot has room for (default 1) */
  lines?: number;
  /** the smallest share of `size` the words may shrink to (default `FIT_FLOOR`) */
  floor?: number;
};
export type Fitted = { size: number; lines: number; cut: boolean };

/** Sizes in tenths of a pixel: a shrunk size rounds down, the floor up, so the floor is never undercut. */
const tenth = (v: number) => Math.floor(v * 10 + 1e-6) / 10;

/**
 * Task 6g (6e: 12 of 28 renders sliced a word with "…"): the size and the lines a slot's words take so they show whole,
 * in this order: the slot's `size` on one line; shrunk on one line, to a floor of `floor` × `size` (in tenths of a pixel); then,
 * when the slot has room for more lines, wrapped (hyphenated where a word is wider than the line, `wrapFit`) at the
 * largest size, down to the floor, at which they take at most `lines`; and only then cut (`cut`: the slot's ellipsis or
 * line clamp shows), at the floor. Pure: the estimate of `textFit.ts` in the slot's face, never a measurement, so a
 * frame is a function of its props alone (the SVG capture's determinism).
 */
export function fitText(text: string, o: FitOptions): Fitted {
  const lines = Math.max(1, o.lines ?? 1);
  const lo = Math.ceil(o.size * (o.floor ?? FIT_FLOOR) * 10 - 1e-6) / 10;
  const w = textWidth(text, o.size, o.weight, o.face);
  if (fits(w, o.room)) return { size: o.size, lines: 1, cut: false };
  // the largest size (in tenths) at which one line fits: the estimate scales with the size
  const one = tenth(((o.room - 2) / (1.04 * w)) * o.size);
  if (one >= lo && fits(textWidth(text, one, o.weight, o.face), o.room)) return { size: one, lines: 1, cut: false };
  if (lines > 1) {
    for (let s = o.size; s >= lo; s = Math.max(lo, tenth(s - 0.5))) {
      const n = lineCount(wrapFit(text, o.room, s, o.weight, o.face), s, o.weight, o.room, o.face);
      if (n <= lines) return { size: s, lines: n, cut: false };
      if (s === lo) break;
    }
  }
  return { size: lo, lines, cut: true };
}

/** `s` with German soft hyphens only in the words wider than `room` px in `face` at `size` (`wrapText` with the slot's
 *  own face; a compound too long for any line still breaks inside, at a hyphenation point). */
export function wrapFit(s: string, room: number, size: number, weight: number, face: Face): string {
  const lang = copyLang();
  return s.split(/(\s+)/).map((w) => (!w.trim() || fits(textWidth(w, size, weight, face), room) ? w : hyphenate(w, lang))).join('');
}

/**
 * A text slot in the type scale whose words show whole (`fitText`): `room` its width in px (the caller lays the slot out,
 * so it knows it), `lines` the lines it has room for. One line keeps the ellipsis as the last resort (text beyond the
 * slot's budget); more lines are clamped there, hyphenated where a word needs it. The line height scales with the size.
 */
export function Fit({ t, children, room, lines = 1, floor, style }: {
  t: keyof typeof T; children: string; room: number; lines?: number; floor?: number; style?: CSSProperties;
}) {
  const st = { ...T[t], ...style };
  const size = Number(st.fontSize);
  const weight = Number(st.fontWeight);
  const face = faceOf(st.fontFamily);
  const f = fitText(children, { size, weight, face, room, lines, ...(floor !== undefined ? { floor } : {}) });
  const lh = Math.round(parseFloat(String(st.lineHeight)) * (f.size / size));
  const sized = { ...st, fontSize: f.size, lineHeight: `${lh}px` };
  if (f.lines === 1) return <div style={{ ...sized, ...ONE_LINE }}>{children}</div>;
  return <div style={{ ...sized, ...clamp(f.lines) }}>{wrapFit(children, room, f.size, weight, face)}</div>;
}

/**
 * A one-line text slot whose width the layout sets (a flex item, a block), fitted by CSS: the slot is a size container
 * and its words take `size` × the slot's width / their estimated width (`textFit.ts`, with `fits`' slack), clamped
 * between the floor (`FIT_FLOOR` × `size`) and `size`; so a word a little wider than the slot shrinks to fit it, and only
 * a word beyond the floor (text beyond the slot's budget) meets the ellipsis. Pure CSS from the props: no measurement.
 * `box` styles the slot (its flex share), `style` the words.
 */
export function FitLine({ t, children, box, style, floor = FIT_FLOOR }: {
  t: keyof typeof T; children: string; box?: CSSProperties; style?: CSSProperties; floor?: number;
}) {
  const st = { ...T[t], ...style };
  const size = Number(st.fontSize);
  const w = textWidth(children, size, Number(st.fontWeight), faceOf(st.fontFamily)) * FIT_SLACK + FIT_PAD;
  const lo = Math.ceil(size * floor * 10 - 1e-6) / 10;
  const fontSize = w <= 0 ? size : `clamp(${lo}px, ${Math.floor((100 * size * 1000) / w) / 1000}cqw, ${size}px)`;
  return (
    <div style={{ flex: '1 1 0', minWidth: 0, containerType: 'inline-size', ...box }}>
      <div style={{ ...st, fontSize, ...ONE_LINE }}>{children}</div>
    </div>
  );
}

/** The glyph names a layout accepts (UDS `system` filled glyphs). An unknown name draws `document`. */
export const GLYPHS: Record<string, string> = {
  phone, mail: envelope, envelope, note, calendar, chat, user, users, brush, heart, cart, home, gear, globe, server,
  database, shield, folder, document: documentGlyph, image, layout, task, clock: clockGlyph, bolt, cloud, lock, invoice,
  check, undo, redo, desktop, mobile, eye, upload, code, 'chevron-left': chevronLeft, 'chevron-right': chevronRight,
  up: arrowUp, performance, star, location, tag, search,
};
export const glyphOf = (name: string) => GLYPHS[name] ?? documentGlyph;

export function Glyph({ name, size = 18, colour = C.ink }: { name: string; size?: number; colour?: string }) {
  return <FlatIcon svg={glyphOf(name)} size={size} colour={colour} />;
}

/** The name's initials: its first two words' first letters. */
export const initials = (name: string) =>
  name.split(/\s+/).filter((w) => /\p{L}/u.test(w)).slice(0, 2).map((w) => w.match(/\p{L}/u)![0]!.toUpperCase()).join('');

/** An initials (or glyph) disc: surface/subtlest with the IONOS blue, or white on a selected or subtle surface. */
export function Avatar({ name, glyph, size = 36, fill = C.subtlest, ink = C.accent }: {
  name?: string; glyph?: string; size?: number; fill?: string; ink?: string;
}) {
  return (
    <div style={{
      width: size, height: size, borderRadius: 999, backgroundColor: fill, flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {glyph ? <Glyph name={glyph} size={Math.round(size * 0.48)} colour={ink} /> : (
        <div style={{ fontFamily: OVERPASS, fontWeight: 600, fontSize: Math.round(size * 0.38), lineHeight: 1, color: ink }}>
          {initials(name ?? '')}
        </div>
      )}
    </div>
  );
}

export type Tone = 'success' | 'neutral' | 'info' | 'caution' | 'ai';
const TONES: Record<Tone, readonly [string, string]> = {
  success: [C.successFill, C.success], neutral: [C.subtle, C.sub], info: [C.subtlest, C.accent],
  caution: [C.cautionFill, C.caution], ai: [C.aiPale, C.aiText],
};

/** A status tag in the semantic tones (fill, no stroke); `dot` leads with a filled dot. A long label ends in an ellipsis. */
export function Tag({ label, tone = 'neutral', dot = false, size = 's' }: { label: string; tone?: Tone; dot?: boolean; size?: 's' | 'm' }) {
  const [fill, ink] = TONES[tone];
  return (
    <div style={{
      height: size === 's' ? 24 : 28, display: 'inline-flex', alignItems: 'center', gap: 6, padding: `0 ${size === 's' ? 10 : 12}px`,
      borderRadius: 999, backgroundColor: fill, flexShrink: 0, boxSizing: 'border-box', minWidth: 0,
      maxWidth: `min(${size === 's' ? 200 : 240}px, 100%)`,
    }}>
      {dot ? <div style={{ width: 7, height: 7, borderRadius: 999, backgroundColor: ink, flexShrink: 0 }} /> : null}
      <div style={{ fontFamily: OPEN_SANS, fontWeight: 600, fontSize: size === 's' ? 12 : 13, lineHeight: '16px', color: ink, ...ONE_LINE }}>{label}</div>
    </div>
  );
}

/** A drawn button: primary (the IONOS button blue), secondary (fill, no line) or the AI gradient; `press` 0..1. */
export function Button({ label, kind = 'primary', glyph, small = false, press = 0, fill, room }: {
  label: string; kind?: 'primary' | 'secondary' | 'ai'; glyph?: string; small?: boolean; press?: number; fill?: string;
  /** Task 6g: the most room the button may take (px); its label then shrinks to fit (`fitText`) before the ellipsis */
  room?: number;
}) {
  const bg = kind === 'ai' ? { background: AI_GRADIENT(24) } : { backgroundColor: fill ?? (kind === 'primary' ? C.blue : C.subtle) };
  const ink = kind === 'secondary' ? C.ink : C.base;
  const labelSize = small ? 13 : 14;
  const fitted = room === undefined ? labelSize
    : fitText(label, { size: labelSize, weight: 600, face: 'open-sans', room: Math.min(280, room) - 2 * (small ? 14 : 18) - (glyph ? (small ? 15 : 17) + 8 : 0) }).size;
  return (
    <div style={{
      height: small ? 32 : 38, display: 'inline-flex', alignItems: 'center', gap: 8, padding: `0 ${small ? 14 : 18}px`,
      borderRadius: 8, flexShrink: 1, minWidth: 0, maxWidth: 'min(280px, 100%)', boxSizing: 'border-box', ...bg,
      transform: press ? `scale(${1 - 0.06 * press})` : undefined,
    }}>
      {glyph ? <FlatIcon svg={glyph.startsWith('data:') ? glyph : glyphOf(glyph)} size={small ? 15 : 17} colour={ink} /> : null}
      <div style={{ fontFamily: OPEN_SANS, fontWeight: 600, fontSize: fitted, lineHeight: '18px', color: ink, ...ONE_LINE }}>{label}</div>
    </div>
  );
}

// ------------------------------------------------------------------------------------------------ the template clock

export const ENTRANCE = Easing.bezier(0.16, 1, 0.3, 1);
export const POP = Easing.bezier(0.34, 1.56, 0.64, 1);
export const MOVE = Easing.bezier(0.45, 0, 0.55, 1);
const HOLD = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/**
 * The layouts' own clock: 0 → 1 on `easing` between the shares `a` and `b` of the clip. A layout's one moment runs in
 * 30 → 55 %; from about 70 % everything rests, so a still (agent-svc renders a still's last frame) shows the rest state.
 * A one-frame clip is the rest.
 */
export function useBeat() {
  const frame = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  return (a: number, b: number, easing = ENTRANCE) =>
    (d <= 1 ? 1 : interpolate(frame, [a * (d - 1), b * (d - 1)], [0, 1], { easing, ...HOLD }));
}

/** A press at the share `at` of the clip: 0 → 1 over 3 frames, back to 0 over 7. */
export function usePress(at: number) {
  const frame = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const f = at * Math.max(0, d - 1);
  return interpolate(frame, [f, f + 3, f + 10], [0, 1, 0], HOLD);
}

/** A count-up of a figure's leading number (keeps its format: "1.284", "99,98 %", "+12 %"). */
export function countUp(value: string, t: number): string {
  const m = value.match(/[0-9][0-9.,]*/);
  if (!m || t >= 1) return value;
  const raw = m[0];
  const comma = raw.includes(',');
  const n = Number(raw.replace(/\./g, '').replace(',', '.'));
  if (!Number.isFinite(n)) return value;
  const decimals = comma ? raw.split(',')[1]!.length : 0;
  const [int, dec] = (n * t).toFixed(decimals).split('.');
  const grouped = raw.includes('.') && !comma ? int!.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : int!;
  return value.replace(raw, dec ? `${grouped},${dec}` : grouped);
}

/** The rows of height `item` (with `gap` between) that fit in `room`, at least `min`. */
export const fitCount = (room: number, item: number, gap: number, min = 0) => Math.max(min, Math.floor((room + gap) / (item + gap)));
