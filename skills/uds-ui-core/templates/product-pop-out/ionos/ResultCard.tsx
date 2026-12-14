import { svgData as circleCheckmark } from '@ionos-web-design-system/icon/system/filled-circle-checkmark';
import { FlatIcon } from '../promptWindow.icons';
import { copyLang, hyphenate } from './hyphenate';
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
 */
const CLIP_ROOM = '0.4em';
const PAD = { single: '10px 16px 10px 12px', duo: '12px 16px 12px 12px' } as const;
const line = { whiteSpace: 'nowrap', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' } as const;
/** The subtitle's most lines. */
const SUBTITLE_LINES = 2;

export function ResultCard({ title, subtitle, icon = circleCheckmark, maxWidth = 280, lang }: {
  title: string; subtitle?: string; icon?: string; maxWidth?: number; lang?: string;
}) {
  const language = copyLang(lang);
  return (
    <div style={{
      width: 'fit-content', maxWidth, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 10,
      padding: subtitle === undefined ? PAD.single : PAD.duo, border: `1px solid ${BORDER_BASE}`, borderRadius: RADIUS_RESULT,
      backgroundColor: SURFACE_BASE, boxShadow: IONOS_MD_SHADOW,
    }}>
      <FlatIcon svg={icon} size={24} colour={SUCCESS_INK} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2, minWidth: 0 }}>
        <div style={{
          color: INK, fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 15,
          lineHeight: 1.25, textBoxTrim: 'trim-both', textBoxEdge: 'cap alphabetic',
          paddingBlock: CLIP_ROOM, marginBlock: `-${CLIP_ROOM}`, maxWidth: '100%', ...line,
        }}>{title}</div>
        {subtitle === undefined ? null : (
          <div lang={language} style={{
            color: TEXT_SUBTLE, fontFamily: FONT_FAMILY, fontWeight: 400, fontSize: 12, lineHeight: '15px',
            paddingTop: CLIP_ROOM, marginTop: `-${CLIP_ROOM}`, paddingBottom: 1, marginBottom: -1, maxWidth: '100%',
            minWidth: 0, display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: SUBTITLE_LINES,
            overflow: 'hidden', hyphens: 'manual', overflowWrap: 'anywhere',
          }}>{hyphenate(subtitle, language)}</div>
        )}
      </div>
    </div>
  );
}
