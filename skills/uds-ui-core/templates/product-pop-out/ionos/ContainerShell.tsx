import { createContext, isValidElement, useContext, type ReactNode } from 'react';
import { svgData as ionosMark } from '@ionos-web-design-system/icon/brandmark/ionos-mono-dark';
import { svgData as performance } from '@ionos-web-design-system/icon/system/performance';
import { svgData as layout } from '@ionos-web-design-system/icon/system/layout';
import { svgData as pen } from '@ionos-web-design-system/icon/system/pen';
import { svgData as image } from '@ionos-web-design-system/icon/system/image';
import { svgData as colorPalette } from '@ionos-web-design-system/icon/system/color-palette';
import { svgData as chat } from '@ionos-web-design-system/icon/system/chat';
import { svgData as server } from '@ionos-web-design-system/icon/system/server';
import { svgData as database } from '@ionos-web-design-system/icon/system/database';
import { svgData as cloud } from '@ionos-web-design-system/icon/system/cloud';
import { svgData as globe } from '@ionos-web-design-system/icon/system/globe';
import { svgData as shield } from '@ionos-web-design-system/icon/system/shield';
import { svgData as lock } from '@ionos-web-design-system/icon/system/lock';
import { svgData as envelope } from '@ionos-web-design-system/icon/system/envelope';
import { svgData as cart } from '@ionos-web-design-system/icon/system/cart';
import { svgData as contacts } from '@ionos-web-design-system/icon/system/contacts';
import { svgData as userGroup } from '@ionos-web-design-system/icon/system/user-group';
import { svgData as gear } from '@ionos-web-design-system/icon/system/gear';
import { svgData as home } from '@ionos-web-design-system/icon/system/home';
import { svgData as documentGlyph } from '@ionos-web-design-system/icon/system/document';
import { svgData as folder } from '@ionos-web-design-system/icon/system/folder';
import { svgData as calendar } from '@ionos-web-design-system/icon/system/calendar';
import { FlatIcon } from '../promptWindow.icons';
import { BleedInset } from './windowInset';
import { SiteHero, SitePageClear, SitePageWords } from './siteLayouts';
import { useHighlightZone } from './compactFrame';
import { AREA_FILL, AREA_RADIUS, AREA_SHADOW, SHELL_GRADIENT, SHELL_LOGO_TILE, SHELL_RADIUS, SHELL_RAIL, SHELL_RAIL_GLYPH, SURFACE_BASE, TEXT_INVERT } from './tokens';

/**
 * The UDS `system` glyphs the rail may show, by their UDS names (icon 0.43 here and the render workspace's 0.44 both
 * carry them). `comment` is not a UDS icon name; `chat` is its closest. R9 (controller, 2026-12-17): the product and
 * hosting glyphs, so the rail can follow a product's navigation; UDS has no chart or analytics glyph (`performance` is
 * the gauge). An unknown name throws, so a misspelled glyph fails the still gate rather than drawing an empty button.
 */
const RAIL_SVG: Record<string, string> = {
  performance, layout, pen, image, 'color-palette': colorPalette, comment: chat, chat,
  server, database, cloud, globe, shield, lock, envelope, cart, contacts, 'user-group': userGroup, gear, home,
  document: documentGlyph, folder, calendar,
};
const DEFAULT_ICONS = ['performance', 'layout', 'pen', 'image', 'color-palette', 'comment'];

/** Figma "IONOS Config" (563 × 415 board): rail 69 wide, icons from y 89, 48 × 40 buttons 2 apart, 24 px gutters. */
const RAIL_W_RATIO = 69 / 563;
const RAIL_MIN = 56;
const ICONS_TOP_RATIO = 89 / 415;
const BUTTON_W = 48;
const BUTTON_H = 40;
const BUTTON_GAP = 2;
const GLYPH = 24;
const BOARD_RAIL_W = 69;
/** Gap between the logo tile and the first button, at board scale. */
const FIRST_GAP = 20;
const GUTTER = 24;
/** How far the main area runs past the shell's bottom edge when cut (the shell clips it). */
const CUT_EXTRA = 240;

