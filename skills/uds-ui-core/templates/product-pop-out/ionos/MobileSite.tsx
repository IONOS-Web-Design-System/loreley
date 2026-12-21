/**
 * Task 6c (gallery round 4, user 2026-12-18: "removing the direct swap mobile layout in main frame, show the mobile screen
 * on floating highlighting spot instead"): the customer's site in mobile format as the floating highlight. The main frame
 * keeps the desktop page (`ContainerShell` + `ShellPage`); there is no swap.
 *
 * `MobilePage` is the highlight: a white page at phone proportion (390 × 844), radius 20, the areas' shadow; no bezel,
 * notch or device. Placed like any highlight, at the customer website's bottom-right corner. Its own motion: it pops in
 * (scale 0.92 → 1) at 18 → 32 % of the clip, with the highlight, its call to action is pressed at 50 %, and `pill` (a
 * status the brief states, "Automatisch mobiloptimiert") lands across its left edge, over the hero photo, at 62 %.
 *
 * `MobileSite` is the page's content, drawn at the page's width: a sticky nav (name, hamburger), the hero photo
 * (`photo`), the headline and a line, a full-width call to action and one section of rows. The site's own design, as
 * `siteLayouts`; no word is hardcoded.
 * Task 6g (6e: a grey placeholder block with an image glyph in 3 of 3 mobile pages): without a `photo` there is no image
 * block: the hero is text first, in the site's own colour (`siteColour`, the desktop page's), with the headline, the line
 * and the call to action in it, at its own height (fix round 1: never a slab of empty colour); with a `pill` the page
 * keeps a row under the hero where the pill lands (over the photo when there is one), so it covers no word. Every word shows
 * whole (`Fit`; the headline and the line wrap, hyphenated only where a word is wider than the page). `MobilePage.box`
 * and `MobilePage.reach` (its pill) tell `CompactFrame` where it lies.
 */
