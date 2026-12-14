import type { ReactElement, ReactNode } from 'react';
import { findElement } from './elementTree';
import { FlatIcon } from '../promptWindow.icons';
import { FocusCard, FOCUS_PADDING } from './FocusCard';
import { INTERACTION_METRICS } from './interactions';
import { StatusPill } from './StatusPill';
import { fits, textWidth } from './textFit';
import { FONT_FAMILY, INK, SURFACE_SUBTLE, TEXT_SUBTLE } from './tokens';
import { useFocusInner } from './windowInset';

/**
 * Task 14 (spec Addendum B 2026-12-14, the user's item 1): the focused card's head row, drawn by the template the way Task
 * 12 draws the context row; codegen passes the words. The look is large-format.md §3's: a 36 px surface/subtle disc with
 * the initials or a filled glyph (20 px, ink), the name (15 px 600 ink) over one line (11 px subtle), each one line, and a
 * status the copy states as the one `StatusPill` (size s) at the row's end. On mv-p14b-ionos-3cfee1fe the pill cut the
 * name to "Praxis Dr. med. Kell": here, when the name (or its line) and the pill do not fit side by side, the pill takes
 * its own line under the head row, under the words, instead of squeezing them. The decision is the Overpass estimate
 * (`textFit.ts`) against the enclosing `FocusCard`'s inner width (`FocusInner`), so MomentLayout reads the same answer
 * (`headRowShift`) and moves the cursor and the overlay with the block. Outside a card (no width) the pill stays inline;
 * the row's CSS `flex-wrap` still moves it down rather than cut the name.
 * Fix round 1 (review I2): `end` (a dropdown's MoreButton) is outside the wrapping part: a row that never wraps holds the
 * words-and-pill part and `end`, so `end` stays at the row's end, centred on the 36 px head row, whatever the title; its
 * width comes out of the title's room (the name ellipsises first, the pill moves to its own line first).
 */
export type HeadPill = {
  /** the copy's status word, verbatim */
  label: string;
  /** its fade-in, 0..1 (opacity and a 6 px rise); default 1. The pill keeps its room while hidden. */
  shown?: number;
  tone?: 'success' | 'neutral';
  icon?: string;
};
export type HeadRowProps = {
  /** the name: a contact, a site, an item */
  title: string;
  /** the one line under it (an address, a number, a detail); none: the name alone */
  line?: string;
  /** a filled glyph's svgData for the disc; none: `initials` */
  icon?: string;
  /** the disc's initials; none: the name's (its first two words) */
  initials?: string;
  pill?: HeadPill;
  /** a dropdown's `MoreButton` at the row's end; it never moves to a line of its own */
  end?: ReactNode;
};

/** The head row's height (the disc's; the name's 19 px line + 2 + the line's 15 px). */
export const HEAD_ROW_HEIGHT = 36;
const DISC = 36;
const GAP = 12;
const GLYPH = 20;
/** A pill on its own line: 8 px under the head row, the s pill's 24 px. */
const PILL_GAP = 8;
const PILL_HEIGHT = 24;
export const HEAD_PILL_LINE = PILL_GAP + PILL_HEIGHT;
/** `end`'s room: a dropdown's MoreButton (INTERACTION_METRICS.more) and the gap before it. */
const END_W = INTERACTION_METRICS.more.w;
/** StatusPill size s (its padding, glyph, gap and label type, its max width). */
const PILL = { padL: 8, padR: 10, icon: 14, gap: 4, font: 12, maxW: 200 } as const;
const RISE = 6;
const line1 = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' } as const;

/** The estimated width of an s pill with `label` (`StatusPill`'s box, capped at its max width). */
export const headPillWidth = (label: string): number =>
  Math.min(PILL.maxW, PILL.padL + PILL.icon + PILL.gap + textWidth(label, PILL.font, 600) + PILL.padR);

/** Whether the pill takes its own line in a head row `inner` px wide: the name or its line would not fit beside it (and
 *  beside `end`, when there is one). No pill (or an empty label), or no known width: never. */
