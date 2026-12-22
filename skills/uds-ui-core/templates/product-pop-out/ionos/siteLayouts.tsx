/**
 * Six condensed layouts for the window behind the focused card (large format, main-frame arrangement). Each fills its
 * parent box (a window body of about 240 x 174 board px) and draws the kind of site or app the brief is about:
 * headings and key labels are props, everything else is a bar. No template hardcodes a word in any language.
 * Sizes are the approved preview's 2x zooms halved. `SiteHero`, `ShopGrid`, `BookingSplit` and `PortfolioGallery`
 * go in a `BrowserWindow`; `AppDashboard` and `MailPanes` go in an `AppWindow` plain-sheet body (no layout, no footer).
 * Task 9j J3: every abstract placeholder (a hero or a tile without a photo, the chart's bars, icon discs, text bars) is
 * the skeleton's neutral grey; colour only from a real photo and the brand's controls and accents.
 */
import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import { Img } from 'remotion';
import { svgData as serviceGlyph } from '@ionos-web-design-system/icon/system/filled-circle-checkmark';
import { FlatIcon } from '../promptWindow.icons';
import { copyLang, hyphenate } from './hyphenate';
import { FIT_SLACK, textWidth } from './textFit';
import { Bleed } from './Bleed';
import { SkeletonBar } from './parts';
import {
  BORDER_BASE, BUTTON_BLUE, FONT_FAMILY, INK, SKELETON, SURFACE_BASE, SURFACE_SUBTLE, RADIUS_BUTTON, TEXT_SUBTLE, TEXT_MUTED,
} from './tokens';

const ROOT: CSSProperties = {
  display: 'flex', flexDirection: 'column', width: '100%', height: '100%', minHeight: 0, overflow: 'hidden',
  fontFamily: FONT_FAMILY, color: INK, boxSizing: 'border-box',
};
/** Layouts with a `Bleed`: no clip and no padding between the Bleed and the window body (the body clips). */
const ROOT_OPEN: CSSProperties = { ...ROOT, overflow: 'visible' };
/** Behind a real photo only (it covers them; kept so a photo's block is byte for byte as before Task 9j): SiteHero's dark
 *  fill, the tiles' tints. */
const HERO_GRADIENT = 'linear-gradient(135deg, #6F8FB3 0%, #2E4360 100%)';
const GRADIENTS = [
  'linear-gradient(135deg, #DBEDF8 0%, #9CC3E6 100%)',
  'linear-gradient(135deg, #E3E9F0 0%, #A9B7C9 100%)',
  'linear-gradient(135deg, #D6EEE6 0%, #9ACBB9 100%)',
];
/** Task 9j J3 (user, 2026-12-09: "preferred not using colorful placeholders in the sub-window for abstract content"): a
 *  hero or tile with no photo is a flat block of the skeleton's neutral grey (`ionos/neutral-grey-200`, the placeholder
 *  of the IONOS pieces): no hue, no gradient. */