/**
 * An area's box in shell px, for what is placed in it (`ShellSite`): its `width` and `height` (the main area's includes
 * the part past the shell's bottom edge when cut) and `visible`, from its top to where the shell stops showing it.
 */
/** Task 6g: `x`, `y` the area's offset in the shell (the shell fills its window), for `ShellPage`'s clear zone. */
type AreaBox = { width: number; height: number; visible: number; x?: number; y?: number };
const ShellArea = createContext<AreaBox | undefined>(undefined);

/** R8: the board-px width a site layout is laid out at in an area (they are drawn for a ~240 px window body) and its
 *  padding (a window body's inset, which the hero's `Bleed` cancels). */
const SITE_W = 250;
const SITE_PAD = 12;

/**
 * R8 (controller, 2026-12-17): a customer's site in a ContainerShell area. One `siteLayouts` layout (`SiteHero`, `ShopGrid`,
 * `BookingSplit`, `PortfolioGallery`) as its child: laid out `SITE_W` board px wide and scaled to the area's width, padded
 * with a window body's inset (its hero's `Bleed` runs edge to edge), from the area's top. On a cut work surface it runs to
 * the shell's bottom edge with no bottom padding, so its last row meets the edge as if the page went on (the board's cut)
 * and nothing is lost: SiteHero's headline sits at its hero's bottom and BookingSplit's call to action is its last row, so
 * a site as tall as the cut area (or any deeper than the edge) loses them. Else it fills the area. Outside a
 * ContainerShell area it throws.
 */
export function ShellSite({ children }: { children: ReactNode }) {
  const area = useContext(ShellArea);
  if (!area) throw new Error('ShellSite goes in a ContainerShell area');
  const k = area.width / SITE_W;
  const cut = area.height > area.visible;
  return (
    <div data-shell-site="" style={{
      position: 'absolute', left: 0, top: 0, width: SITE_W, height: (cut ? area.visible : area.height) / k,
      boxSizing: 'border-box', padding: cut ? `${SITE_PAD}px ${SITE_PAD}px 0` : SITE_PAD,
      transform: `scale(${k})`, transformOrigin: '0 0',
    }}>
      <BleedInset.Provider value={SITE_PAD}>{children}</BleedInset.Provider>
    </div>
  );
}

export type ShellPageProps = {
  name: string; headline: string; cta?: string; photo?: string; text?: string;
  /** The site's nav links, the brief's words (2–3). */
  links: string[];
  /** The three services under the hero, the brief's words. */
  services: string[];
};

/**
 * Task 6c (gallery rounds 3–4, user 2026-12-18: "remove the light container …, content sit directly on the shell with
 * shadow effect"; then "show the mobile screen on floating highlighting spot instead"): the customer's site as a white
 * page directly on the shell, in the light area's place, with the areas' shadow. The area holding it is bare (the shell's
 * own gradient, no light fill, nothing clipped). The page is the `SiteHero` layout with the site's words, laid out as
 * `ShellSite` lays it out; `links` and `services` are required (fix round 1, R34: the brief's words, never a template
 * default), and the page draws no bar. A mobile view is never drawn here: it is the floating `MobilePage` highlight
 * beside the frame. Outside a ContainerShell area it throws.
 */
