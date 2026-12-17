import type { ReactNode } from 'react';
import { svgData as ionosMark } from '@ionos-web-design-system/icon/brandmark/ionos-mono-dark';
import { svgData as performance } from '@ionos-web-design-system/icon/system/performance';
import { svgData as layout } from '@ionos-web-design-system/icon/system/layout';
import { svgData as pen } from '@ionos-web-design-system/icon/system/pen';
import { svgData as image } from '@ionos-web-design-system/icon/system/image';
import { svgData as colorPalette } from '@ionos-web-design-system/icon/system/color-palette';
import { svgData as chat } from '@ionos-web-design-system/icon/system/chat';
import { FlatIcon } from '../promptWindow.icons';
import { AREA_FILL, AREA_RADIUS, AREA_SHADOW, SHELL_GRADIENT, SHELL_LOGO_TILE, SHELL_RADIUS, SHELL_RAIL, SHELL_RAIL_GLYPH, TEXT_INVERT } from './tokens';

/**
 * The UDS `system` glyphs the rail may show, by name. `comment` is not a UDS icon name; `chat` is its closest. An unknown
 * name throws, so a misspelled glyph fails the still gate rather than drawing an empty button.
 */
const RAIL_SVG: Record<string, string> = {
  performance, layout, pen, image, 'color-palette': colorPalette, comment: chat, chat,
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
 * The decorative IONOS product frame: a dark-to-blue shell, an icon rail with the logo tile, and 1 to 3 light function
 * areas (the customer's site, panels). Layout only: the only brand mark in it is the logo. The areas' content is the
 * caller's and is never styled here.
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

  const box = (n: ReactNode, i: number, main: boolean): ReactNode => (
    <div key={i} data-area="" style={{
      flex: main ? 2 : 1, minWidth: 0, boxSizing: 'border-box', position: 'relative', overflow: 'hidden',
      height: main && cutBottom ? `calc(100% + ${CUT_EXTRA}px)` : '100%',
      backgroundColor: AREA_FILL, borderRadius: AREA_RADIUS, boxShadow: AREA_SHADOW,
    }}>{n}</div>
  );
  const [main, ...rest] = areas;
  const others = areaDirection === 'column'
    ? [rest.length ? (
      <div key="col" style={{ flex: 1, minWidth: 0, height: '100%', display: 'flex', flexDirection: 'column', gap: GUTTER }}>
        {rest.map((n, i) => (
          <div key={i} data-area="" style={{
            flex: 1, minHeight: 0, boxSizing: 'border-box', position: 'relative', overflow: 'hidden',
            backgroundColor: AREA_FILL, borderRadius: AREA_RADIUS, boxShadow: AREA_SHADOW,
          }}>{n}</div>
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