const PLACEHOLDER = SKELETON;
const name = (size = 7): CSSProperties => ({ fontSize: size, fontWeight: 600, lineHeight: 1.2, whiteSpace: 'nowrap' });
/** Fix wave W8: a name in a row with other elements shrinks and ellipsises instead of running under them. */
const ELLIPSIS: CSSProperties = { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
/** The brand's accent for a selected item and a price (fix wave W10: these layouts are brand content, never the AI token). */
const BRAND_BLUE = BUTTON_BLUE;
const label = (size = 5): CSSProperties => ({ fontSize: size, fontWeight: 400, lineHeight: 1.2, color: TEXT_SUBTLE });

/** A photo (`Img`, cover; its block as before Task 9j, the scrim over it when asked) or, with none, the neutral
 *  placeholder block (no scrim: there is no photo to darken) that fills its parent. */
function Photo({ src, tone = 0, scrim, dark, children }: { src?: string; tone?: number; scrim?: boolean; dark?: boolean; children?: ReactNode }) {
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: src ? (dark ? HERO_GRADIENT : GRADIENTS[tone % 3]) : PLACEHOLDER }}>
      {src ? <Img src={src} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
      {scrim && src ? <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,20,50,0.55) 0%, rgba(0,20,50,0) 70%)' }} /> : null}
      {children}
    </div>
  );
}
/** A thin text stand-in. */
const Line = ({ w, h = 4, tone = SKELETON }: { w: number | `${number}%`; h?: number; tone?: string }) => (
  <div style={{ width: w, height: h, borderRadius: 999, backgroundColor: tone, flexShrink: 0 }} />
);
const Pill = ({ children, fill, ink }: { children: ReactNode; fill: string; ink: string }) => (
  <span style={{ ...label(5), backgroundColor: fill, color: ink, borderRadius: 999, padding: '2px 5px', whiteSpace: 'nowrap', flexShrink: 0 }}>{children}</span>
);
const Disc = ({ size = 11, fill = SKELETON }: { size?: number; fill?: string }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', backgroundColor: fill, flexShrink: 0 }} />
);

/**
 * Task 6c (user 2026-12-18, "fixed, reusable layouts filled with real words instead of skeleton bars"): `links` as words,
 * `text` and `services` draw the site's words where it would draw bars (a service with a small glyph, not the grey disc).
 * Inside a `ShellPage` (ContainerShell: the customer's site as a page on the shell, which requires `links` and `services`)
 * a missing one draws nothing, never a bar. No template word (fix round 1, R34: the page's words are the brief's, in its
 * market). Everywhere else without them (a MomentLayout window, `ShellSite`, a stored run) the bars stay, byte for byte.
 */
export const SitePageWords = createContext(false);

/**
 * Task 6g: on a `ShellPage`, where the floating highlight (the mobile page) begins over the page, in board px from the
 * page's content box: its left edge and its top. The page keeps its headline, its call to action and its nav words left
 * of `left` (6e c1405037: the phone covered the hero's headline). Null when nothing floats over the page.
 */
export const SitePageClear = createContext<{ left: number; top: number } | null>(null);

/** Task 6g: a site's own colour, from its name (no colour is a prop): a deep tone that carries white words (contrast
 *  ≥ 7 : 1), the same for the desktop page and its mobile view, another for another business. */
const SITE_COLOURS = ['#0B5563', '#0B6E4F', '#7A3E14', '#5B2A86', '#003D8F', '#8C2F39'] as const;
export function siteColour(name: string): string {
  let h = 0x811c9dc5;
  for (const ch of name) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) >>> 0; }
  return SITE_COLOURS[h % SITE_COLOURS.length]!;
}

export type SiteHeroProps = {
  name: string; headline: string; cta?: string; photo?: string;
  /** The nav: a count of bars (default 3), or the link words (up to 4). */
  links?: number | string[];
  /** A line under the headline (words; without it a bar, or nothing on a ShellPage). */
  text?: string;
  /** The three-item row under the hero: words, each after a small glyph (without them bars, or nothing on a ShellPage). */
  services?: string[];
};

/** Nav, a full-width hero with the headline over it, a three-item feature row. */
export function SiteHero(props: SiteHeroProps) {
  const page = useContext(SitePageWords);
  const clear = useContext(SitePageClear);
  if (page) return <SitePage {...props} clear={clear} />;
  return <SiteHeroBoard {...props} page={false} />;
}

/** The estimated width of a word in board px (Overpass, `textFit.ts`), with its slack. */
const boardW = (s: string, size: number, weight = 400) => textWidth(s, size, weight) * FIT_SLACK + 1;
/** Fix round 1: a one-line board slot's size: `size`, else shrunk to fit `room`, to 85 % at least (then its ellipsis). */
const boardFit = (s: string, size: number, room: number, weight = 600) =>
  Math.max(Math.round(size * 0.85 * 100) / 100, Math.min(size, Math.floor((room / boardW(s, size, weight)) * size * 100) / 100));