export function ShellPage({ name, headline, cta, photo, text, links, services }: ShellPageProps) {
  const area = useContext(ShellArea);
  if (!area) throw new Error('ShellPage goes in a ContainerShell area');
  // Task 6g: the highlight over the window (the mobile page and its pill), in the page's board px (`ShellSite` lays the
  // site out SITE_W wide and scales it), so the page keeps its headline, call to action and nav words left of it
  const zone = useHighlightZone();
  const k = area.width / SITE_W;
  const clear = zone && area.x !== undefined && area.y !== undefined && zone.x - area.x < area.width
    ? { left: (zone.x - area.x) / k - SITE_PAD, top: (zone.y - area.y) / k - SITE_PAD } : null;
  return (
    <div data-shell-page="" style={{
      position: 'absolute', left: 0, top: 0, width: area.width, height: area.height, overflow: 'hidden',
      backgroundColor: SURFACE_BASE, borderRadius: AREA_RADIUS, boxShadow: AREA_SHADOW,
    }}>
      <SitePageWords.Provider value={true}>
        <SitePageClear.Provider value={clear}>
          <ShellSite>
            <SiteHero name={name} headline={headline} links={links} services={services}
              {...(cta !== undefined ? { cta } : {})} {...(photo !== undefined ? { photo } : {})} {...(text !== undefined ? { text } : {})} />
          </ShellSite>
        </SitePageClear.Provider>
      </SitePageWords.Provider>
    </div>
  );
}

export type ContainerShellProps = {
  width: number;
  height: number;
  railIcons?: string[];
  railPosition?: 'left' | 'top';
  areas: ReactNode[];
  areaDirection?: 'row' | 'column';
  cutBottom?: boolean;
};

/**
 * The decorative IONOS product frame: a blue shell (shell B since Task 6c), an icon rail with the logo tile, and 1 to 3
 * light function areas (panels; the customer's site as a `ShellPage`). Layout only: the only brand mark in it is the logo.
 * The areas' content is the caller's and is never styled here.
 */
