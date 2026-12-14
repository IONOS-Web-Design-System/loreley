import { svgData as circleCheckmark } from '@ionos-web-design-system/icon/system/filled-circle-checkmark';
import { FlatIcon } from '../promptWindow.icons';
import type { ReactNode } from 'react';
import { findElement } from './elementTree';
import { copyLang, hyphenate } from './hyphenate';
import { fits, lineCount, textWidth, wordsFit } from './textFit';
import {
  BORDER_BASE, FONT_FAMILY, INK, IONOS_MD_SHADOW, RADIUS_RESULT, SUCCESS_INK, SURFACE_BASE, TEXT_SUBTLE,
} from './tokens';

/**
 * Sheet §result-cards `834:19621`: the end result of a flow, a check and its words. `result-card-single` `824:19609`
 * (a title, 46 high) and `result-card-duo` `824:19613` (title + subtitle, 54 high): the variant is whether `subtitle`
 * is given. White, a 1 px border/base stroke inside (Figma counts it in the layout, as a CSS border does), radius 8,
 * elevation/md, padding 10/16/10/12 (duo 12/16/12/12), gap 10; the 24 px UDS `filled-circle-checkmark` in
 * text/semantic/success (or any `icon` svgData, in the same green). Width hugs the text up to `maxWidth`.
 *
 * Title: Overpass 15 SemiBold (Figma Bold 700; user ruling 2026-11-30: never above 600), trimmed to cap height (the
 * sheet's 11 px box), text/base. Subtitle: Overpass 12 Regular at Figma's 15 px line (Chromium's own would be 16),
 * text/subtle. The title is one line with an ellipsis, its clip reaching 0.4em past its box (`IllustrationButton`'s
 * recipe), so accents and descenders survive. Task 14 (spec Addendum B 2026-12-14, the user's item 4: a whole copy sentence
 * as the subtitle was cut to "…Patientir" in the SVG): the subtitle wraps to at most two lines, German-hyphenated like the
 * other wrapping labels (`./hyphenate`, the market's language or `lang`), the card hugging up to `maxWidth`; the planner
 * keeps it to a few words, so it needs no ellipsis. Its clip keeps 0.4em above the first line for umlauts and 1 px below
 * the second for descenders (the 15 px line is a pixel under Chromium's 16), never a third line's tops. The text column
 * does not clip (it would cut that room); it only shrinks.
 * Fix round 1 (F4: "Routineaufkommen eigenstän…"): the title is whole too. One wider than the card's text column at
 * `maxWidth` (the `textFit.ts` estimate) wraps to at most two lines (19 px each, not cap-trimmed), between its words, and
 * hyphenated only when a word is wider than the column (no "eigenstän-/dig"); one that fits
 * keeps the one cap-trimmed line above, its ellipsis only a backstop. `resultCardHeight` is the card's height from the
 * same estimate, which MomentLayout reserves below the focused card so a taller card stays inside the board.
 */
const CLIP_ROOM = '0.4em';
const PAD = { single: '10px 16px 10px 12px', duo: '12px 16px 12px 12px' } as const;
const line = { whiteSpace: 'nowrap', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' } as const;
/** The subtitle's most lines; the title's, when it wraps. */
const SUBTITLE_LINES = 2;
const TITLE_LINES = 2;
const TITLE_LINE = 19;
const SUBTITLE_LINE = 15;
/** The card's width less its text column: the border (2), the padding (12 + 16), the icon (24) and the gap (10). */
const CHROME_W = 2 + 12 + 16 + 24 + 10;
const DEFAULT_MAX = 280;
/** Whether the title wraps (two lines) in a card at most `maxWidth` wide. */
export const resultTitleWraps = (title: string, maxWidth = DEFAULT_MAX): boolean => !fits(textWidth(title, 15, 600), maxWidth - CHROME_W);
/** The card's height (board px) for these words at most `maxWidth` wide: the sheet's 46 / 54, more with a two-line title
 *  or subtitle. */
export function resultCardHeight({ title, subtitle, maxWidth = DEFAULT_MAX }: { title: string; subtitle?: string; maxWidth?: number }): number {
  const wraps = resultTitleWraps(title, maxWidth);
  if (subtitle === undefined) return wraps ? 2 + 10 + 10 + TITLE_LINES * TITLE_LINE : 46;
  const sub = Math.min(SUBTITLE_LINES, lineCount(hyphenate(subtitle, copyLang()), 12, 400, maxWidth - CHROME_W));
  return 2 + 12 + 12 + (wraps ? TITLE_LINES * TITLE_LINE : 11) + 2 + sub * SUBTITLE_LINE;
}

/** The height of the `ResultCard` in what MomentLayout's `result` callback returned, or undefined when there is none to
 *  read. */
export function resultNodeHeight(node: ReactNode): number | undefined {
  const hit = findElement(node, ResultCard);
  if (!hit) return undefined;
  const p = hit.el.props as { title?: string; subtitle?: string; maxWidth?: number };
  return resultCardHeight({ title: p.title ?? '', ...(p.subtitle !== undefined ? { subtitle: p.subtitle } : {}), maxWidth: p.maxWidth ?? DEFAULT_MAX });
}

export function ResultCard({ title, subtitle, icon = circleCheckmark, maxWidth = DEFAULT_MAX, lang }: {
  title: string; subtitle?: string; icon?: string; maxWidth?: number; lang?: string;
}) {
  const language = copyLang(lang);
  const wraps = resultTitleWraps(title, maxWidth);
  return (
    <div style={{
      width: 'fit-content', maxWidth, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 10,
      padding: subtitle === undefined ? PAD.single : PAD.duo, border: `1px solid ${BORDER_BASE}`, borderRadius: RADIUS_RESULT,
      backgroundColor: SURFACE_BASE, boxShadow: IONOS_MD_SHADOW,
    }}>
      <FlatIcon svg={icon} size={24} colour={SUCCESS_INK} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2, minWidth: 0 }}>
        {wraps ? (
          <div lang={language} style={{
            color: INK, fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 15, lineHeight: `${TITLE_LINE}px`, maxWidth: '100%',
            minWidth: 0, display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: TITLE_LINES,
            overflow: 'hidden', hyphens: 'manual', overflowWrap: 'anywhere',
          }}>{wordsFit(title, 15, 600, maxWidth - CHROME_W) ? title : hyphenate(title, language)}</div>
        ) : (
          <div style={{
            color: INK, fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 15,
            lineHeight: 1.25, textBoxTrim: 'trim-both', textBoxEdge: 'cap alphabetic',
            paddingBlock: CLIP_ROOM, marginBlock: `-${CLIP_ROOM}`, maxWidth: '100%', ...line,
          }}>{title}</div>
        )}
        {subtitle === undefined ? null : (
          <div lang={language} style={{
            color: TEXT_SUBTLE, fontFamily: FONT_FAMILY, fontWeight: 400, fontSize: 12, lineHeight: `${SUBTITLE_LINE}px`,
            paddingTop: CLIP_ROOM, marginTop: `-${CLIP_ROOM}`, paddingBottom: 1, marginBottom: -1, maxWidth: '100%',
            minWidth: 0, display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: SUBTITLE_LINES,
            overflow: 'hidden', hyphens: 'manual', overflowWrap: 'anywhere',
          }}>{hyphenate(subtitle, language)}</div>
        )}
      </div>
    </div>
  );
}