/**
 * Task 6g: the customer's page on a `ShellPage`, text first. The nav (the name, the links that fit whole left of the
 * floating highlight), a hero: with a `photo` the photo with the headline over it, else (6e: a grey block with an image
 * glyph) a block in the site's own colour (`siteColour`) with the headline, the line and the call to action; then the
 * service row. The headline, the line and the call to action keep left of the highlight (`SitePageClear`), and wrap
 * whole (hyphenated only where a word is wider than its line). No template word, no bar, no grey placeholder.
 */
function SitePage({ name: siteName, headline, cta, photo, links, text, services, clear }: SiteHeroProps & { clear: { left: number; top: number } | null }) {
  const colour = siteColour(siteName);
  const W = 250 - 24;
  // the room left of the highlight, where it reaches the part of the page in question (its top above that part's foot)
  const leftOf = (foot: number) => (clear && clear.top < foot ? Math.max(60, clear.left - 8) : W);
  const navRoom = leftOf(18);
  const linkWords = Array.isArray(links) ? links.slice(0, 4) : [];
  const nameW = Math.min(boardW(siteName, 7, 600), W * 0.45);
  const navCta = !!photo && !!cta && nameW + 6 + boardW(cta, 5, 600) + 12 <= navRoom;
  const used = nameW + (navCta ? boardW(cta!, 5, 600) + 12 + 6 : 0);
  const shownLinks = linkWords.reduce<string[]>((acc, w) => {
    const taken = acc.reduce((a, x) => a + boardW(x, 5) + 6, 0);
    return used + 6 + taken + boardW(w, 5) + 6 <= navRoom ? [...acc, w] : acc;
  }, []);
  const heroText = Math.min(W - 24, leftOf(200) - 12);
  const sub = (tone: string) => (text
    ? <div data-site-text="" style={{ ...label(6), color: tone, marginTop: 4, maxWidth: heroText, whiteSpace: 'normal', hyphens: 'manual', overflowWrap: 'anywhere', ...clampLines(2) }}>{wrapBoard(text, heroText, 6)}</div>
    : null);
  const ctaButton = (fill: string, ink: string) => (cta && !navCta ? (
    <div data-site-cta="" style={{ marginTop: 7, alignSelf: 'flex-start', maxWidth: heroText, ...label(5.5), fontSize: boardFit(cta, 5.5, heroText - 14, 600), fontWeight: 600, backgroundColor: fill, color: ink, borderRadius: RADIUS_BUTTON / 2, padding: '3px 7px', boxSizing: 'border-box', ...ELLIPSIS }}>{cta}</div>
  ) : null);
  const nav = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingBottom: 4, flexShrink: 0 }}>
      <span style={{ ...name(7), ...ELLIPSIS, maxWidth: nameW }}>{siteName}</span>
      <div style={{ flex: 1 }} />
      {shownLinks.map((w, i) => <span key={i} style={{ ...label(5), color: INK, flexShrink: 0, whiteSpace: 'nowrap' }}>{w}</span>)}
      {/* the nav's right end stops where the highlight begins */}
      {navCta ? <span data-site-cta="" style={{ ...label(5), backgroundColor: BUTTON_BLUE, color: SURFACE_BASE, borderRadius: RADIUS_BUTTON, padding: '2px 6px', fontWeight: 600, whiteSpace: 'nowrap' }}>{cta}</span> : null}
      <div style={{ width: Math.max(0, W - navRoom), flexShrink: 0 }} />
    </div>
  );
  if (photo) {
    // Task 7 (UDS-286 part 2: a frame-hero image is this page's photo): services that do not fit their third of the row
    // whole, or that would run under the highlight, keep left of it, as the list does without a photo, and wrap whole (a
    // long word hyphenated) instead of an ellipsis. Fix round 1 (R56): services that fit keep the row as it was (05db36c,
    // byte for byte), so a stored run re-renders unchanged.
    const limit = leftOf(260);
    const third = (W - 2 * 6) / 3;
    const fits = (services ?? []).slice(0, 3).every((s, k) => !s || (boardW(s, 6, 600) <= third - 9 - 3 && k * (third + 6) + 12 + boardW(s, 6, 600) <= limit));
    const rowW = Math.min(W, limit + 4);
    const tileText = (rowW - 2 * 6) / 3 - 9 - 3;
    return (
      <div style={ROOT_OPEN}>
        {nav}
        <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
          <Bleed top={false}>
            <div style={{ height: '100%' }}>
              <Photo src={photo} dark scrim>
                <div style={{ position: 'absolute', left: 12, bottom: 8, width: heroText, color: SURFACE_BASE }}>
                  <div data-site-headline="" style={{ ...name(9), whiteSpace: 'normal', hyphens: 'manual', overflowWrap: 'anywhere', textShadow: '0 1px 2px rgba(0,0,0,0.4)', ...clampLines(3) }}>{wrapBoard(headline, heroText, 9, 600)}</div>
                  {sub('rgba(255,255,255,0.85)')}
                  {ctaButton(SURFACE_BASE, INK)}
                </div>
              </Photo>
            </div>
          </Bleed>
        </div>
        {fits ? (
          <div style={{ display: 'flex', gap: 6, paddingTop: 6, flexShrink: 0 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 3, minWidth: 0 }}>
                {services?.[i] ? <><div data-site-service="" style={{ display: 'flex', flexShrink: 0 }}><FlatIcon svg={serviceGlyph} size={9} colour={BUTTON_BLUE} /></div><span style={{ ...label(6), color: INK, fontWeight: 600, ...ELLIPSIS }}>{services[i]}</span></> : null}
              </div>
            ))}
          </div>
        ) : (
          <div data-site-services="" style={{ display: 'flex', gap: 6, paddingTop: 6, flexShrink: 0, width: rowW }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 3, minWidth: 0 }}>
                {services?.[i] ? <><div data-site-service="" style={{ display: 'flex', flexShrink: 0 }}><FlatIcon svg={serviceGlyph} size={9} colour={BUTTON_BLUE} /></div><span style={{ ...label(6), color: INK, fontWeight: 600, minWidth: 0, whiteSpace: 'normal', hyphens: 'manual', overflowWrap: 'anywhere', ...clampLines(3) }}>{wrapBoard(services[i], tileText, 6, 600)}</span></> : null}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
  // fix round 1 (review: "a mostly empty colour slab"): text first, the hero at its own height, then the services as the
  // page's next section, one card each, sharing the page's height (up to 44 board px each) left of the highlight
  const list = (services ?? []).slice(0, 3);
  const listW = Math.min(W, leftOf(260) + 4);
  return (
    <div style={ROOT_OPEN}>
      {nav}
      <div style={{ flexShrink: 0, display: 'flex' }}>
        <Bleed top={false}>
          <div data-site-hero="" style={{ boxSizing: 'border-box', backgroundColor: colour, padding: '14px 12px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <div data-site-headline="" style={{ ...name(11), color: SURFACE_BASE, width: heroText, whiteSpace: 'normal', hyphens: 'manual', overflowWrap: 'anywhere', ...clampLines(3) }}>{wrapBoard(headline, heroText, 11, 600)}</div>
            {sub('rgba(255,255,255,0.88)')}
            {ctaButton(SURFACE_BASE, colour)}
          </div>
        </Bleed>
      </div>
      {list.length ? (
        <div data-site-services="" style={{ flex: 1, minHeight: 0, width: listW, display: 'flex', flexDirection: 'column', gap: 5, padding: '7px 0 2px' }}>
          {list.map((w, i) => (
            <div key={i} style={{ flex: '1 1 0', maxHeight: 44, minHeight: 0, display: 'flex', alignItems: 'center', gap: 7, minWidth: 0, padding: '0 8px', borderRadius: 5, backgroundColor: SURFACE_SUBTLE }}>
              <div data-site-service="" style={{ width: 20, height: 20, borderRadius: 999, backgroundColor: colour, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FlatIcon svg={serviceGlyph} size={12} colour={SURFACE_BASE} />
              </div>
              <span style={{ ...label(8.5), color: INK, fontWeight: 600, minWidth: 0, ...ELLIPSIS, fontSize: boardFit(w, 8.5, listW - 40) }}>{w}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
const clampLines = (n: number): CSSProperties => ({ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: n, overflow: 'hidden' });
/** `s` with soft hyphens in the words wider than `room` board px. */
const wrapBoard = (s: string, room: number, size: number, weight = 400) =>
  s.split(/(\s+)/).map((w) => (!w.trim() || boardW(w, size, weight) <= room ? w : hyphenate(w, copyLang()))).join('');

/** The board layout as before Task 6g (a MomentLayout window, `ShellSite`, a stored run: byte for byte). */
function SiteHeroBoard({ name: siteName, headline, cta, photo, links, text, services, page }: SiteHeroProps & { page: boolean }) {
  const count = typeof links === 'number' ? links : 3;
  const linkWords = Array.isArray(links) ? links.slice(0, 4) : page ? [] : null;
  const rowWords = services ?? (page ? [] : null);
  const sub = (tone: string) => (text
    ? <div style={{ ...label(5), color: tone, marginTop: 3, ...ELLIPSIS }}>{text}</div>
    : page ? null : <div style={{ marginTop: 4 }}><Line w={60} h={3} tone={tone === INK ? SURFACE_BASE : 'rgba(255,255,255,0.7)'} /></div>);
  return (
    <div style={ROOT_OPEN}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingBottom: 4, flexShrink: 0 }}>
        <span style={{ ...name(7), ...ELLIPSIS }}>{siteName}</span>
        <div style={{ flex: 1 }} />
        {linkWords
          ? linkWords.map((w, i) => <span key={i} style={{ ...label(5), color: INK, flexShrink: 1, ...ELLIPSIS }}>{w}</span>)
          : Array.from({ length: Math.max(0, Math.min(count, 5)) }, (_, i) => <SkeletonBar key={i} width={14} tone="grey" />)}
        {cta ? <span style={{ ...label(5), backgroundColor: BUTTON_BLUE, color: SURFACE_BASE, borderRadius: RADIUS_BUTTON, padding: '2px 6px', fontWeight: 600, whiteSpace: 'nowrap' }}>{cta}</span> : null}
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
        <Bleed top={false}>
          <div style={{ height: '100%' }}>
          <Photo src={photo} dark scrim>
            {photo ? (
              <div style={{ position: 'absolute', left: 12, right: 12, bottom: 8, color: SURFACE_BASE }}>
                <div style={{ ...name(9), whiteSpace: 'normal', textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}>{headline}</div>
                {sub('rgba(255,255,255,0.85)')}
              </div>
            ) : (
              // Task 9j J3: on the light neutral block the headline is ink (11.6 : 1 on the grey), its bar white
              <div style={{ position: 'absolute', left: 12, right: 12, bottom: 8, color: INK }}>
                <div style={{ ...name(9), whiteSpace: 'normal' }}>{headline}</div>
                {sub(INK)}
              </div>
            )}
          </Photo>
          </div>
        </Bleed>
      </div>
      <div style={{ display: 'flex', gap: 6, paddingTop: 6, flexShrink: 0 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 3, minWidth: 0 }}>
            {rowWords
              ? (rowWords[i] ? <><div data-site-service="" style={{ display: 'flex', flexShrink: 0 }}><FlatIcon svg={serviceGlyph} size={9} colour={BUTTON_BLUE} /></div><span style={{ ...label(6), color: INK, fontWeight: 600, ...ELLIPSIS }}>{rowWords[i]}</span></> : null)
              : <><Disc /><div style={{ flex: 1 }}><Line w="100%" h={3} /></div></>}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Nav with a search bar shape, category chips, up to three product cards (the photo bleeds inside each card). */
export function ShopGrid({ name: shopName, chips, products }:
  { name: string; chips?: string[]; products: Array<{ name: string; price: string; photo?: string }> }) {
  const cards: Array<{ name: string; price: string; photo?: string } | null> =
    [0, 1, 2].map((i) => products[i] ?? null);
  return (
    <div style={ROOT}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
        <span style={{ ...name(7), ...ELLIPSIS }}>{shopName}</span>
        <div style={{ flex: 1, height: 9, borderRadius: 3, backgroundColor: SURFACE_SUBTLE, display: 'flex', alignItems: 'center', padding: '0 4px', gap: 3 }}>
          <Disc size={4} fill={SKELETON} /><Line w={24} h={3} />
        </div>
        <Disc size={7} fill={SKELETON} />
      </div>
      {chips && chips.length > 0 ? (
        <div style={{ display: 'flex', gap: 3, paddingTop: 4, flexShrink: 0 }}>
          {chips.slice(0, 4).map((c, i) => <Pill key={i} fill={i === 0 ? INK : SURFACE_SUBTLE} ink={i === 0 ? SURFACE_BASE : INK}>{c}</Pill>)}
        </div>
      ) : null}
      <div style={{ display: 'flex', gap: 5, paddingTop: 5, flex: 1, minHeight: 0 }}>
        {cards.map((p, i) => (
          <div key={i} data-card="" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', border: `1px solid ${BORDER_BASE}`, borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ flex: 1, minHeight: 0 }}><Photo src={p?.photo} tone={i} /></div>
            <div style={{ padding: '3px 4px', flexShrink: 0 }}>
              {p ? (
                <>
                  <div style={{ ...label(5), color: INK, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                  <div style={{ ...label(5), color: BRAND_BLUE, fontWeight: 600, marginTop: 1 }}>{p.price}</div>
                </>
              ) : (
                <><Line w="70%" h={3} /><div style={{ height: 3 }} /><Line w="40%" h={3} /></>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** A third of services (the first selected, with its words; the others bars), two thirds of calendar (digits, weekday
 *  bars), time slots and the call to action. Fix wave W4: a `photo` (a hybrid's) is a full-bleed header strip across
 *  the top of the window body (about a quarter of it), the two columns below with two calendar weeks; without one the
 *  markup is unchanged. */
export function BookingSplit({ services, month, slots, selectedSlot, cta, photo }:
  { services: Array<{ name: string; meta?: string }>; month: string; slots: string[]; selectedSlot?: number; cta?: string; photo?: string }) {
  const first = services[0];
  // under a photo strip two weeks, so the slots and the CTA keep their room
  const DAYS = Array.from({ length: photo ? 14 : 21 }, (_, i) => i + 11);
  const columns = (
    <div style={{ ...ROOT, flexDirection: 'row', gap: 8, ...(photo ? { height: 'auto', flex: 1 } : {}) }}>
      <div style={{ width: '33%', flexShrink: 0, backgroundColor: SURFACE_SUBTLE, borderRadius: 4, padding: 5, display: 'flex', flexDirection: 'column', gap: 6, minHeight: 0, overflow: 'hidden' }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ minHeight: 21, boxSizing: 'border-box', backgroundColor: SURFACE_BASE, boxShadow: i === 0 ? `inset 2px 0 0 ${BRAND_BLUE}` : undefined, borderRadius: 3, padding: '4px 4px' }}>
            {i === 0 && first ? (
              <>
                <div style={{ ...label(5), color: INK, fontWeight: 600 }}>{first.name}</div>
                {first.meta ? <div style={label(4)}>{first.meta}</div> : null}
              </>
            ) : (
              <><Line w="80%" h={3} /><div style={{ height: 3 }} /><Line w="50%" h={3} /></>
            )}
          </div>
        ))}
      </div>
      <div style={{ flex: 1, minWidth: 0, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 7 }}>
        <div style={{ ...name(6), color: INK }}>{month}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', rowGap: 6, columnGap: 2, justifyItems: 'center', alignItems: 'center' }}>
          {Array.from({ length: 7 }, (_, i) => <Line key={`w${i}`} w={7} h={3} />)}
          {DAYS.map((d, i) => (
            i === 4
              ? <div key={d} style={{ ...label(5), width: 9, height: 9, borderRadius: '50%', backgroundColor: BRAND_BLUE, color: SURFACE_BASE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>{d}</div>
              : <div key={d} style={{ ...label(5), color: i % 7 === 6 || i === 3 ? TEXT_MUTED : INK, lineHeight: '9px' }}>{d}</div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          {slots.slice(0, 4).map((t, i) => {
            const on = i === selectedSlot;
            return <span key={i} style={{ ...label(5), border: `1px solid ${on ? BRAND_BLUE : BORDER_BASE}`, color: on ? BRAND_BLUE : INK, ...(on ? { fontWeight: 600 } : {}), borderRadius: 3, padding: '1px 4px', whiteSpace: 'nowrap' }}>{t}</span>;
          })}
        </div>
        {cta ? <div style={{ marginTop: 'auto' }}><span style={{ ...label(5), backgroundColor: BUTTON_BLUE, color: SURFACE_BASE, fontWeight: 600, borderRadius: RADIUS_BUTTON, padding: '2px 7px', whiteSpace: 'nowrap', display: 'inline-block' }}>{cta}</span></div> : null}
      </div>
    </div>
  );
  if (!photo) return columns;
  // The strip opens the body (first child all the way up), so `Bleed top` reaches the body's top edge; nothing between
  // it and the body clips or pads (ROOT_OPEN). 18 % of the content box + the 12 px it bleeds up ≈ a quarter of the body.
  return (
    <div style={{ ...ROOT_OPEN, gap: 6 }}>
      <div style={{ height: '18%', flexShrink: 0, display: 'flex' }}>
        <Bleed top>
          <div style={{ height: '100%' }}><Photo src={photo} /></div>
        </Bleed>
      </div>
      {columns}
    </div>
  );
}

/** A centred name (and tagline) over a three-column masonry gallery. */
export function PortfolioGallery({ name: ownerName, tagline, photos }:
  { name: string; tagline?: string; photos?: string[] }) {
  // heights per column (flex weights), mirrored from the preview: tall/short, short/tall, tallest/short
  const cols = [[11, 7], [7, 11], [13, 5]];
  let n = 0;
  return (
    <div style={ROOT}>
      <div style={{ textAlign: 'center', paddingBottom: 4, flexShrink: 0 }}>
        <div style={{ ...name(8), letterSpacing: 0.3 }}>{ownerName}</div>
        {tagline ? <div style={{ ...label(4), letterSpacing: 1.2, marginTop: 1 }}>{tagline}</div> : null}
      </div>
      <div style={{ display: 'flex', gap: 3, flex: 1, minHeight: 0 }}>
        {cols.map((col, c) => (
          <div key={c} data-col="" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
            {col.map((weight, r) => {
              const i = n++;
              return <div key={r} style={{ flex: weight, minHeight: 0, borderRadius: 3, overflow: 'hidden' }}><Photo src={photos?.[i]} tone={i} /></div>;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/** For an `AppWindow`: icon rail, title, up to three figure tiles, a bar chart with one highlighted bar. */
export function AppDashboard({ title, figures }: { title: string; figures: Array<{ label: string; value: string }> }) {
  const bars = [30, 45, 38, 62, 55, 80, 70];
  return (
    <div style={{ ...ROOT, flexDirection: 'row', gap: 8 }}>
      <div style={{ width: 16, flexShrink: 0, backgroundColor: SURFACE_SUBTLE, borderRadius: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, paddingTop: 6 }}>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: i === 0 ? BRAND_BLUE : SKELETON }} />)}
      </div>
      <div style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
        <div style={{ ...name(7), ...ELLIPSIS }}>{title}</div>
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          {figures.slice(0, 3).map((f, i) => (
            <div key={i} style={{ flex: 1, minWidth: 0, backgroundColor: SURFACE_SUBTLE, borderRadius: 4, padding: '3px 4px' }}>
              <div style={{ ...label(4), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.label}</div>
              <div style={{ ...name(7), overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.value}</div>
            </div>
          ))}
        </div>
        <div style={{ flex: 1, minHeight: 0, border: `1px solid ${BORDER_BASE}`, borderRadius: 4, padding: 5, display: 'flex', alignItems: 'flex-end', gap: 4 }}>
          {bars.map((v, i) => <div key={i} style={{ flex: 1, height: `${v}%`, borderRadius: 2, backgroundColor: i === 5 ? BRAND_BLUE : SKELETON }} />)}
        </div>
      </div>
    </div>
  );
}

/** For an `AppWindow`: folder rail, message list (one selected), reading pane with the subject and body bars. */
export function MailPanes({ folders, rows, selected, subject }:
  { folders?: string[]; rows: Array<{ title: string }>; selected?: number; subject: string }) {
  return (
    <div style={{ ...ROOT, flexDirection: 'row', gap: 6 }}>
      <div style={{ width: 38, flexShrink: 0, backgroundColor: SURFACE_SUBTLE, borderRadius: 4, padding: '5px 4px', display: 'flex', flexDirection: 'column', gap: 5, overflow: 'hidden' }}>
        {folders && folders.length > 0
          ? folders.slice(0, 4).map((f, i) => <div key={i} style={{ ...label(5), color: i === 0 ? BRAND_BLUE : TEXT_SUBTLE, ...(i === 0 ? { fontWeight: 600 } : {}), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f}</div>)
          : [0, 1, 2, 3].map((i) => <Line key={i} w={i === 0 ? '80%' : '60%'} h={3} tone={i === 0 ? BRAND_BLUE : SKELETON} />)}
      </div>
      <div style={{ width: 70, flexShrink: 0, borderRight: `1px solid ${BORDER_BASE}`, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {rows.slice(0, 5).map((r, i) => (
          <div key={i} style={{ padding: '4px 4px', borderBottom: `1px solid ${SURFACE_SUBTLE}`, backgroundColor: i === selected ? '#EAF2FC' : 'transparent', boxShadow: i === selected ? `inset 2px 0 0 ${BRAND_BLUE}` : undefined }}>
            <div style={{ ...label(5), color: INK, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.title}</div>
            <div style={{ marginTop: 2 }}><Line w={`${80 - i * 8}%`} h={3} /></div>
          </div>
        ))}
      </div>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <div style={{ ...name(6), ...ELLIPSIS }}>{subject}</div>
        <div style={{ height: 2 }} />
        <Line w="95%" h={3} /><Line w="88%" h={3} /><Line w="70%" h={3} />
        <div style={{ height: 3 }} />
        <Line w="92%" h={3} /><Line w="84%" h={3} /><Line w="76%" h={3} /><Line w="50%" h={3} />
        <div style={{ height: 3 }} />
        <Line w="90%" h={3} /><Line w="80%" h={3} /><Line w="64%" h={3} />
        <div style={{ height: 3 }} />
        <Line w="86%" h={3} /><Line w="40%" h={3} />
      </div>
    </div>
  );
}