export function ContainerShell({
  width, height, railIcons = DEFAULT_ICONS, railPosition, areas, areaDirection = 'row', cutBottom = true,
}: ContainerShellProps) {
  if (areas.length < 1 || areas.length > 3) throw new Error(`ContainerShell takes 1 to 3 areas, got ${areas.length}`);
  const top = (railPosition ?? (width / height < 0.75 ? 'top' : 'left')) === 'top';
  const railW = top ? width : Math.max(RAIL_MIN, Math.round(RAIL_W_RATIO * width));
  const tile = top ? RAIL_MIN : railW;
  const railH = top ? RAIL_MIN : height;

  // The rail's contents scale with the rail (board: rail 69 px, factor 1). In a side rail the factor shrinks, if it must,
  // until the column of buttons fits the shell's height; in a top bar it follows the bar's thickness.
  const n = railIcons.length;
  const wanted = (top ? railH : railW) / BOARD_RAIL_W;
  const TOP_MARGIN = 16;
  const k = top
    ? Math.min(wanted, (width - tile - TOP_MARGIN - GUTTER) / (n * BUTTON_W + (n - 1) * BUTTON_GAP))
    : Math.min(wanted, (height - tile) / (FIRST_GAP + n * (BUTTON_H + BUTTON_GAP)));
  const bw = BUTTON_W * k;
  const bh = BUTTON_H * k;

  const buttons = railIcons.map((name, i) => {
    const svg = RAIL_SVG[name];
    if (!svg) throw new Error(`ContainerShell: unknown rail icon "${name}"`);
    return (
      <div key={`${name}-${i}`} data-rail-icon="" style={{
        width: bw, height: bh, flexShrink: 0, borderRadius: 8 * k, boxSizing: 'border-box',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <FlatIcon svg={svg} size={GLYPH * k} colour={SHELL_RAIL_GLYPH} />
      </div>
    );
  });

  // R8: each area's box in shell px, the flex layout below worked out (main flex 2, the others or their column flex 1,
  // 24 px gaps), handed to what sits in it (ShellSite). The markup is unchanged: a context provider draws nothing.
  const [main, ...rest] = areas;
  const contentW = width - (top ? GUTTER : railW + GUTTER) - GUTTER;
  const contentH = height - ((top ? railH : 0) + GUTTER) - GUTTER;
  const column = areaDirection === 'column' && rest.length > 0;
  const unit = column ? (contentW - GUTTER) / 3 : (contentW - rest.length * GUTTER) / (areas.length + 1);
  const mainBox: AreaBox = {
    width: 2 * unit, height: contentH + (cutBottom ? CUT_EXTRA : 0), visible: contentH + (cutBottom ? GUTTER : 0),
    x: top ? GUTTER : railW + GUTTER, y: (top ? railH : 0) + GUTTER,
  };
  const sideH = column ? (contentH - (rest.length - 1) * GUTTER) / rest.length : contentH;
  const sideBox: AreaBox = { width: unit, height: sideH, visible: sideH };

  // Task 6c: an area holding a `ShellPage` is bare (no light container, no shadow, nothing clipped): the customer's page
  // is the only surface on the shell there, and it carries the shadow itself.
  const bare = (n: ReactNode) => isValidElement(n) && n.type === ShellPage;
  const box = (n: ReactNode, i: number, main: boolean): ReactNode => (
    <div key={i} data-area="" style={{
      flex: main ? 2 : 1, minWidth: 0, boxSizing: 'border-box', position: 'relative', overflow: bare(n) ? 'visible' : 'hidden',
      height: main && cutBottom ? `calc(100% + ${CUT_EXTRA}px)` : '100%',
      ...(bare(n) ? {} : { backgroundColor: AREA_FILL, borderRadius: AREA_RADIUS, boxShadow: AREA_SHADOW }),
    }}><ShellArea.Provider value={main ? mainBox : sideBox}>{n}</ShellArea.Provider></div>
  );
  const others = areaDirection === 'column'
    ? [rest.length ? (
      <div key="col" style={{ flex: 1, minWidth: 0, height: '100%', display: 'flex', flexDirection: 'column', gap: GUTTER }}>
        {rest.map((n, i) => (
          <div key={i} data-area="" style={{
            flex: 1, minHeight: 0, boxSizing: 'border-box', position: 'relative', overflow: 'hidden',
            backgroundColor: AREA_FILL, borderRadius: AREA_RADIUS, boxShadow: AREA_SHADOW,
          }}><ShellArea.Provider value={sideBox}>{n}</ShellArea.Provider></div>
        ))}
      </div>
    ) : null]
    : rest.map((n, i) => box(n, i + 1, false));

  return (
    <div data-shell="" style={{
      position: 'relative', width, height, overflow: 'hidden', boxSizing: 'border-box',
      borderRadius: SHELL_RADIUS, backgroundImage: SHELL_GRADIENT,
    }}>
      <div data-rail="" style={{
        position: 'absolute', left: 0, top: 0, width: railW, height: railH, backgroundColor: SHELL_RAIL, boxSizing: 'border-box',
        display: 'flex', flexDirection: top ? 'row' : 'column', alignItems: 'flex-start',
      }}>
        <div data-logo="" style={{
          width: tile, height: tile, flexShrink: 0, backgroundColor: SHELL_LOGO_TILE,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <FlatIcon svg={ionosMark} size={Math.round(tile * 0.55)} height={Math.round(tile * 0.55 * 44 / 151)} colour={TEXT_INVERT} />
        </div>
        <div style={{
          display: 'flex', flexDirection: top ? 'row' : 'column', gap: BUTTON_GAP * k,
          ...(top
            ? { alignItems: 'center', height: RAIL_MIN, marginLeft: TOP_MARGIN }
            : { alignSelf: 'center', marginTop: Math.max(FIRST_GAP * k, Math.round(ICONS_TOP_RATIO * height) - tile) }),
        }}>{buttons}</div>
      </div>
      <div style={{
        position: 'absolute', left: top ? GUTTER : railW + GUTTER, right: GUTTER, top: (top ? railH : 0) + GUTTER, bottom: GUTTER,
        display: 'flex', flexDirection: 'row', gap: GUTTER, alignItems: 'flex-start',
      }}>
        {box(main, 0, true)}
        {others}
      </div>
    </div>
  );
}
