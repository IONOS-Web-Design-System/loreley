import type { ReactNode } from 'react';
import { BleedInset, FocusInner, useFocusLimit } from './windowInset';
import { IONOS_AI_GLOW, IONOS_FLOAT_SHADOW, RADIUS_CARD, SURFACE_BASE } from './tokens';

/** The designer board's focused card: a plain white card, the focus slot's width, no title row. */
export const FOCUS_PADDING = 20;

/** The card hugs its content (Task 9h H1): `width` is the slot's, `height` the slot's height. Task 9j: inside MomentLayout
 *  the card grows past `height` up to the focus band MomentLayout provides (`FocusLimit`, its safe area), centred on its
 *  slot; content taller than the band is clipped there. Outside MomentLayout `height` is its maximum, as before. A menu or
 *  suggestion list is no content of the card: it goes in MomentLayout's `focusOverlay`, unclipped. An AI card takes the
 *  AI glow, any other the float shadow. Task 14: its inner width (`FocusInner`) reaches the `HeadRow` inside it. */
export function FocusCard({ ai, width, height, children }: {
  ai: boolean; width: number; height: number; children?: ReactNode;
}) {
  const limit = useFocusLimit();
  return (
    <div style={{
      position: 'relative', width, maxHeight: limit ?? height, boxSizing: 'border-box', overflow: 'hidden', display: 'flex',
      flexDirection: 'column', alignItems: 'stretch', gap: 12, padding: FOCUS_PADDING, borderRadius: RADIUS_CARD,
      background: SURFACE_BASE, boxShadow: ai ? IONOS_AI_GLOW : IONOS_FLOAT_SHADOW,
    }}><BleedInset.Provider value={FOCUS_PADDING}>
      <FocusInner.Provider value={width - 2 * FOCUS_PADDING}>{children}</FocusInner.Provider>
    </BleedInset.Provider></div>
  );
}
