import type { ReactNode } from 'react';
import { svgData as circleCheckmark } from '@ionos-web-design-system/icon/system/filled-circle-checkmark';
import { FlatIcon } from '../promptWindow.icons';
import { ENTRANCE, SkeletonBar } from './parts';
import {
  FONT_FAMILY, INK, RADIUS_CARD, SUB_DARK, SUCCESS_INK, SURFACE_BASE, SURFACE_SUBTLE, TEXT_INVERT, TEXT_MUTED, TEXT_SUBTLE,
} from './tokens';
import { useMomentRowMotion, type RowMotion } from './windowInset';

/** Sheet §sub-content-card-dark `770:9520` / §sub-content-card-light `770:9510`: no stroke, no effect. */
const FILL = { dark: SUB_DARK, light: SURFACE_SUBTLE } as const;

/**
 * Task 12 (spec addendum 2026-12-14; the evidence run drew codegen's white glyph on the light card, about 1.1:1): the
 * context row's colours follow the card's tone, never the caller. Light: a dark slate glyph on a white disc; dark: a white
 * glyph on an ink disc. Each glyph is at least 3:1 against its disc and the card fill, each text at least 4.5:1 against
 * the fill (tested).
 */
export const CONTEXT_ROW = {
  light: { disc: SURFACE_BASE, icon: TEXT_SUBTLE, title: INK, meta: TEXT_SUBTLE },
  dark: { disc: INK, icon: TEXT_INVERT, title: TEXT_INVERT, meta: TEXT_MUTED },
} as const;

/** The context row: `icon` an svgData glyph, `title` / `meta` the context's real words (each absent: its bar). */
export type ContextRow = { icon: string; title?: string; meta?: string };

const DISC = 36;
const GLYPH = 20;
const BADGE = 16;
/** The cue: one soft ring from the disc's edge out by `RING_SPREAD` px (less than the row's gap, so it never crosses the
 *  words), its stroke the glyph's colour at no more than `RING_OPACITY` (a raised sine over the window: 0 at both ends).
 *  No shake, no colour of its own. */
const RING_SPREAD = 10;
const RING_STROKE = 2;
const RING_OPACITY = 0.3;
/** The card's padding (the row sits at its top-left). */
const PAD = 20;
/** The cue's box in the card's px: the disc and the ring's full spread (MomentLayout's presets keep it clear of the
 *  focused card's glow: `momentClearance.test.ts`). */
export const CONTEXT_CUE_BOX = Object.freeze({
  x: PAD - RING_SPREAD, y: PAD - RING_SPREAD, w: DISC + 2 * RING_SPREAD, h: DISC + 2 * RING_SPREAD,
});
/** The settle: the check badge scales from 0.6 and fades in on the entrance curve (no overshoot). */
const BADGE_FROM_SCALE = 0.6;
const line = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' } as const;

/**
 * The row: a 36 px disc with the glyph (20 px), the title (15 px SemiBold) over the meta (12 px), each one line with an
 * ellipsis; a missing title or meta is its `SkeletonBar`. Inside MomentLayout's floating context slot (`motion`) the
 * disc carries the cue ring (only inside its window) and, once settling, the check badge on its lower-right edge;
 * nothing else moves. A plain function (not a component), so the card's element tree shows the row.
 */
function contextRow(tone: 'dark' | 'light', { icon, title, meta }: ContextRow, motion: RowMotion | undefined) {
  const c = CONTEXT_ROW[tone];
  const spread = RING_SPREAD * ENTRANCE(motion?.cue ?? 0);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
      <div style={{ position: 'relative', width: DISC, height: DISC, flexShrink: 0 }}>
        {motion && motion.cue > 0 ? (
          <div data-context-cue style={{
            position: 'absolute', left: -spread, top: -spread, width: DISC + 2 * spread, height: DISC + 2 * spread,
            boxSizing: 'border-box', borderRadius: 999, border: `${RING_STROKE}px solid ${c.icon}`,
            opacity: RING_OPACITY * Math.sin(Math.PI * motion.cue),
          }} />
        ) : null}
        <div style={{
          position: 'relative', width: DISC, height: DISC, borderRadius: 999, backgroundColor: c.disc,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <FlatIcon svg={icon} size={GLYPH} colour={c.icon} />
        </div>
        {motion && motion.settle > 0 ? (
          <div data-context-settle style={{
            position: 'absolute', right: -4, bottom: -4, width: BADGE, height: BADGE, borderRadius: 999,
            backgroundColor: SURFACE_BASE, boxShadow: `0 0 0 2px ${FILL[tone]}`, display: 'flex', alignItems: 'center',
            justifyContent: 'center', opacity: motion.settle,
            transform: `scale(${BADGE_FROM_SCALE + (1 - BADGE_FROM_SCALE) * motion.settle})`,
          }}><FlatIcon svg={circleCheckmark} size={BADGE} colour={SUCCESS_INK} /></div>
        ) : null}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 0 }}>
        {title ? (
          <div style={{ color: c.title, fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 15, lineHeight: '19px', ...line }}>{title}</div>
        ) : <SkeletonBar width="68%" tone={tone} height={12} />}
        {meta ? (
          <div style={{ color: c.meta, fontFamily: FONT_FAMILY, fontWeight: 400, fontSize: 12, lineHeight: '15px', ...line }}>{meta}</div>
        ) : <SkeletonBar width="44%" tone={tone} />}
      </div>
    </div>
  );
}

/** `alignItems: 'stretch'`: a child with no width of its own fills the inner width (width − 40),
 *  so generated content spans the card; the default bars keep their explicit widths. Task 12: `row` is the context row
 *  the template draws (`contextRow`); `children` still win when given; neither: the default four bars. */
export function SubContentCard({ tone, width = 260, row, children }: {
  tone: 'dark' | 'light'; width?: number; row?: ContextRow; children?: ReactNode;
}) {
  const motion = useMomentRowMotion();
  const bar = (w: number) => Math.max(0, Math.min(w, width - 40));
  return (
    <div style={{
      width, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'stretch',
      gap: 12, padding: PAD, borderRadius: RADIUS_CARD, backgroundColor: FILL[tone],
    }}>
      {children ?? (row ? contextRow(tone, row, motion) : (
        <>
          <SkeletonBar width={bar(140)} tone={tone} height={12} />
          <SkeletonBar width={bar(220)} tone={tone} />
          <SkeletonBar width={bar(200)} tone={tone} />
          <SkeletonBar width={bar(170)} tone={tone} />
        </>
      ))}
    </div>
  );
}