export function headRowWraps({ title, line, pill, end }: Pick<HeadRowProps, 'title' | 'line' | 'pill' | 'end'>, inner: number | undefined): boolean {
  if (!pill?.label || inner === undefined) return false;
  const words = Math.max(textWidth(title, 15, 600), line ? textWidth(line, 11, 400) : 0);
  return !fits(words, inner - DISC - GAP - GAP - headPillWidth(pill.label) - (end ? GAP + END_W : 0));
}

/** The name's initials: its first two words' first letters, upper case. */
const initialsOf = (title: string) =>
  title.split(/\s+/).filter((w) => /\p{L}/u.test(w)).slice(0, 2).map((w) => w.match(/\p{L}/u)![0]!.toUpperCase()).join('');

function pillOf({ label, shown = 1, tone = 'success', icon }: HeadPill) {
  const t = Math.min(1, Math.max(0, shown));
  return (
    <div style={{ display: 'flex', flexShrink: 0, opacity: t, ...(t < 1 ? { transform: `translateY(${RISE * (1 - t)}px)` } : {}) }}>
      <StatusPill tone={tone} size="s" label={label} {...(icon ? { icon } : {})} />
    </div>
  );
}

/** The head row for a card `inner` px wide (`undefined`: unknown), as a plain function so a test reads its tree. */
export function headRow({ title, line, icon, initials, pill, end }: HeadRowProps, inner: number | undefined): ReactElement {
  const wraps = headRowWraps({ title, line, pill, end }, inner);
  const badge = pill?.label ? pillOf(pill) : null;
  return (
    <div data-head-row style={{ display: 'flex', flexDirection: 'column', gap: PILL_GAP, minWidth: 0 }}>
      {/* never wraps: the words (and an inline pill) take what `end` leaves */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: GAP, minWidth: 0 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: GAP, rowGap: PILL_GAP, flex: '1 1 auto', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: GAP, flex: '1 1 auto', minWidth: 0, maxWidth: '100%' }}>
            <div style={{
              width: DISC, height: DISC, borderRadius: 999, backgroundColor: SURFACE_SUBTLE, flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {icon ? <FlatIcon svg={icon} size={GLYPH} colour={INK} /> : (
                <div style={{ color: INK, fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 14, lineHeight: '18px' }}>
                  {initials ?? initialsOf(title)}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: '1 1 auto', minWidth: 0 }}>
              <div style={{ color: INK, fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 15, lineHeight: '19px', ...line1 }}>{title}</div>
              {line ? (
                <div style={{ color: TEXT_SUBTLE, fontFamily: FONT_FAMILY, fontWeight: 400, fontSize: 11, lineHeight: '15px', ...line1 }}>{line}</div>
              ) : null}
            </div>
          </div>
          {wraps ? null : badge}
        </div>
        {end ? <div data-head-end style={{ display: 'flex', alignItems: 'center', height: HEAD_ROW_HEIGHT, flexShrink: 0 }}>{end}</div> : null}
      </div>
      {wraps ? <div data-head-pill style={{ display: 'flex', paddingLeft: DISC + GAP }}>{badge}</div> : null}
    </div>
  );
}

/** The focused card's head row (inside `FocusCard`, which gives it its width). */
export function HeadRow({ title, line, icon, initials, pill, end }: HeadRowProps) {
  return headRow({ title, line, icon, initials, pill, end }, useFocusInner());
}

/**
 * How far the focused card's content below its head row moves down (board px): `HEAD_PILL_LINE` when the card's `HeadRow`
 * puts its pill on its own line, else 0. `focus` is what MomentLayout's `focus` callback returned (the card unexpanded:
 * a HeadRow inside a component of the composition's own is not seen, and nothing moves); the card's inner width is its
 * `width` prop's, else the slot's.
 */
export function headRowShift(focus: ReactNode, slotWidth: number): number {
  const hit = findElement(focus, HeadRow, FocusCard);
  if (!hit) return 0;
  const width = (hit.in?.props as { width?: number } | undefined)?.width ?? slotWidth;
  return headRowWraps(hit.el.props as HeadRowProps, width - 2 * FOCUS_PADDING) ? HEAD_PILL_LINE : 0;
}

/** Card px below which a cursor point or the rest sits in the block (the head row's bottom). */
export const HEAD_ROW_BOTTOM = FOCUS_PADDING + HEAD_ROW_HEIGHT;