import { createContext, isValidElement, useContext, type ReactNode } from 'react';
import { Easing, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { StatusPill } from './StatusPill';
import { lineCount } from './textFit';
import { AREA_SHADOW, SKELETON } from './tokens';
import { siteColour } from './siteLayouts';
import { C, Fit, FitLine, Glyph, OVERPASS, Txt, clamp, fitText, wrapText } from './layoutKit';

export type MobilePageProps = { width: number; pill?: string; children: ReactNode };
export type MobileSiteProps = {
  name: string; headline: string; text?: string; cta: string;
  section?: { title: string; items: string[] };
  photo?: string;
};

/** The phone proportion of the page (a 390 × 844 viewport). */
export const MOBILE_ASPECT = 844 / 390;
/** The page's height and the press on its call to action, 0..1 (MobilePage provides them; elsewhere no limit, no press). */
const MobilePageState = createContext<{ press: number; width: number; height: number; pill: boolean }>({ press: 0, width: 390, height: Infinity, pill: false });
const HOLD = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export function MobilePage({ width, pill, children }: MobilePageProps) {
  const frame = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const at = (a: number, b: number, easing = Easing.bezier(0.16, 1, 0.3, 1)) =>
    (d <= 1 ? 1 : interpolate(frame, [a * (d - 1), b * (d - 1)], [0, 1], { easing, ...HOLD }));
  const pop = at(0.18, 0.32, Easing.bezier(0.34, 1.56, 0.64, 1));
  const pressAt = 0.5 * Math.max(0, d - 1);
  const press = interpolate(frame, [pressAt, pressAt + 3, pressAt + 10], [0, 1, 0], HOLD);
  const land = at(0.62, 0.72, Easing.bezier(0.34, 1.56, 0.64, 1));
  // fix round 1: the pill lands where it covers no word of the page: over the photo, or (no photo) in the row the page
  // keeps for it under its hero
  const height = Math.round(width * MOBILE_ASPECT);
  const pillTop = isValidElement(children) && children.type === MobileSite
    ? mobilePillTop(children.props as MobileSiteProps, width, height) : 118;
  return (
    <div style={{ position: 'relative', width, transform: `scale(${0.92 + 0.08 * pop})`, transformOrigin: '50% 80%' }}>
      <div data-mobile-page="" style={{
        width, height: Math.round(width * MOBILE_ASPECT), borderRadius: 20, overflow: 'hidden', backgroundColor: C.base,
        boxShadow: AREA_SHADOW,
      }}>
        <MobilePageState.Provider value={{ press, width, height, pill: !!pill }}>{children}</MobilePageState.Provider>
      </div>
      {pill ? (
        <div data-mobile-pill="" style={{
          position: 'absolute', left: -72, top: pillTop, opacity: Math.min(1, land * 1.5), transform: `scale(${0.85 + 0.15 * land})`,
          transformOrigin: 'left center', borderRadius: 999, boxShadow: '0 8px 20px rgba(0,0,0,0.25)', display: 'flex',
        }}><StatusPill tone="success" size="l" label={pill} /></div>
      ) : null}
    </div>
  );
}

/** Its box as drawn (Task 6g, `CompactFrame` places it by it): the page's width and its phone-proportion height. */
MobilePage.box = (p: Omit<MobilePageProps, 'children'>) => ({ width: p.width, height: Math.round(p.width * MOBILE_ASPECT) });
/** How far it draws past its left edge: the pill, 72 px out (and its shadow). */
MobilePage.reach = (p: Omit<MobilePageProps, 'children'>) => ({ left: p.pill ? 80 : 0 });

/**
 * What of the page fits whole on a page `height` tall and `width` wide: the line under the headline (dropped when the
 * call to action would not fit under it) and the section's rows; the section (its title too) only with at least one row
 * (fix round 1, R33). The headline's and the line's lines come from the Overpass estimate of `textFit.ts`, the line's
 * Open Sans taken 12 % wider. Outside a `MobilePage` there is no limit.
 */
/** Fix round 1: the row a page without a photo keeps under its hero for the pill (the pill 32 px in it). */
const PILL_ROW = 46;

function pageFit(width: number, height: number, headline: string, text: string | undefined, rows: number, photo: boolean, pill = false):
  { text: boolean; rows: number; hl: number; tl: number; heroBottom: number } {
  // the words' width: the page's 16 px padding (a photo page), or the hero's 12 px margin and 14 px padding
  const inner = photo ? width - 32 : width - 52;
  const hlFit = fitText(headline, { size: 21, weight: 600, face: 'overpass', room: inner, lines: 3 });
  const tlFit = text ? fitText(text, { size: 13, weight: 400, face: 'open-sans', room: inner, lines: 3 }) : undefined;
  const hl = hlFit.lines * Math.round(25 * hlFit.size / 21);
  const tl = tlFit ? tlFit.lines * Math.round(18 * tlFit.size / 13) : 0;
  // the call to action's foot: under the photo (132) on white, or inside the coloured hero (padded 16)
  const ctaBottom = (line: boolean) => 44 + (photo ? 132 + 14 : 16) + hl + (line && tl ? 6 + tl : 0) + 12 + 40 + (photo ? 0 : 16);
  if (!Number.isFinite(height)) return { text: !!text, rows, hl, tl, heroBottom: ctaBottom(!!text) };
  const line = tl > 0 && ctaBottom(true) <= height;
  const top = ctaBottom(line) + (pill && !photo ? PILL_ROW : 0) + 18 + 21;
  let n = 0;
  while (n < rows && top + 8 + (n + 1) * 46 + n * 8 <= height) n += 1;
  return { text: line, rows: n, hl, tl, heroBottom: ctaBottom(line) };
}

/** Where the pill lands on a page: over the photo (118), or in the row under the text-first hero. */
export function mobilePillTop(p: MobileSiteProps, width: number, height: number): number {
  if (p.photo) return 118;
  return pageFit(width, height, p.headline, p.text, p.section?.items.length ?? 0, false, true).heroBottom + (PILL_ROW - 32) / 2;
}

export function MobileSite({ name, headline, text, cta, section, photo }: MobileSiteProps) {
  const { press, width, height, pill } = useContext(MobilePageState);
  const fit = pageFit(width, height, headline, text, section?.items.length ?? 0, !!photo, pill);
  const colour = siteColour(name);
  const inner = photo ? width - 32 : width - 52;
  const words = (onColour: boolean) => (
    <>
      <Fit t="headline" room={inner} lines={3} style={{ fontSize: 21, lineHeight: '25px', color: onColour ? C.base : C.ink }}>{headline}</Fit>
      {text && fit.text ? <Fit t="body" room={inner} lines={3} style={{ fontSize: 13, lineHeight: '18px', color: onColour ? 'rgba(255,255,255,0.88)' : C.sub }}>{text}</Fit> : null}
    </>
  );
  const button = (fill: string, ink: string) => (
    <div data-site-cta="" style={{ height: 40, borderRadius: 8, backgroundColor: fill, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 12px', transform: `scale(${1 - 0.06 * press})` }}>
      <Txt t="strong" style={{ color: ink, fontSize: fitText(cta, { size: 14, weight: 600, face: 'open-sans', room: inner - 24 }).size }}>{cta}</Txt>
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', overflow: 'hidden' }}>
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 8, padding: '14px 16px 10px', flexShrink: 0, backgroundColor: C.base, minWidth: 0 }}>
        <FitLine t="title" style={{ fontSize: 15, lineHeight: '20px' }}>{name}</FitLine>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 18, height: 2, borderRadius: 1, backgroundColor: C.ink }} />)}
        </div>
      </div>
      {photo ? (
        <>
          <div data-site-photo="" style={{
            position: 'relative', margin: '0 12px', height: 132, flexShrink: 0, borderRadius: 12, overflow: 'hidden', backgroundColor: SKELETON,
          }}>
            <Img src={photo} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div data-site-headline="" style={{ padding: '14px 16px 0', display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0, minWidth: 0 }}>{words(false)}</div>
          <div style={{ padding: '12px 16px 0', flexShrink: 0, minWidth: 0 }}>{button(C.blue, C.base)}</div>
        </>
      ) : (
        <>
          <div data-site-hero="" style={{
            margin: '0 12px', borderRadius: 12, backgroundColor: colour, padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 6,
            flex: '0 0 auto', minWidth: 0,
          }}>
            <div data-site-headline="" style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>{words(true)}</div>
            <div style={{ marginTop: 6 }}>{button(C.base, colour)}</div>
          </div>
          {pill ? <div style={{ height: PILL_ROW, flexShrink: 0 }} /> : null}
        </>
      )}
      {section && fit.rows > 0 ? (
        <div style={{ padding: '18px 16px 16px', display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0, minWidth: 0 }}>
          <FitLine t="title" box={{ flex: 'none' }}>{section.title}</FitLine>
          {section.items.slice(0, fit.rows).map((it, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, borderRadius: 10, backgroundColor: C.subtle, padding: '10px 10px', minWidth: 0, flexShrink: 0 }}>
              <div style={{ width: 26, height: 26, borderRadius: 999, backgroundColor: C.base, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Glyph name="home" size={13} colour={C.accent} />
              </div>
              <FitLine t="strong" style={{ fontSize: 13 }}>{it}</FitLine>
              <Glyph name="chevron-right" size={14} colour={C.meta} />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
