/**
 * Task 6c: Editor, a section-based site builder or a composer, and a code / deploy variant (prod audit types 5 + 16;
 * 10.5 %). Its own frame, the AppWindow; in the body a toolbar (undo, redo, the device switch, preview, the publish
 * action), the sections panel, and the canvas: the page being edited (a nav from the section names, a hero in the site's
 * colour, a service row, the next section cut by the window's edge) with the selected section ringed and tagged. With
 * `code` the canvas is a code pane (Overpass Mono) over a deploy row. Highlight corner: bottom-left; with `code`
 * bottom-right.
 * Task 6d (R42, the user's ruling: "a website builder or section editor uses the container shell; email and code editors
 * use the app window; the editor layout renders in both"): `frame="shell"` puts the panels in ContainerShell areas (shell
 * B, the stronger area shadow): the work surface (the toolbar over the page or the code pane) first, the sections list in
 * a second area beside it when it has the room; the rail carries a builder's navigation. `frame="app"` (the default) is
 * the AppWindow, unchanged.
 * Template clock: the selection ring draws 28 → 38 %, the page recolours `theme[0]` → `theme[1]` at 45 → 60 % (a
 * highlight's swatch pick at 42 % lands just before); code: the lines type 10 → 45 %, the deploy bar fills 45 → 65 %.
 * Task 6g (6e: code lines clipped at the right; 6e's "grey gallery tiles"; the shell's sections area blank below its
 * list): the page's hero is its own height, the service row takes the room it is given (up to 120 px) and the page's
 * further sections follow by title, spread down the canvas (no placeholder tiles, no slab of colour); a short code file
 * takes a taller line; in the shell the sections share their area's height and a design card (the theme's
 * colours and a type sample) closes it; the code is set at one size that fits its longest line shown (down to 85 %, then
 * the line's ellipsis); every word shows whole (`Fit`, `FitLine`; nav links that do not fit whole are left out).
 * Task 7 (UDS-286 part 2, ruling R51): `site.photo`, a website builder's page hero (a `frame-hero` illustration image),
 * fills the hero behind its words, cover-fitted at the hero's radius under a scrim (20 % black, darker behind the words
 * on the left), the words over it as before; the hero keeps its height and the words their room. Without it the page is
 * byte for byte as before; the code variant draws no page.
 * Task 7b (UDS-286 Part 2 live test: "Fresh Brea…", "Pastries M…", "Innenausb…" at 1280×549): in the shell's narrow work
 * area a service tile leaves its label 68 px beside the glyph (the budget was measured in the app frame, 125 px). A label
 * its tile cannot hold on one line at the fit floor wraps onto two lines (hyphenated where a word needs it); the row is as
 * tall as its lines. A row whose labels fit is byte for byte as before.
 * Task 7b fix round 1: (R72) a wrapped row drops the glyph discs, so each label takes its tile's whole inner width and the
 * row keeps its tiles; (R70) the Editor keeps its words out of the highlight's zone (`useHighlightZone`, as Setup,
 * MasterDetail, DomainSearch and the Console do): a further section's title the card would cover starts past it, the app
 * frame's sections list ends above it, and the code pane ends before a line that would run under it. Where no word lay
 * under the card the render is as before.
 */
import { Img, interpolateColors } from 'remotion';
import { AppWindow } from './AppWindow';
import { ContainerShell } from './ContainerShell';
import { useHighlightZone } from './compactFrame';
import { lineCount, textWidth } from './textFit';
import { Button, C, Fit, FitLine, Glyph, ONE_LINE, OVERPASS, Txt, fitCount, fitText, useBeat } from './layoutKit';

export type EditorProps = {
  product: string; width: number; height: number; frame?: 'app' | 'shell';
  sections: string[]; selected?: number; publish?: string;
  site: { name: string; headline: string; text?: string; cta?: string; photo?: string };
  services?: { label: string; glyph?: string }[];
  theme?: [string, string];
  code?: string[];
};

const BAR = 30;
/** The page's service row: 72 px (its padding 12, a tile's 10 around its 28 px glyph); Task 7b: a wrapped label's line. */
const ROW_H = 72;
const TILE_LH = 16;
/** The shell's geometry, as ContainerShell lays it out: its side rail (a top bar under 0.75 width / height), its 24 px
 *  gutter, two areas (the main one 2 : 1) and the main area's part above the shell's bottom edge (`cutBottom`). */
const SHELL_GUTTER = 24;
function shellBoxes(width: number, height: number) {
  const top = width / height < 0.75;
  const railW = Math.max(56, Math.round((69 / 563) * width));
  const contentW = width - (top ? SHELL_GUTTER : railW + SHELL_GUTTER) - SHELL_GUTTER;
  const contentH = height - ((top ? 56 : 0) + SHELL_GUTTER) - SHELL_GUTTER;
  const unit = (contentW - SHELL_GUTTER) / 3;
  // the content's top-left in the shell (Task 7b R70: the zone is in the window's px)
  const x0 = top ? SHELL_GUTTER : railW + SHELL_GUTTER;
  const y0 = (top ? 56 : 0) + SHELL_GUTTER;
  return { contentW, contentH, mainW: 2 * unit, sideW: unit, visible: contentH + SHELL_GUTTER, x0, y0 };
}
/** The code pane's face: Overpass Mono (agent-svc embeds it for IONOS), then the platform's monospace. */
export const MONO = "'Overpass Mono', 'SFMono-Regular', Menlo, Consolas, monospace";
const KEYWORDS = /^(import|from|export|const|await|return|async|function|default)$/;
/** Task 7: the scrim between a page hero's photo and its white words: 20 % black, darker behind the words on the left. */
const PHOTO_SCRIM = 'linear-gradient(90deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 75%)';

function tint(line: string) {
  const parts = line.split(/('[^']*'|"[^"]*"|\/\/.*$|\b(?:import|from|export|const|await|return|async|function|default)\b)/g);
  return parts.map((p, i) => {
    if (!p) return null;
    const colour = /^['"]/.test(p) ? '#8BE2B4' : p.startsWith('//') ? '#8896AA' : KEYWORDS.test(p) ? '#7CC8FF' : '#E4ECF5';
    return <span key={i} style={{ color: colour }}>{p}</span>;
  });
}

export function Editor({ product, width, height, frame = 'app', sections, selected = 0, publish, site, services = [], theme = ['#003D8F', '#003D8F'], code }: EditorProps) {
  const beat = useBeat();
  const zone = useHighlightZone();
  const shell = frame === 'shell' ? shellBoxes(width, height) : null;
  const bodyH = Math.max(0, height - BAR);
  const ring = beat(0.28, 0.38);
  const colour = interpolateColors(beat(0.45, 0.6), [0, 1], theme);
  const deploy = beat(0.45, 0.65);
  // R42: in the shell the sections list is its own area (when a third of the work area is wide enough for it) and the
  // work area holds the toolbar over the canvas, ending 12 px above the shell's bottom edge
  const showPanel = shell ? shell.sideW >= 120 : width >= 480;
  const panelW = shell ? shell.sideW : width >= 590 ? 172 : 148;
  const colW = shell ? (showPanel ? shell.mainW : shell.contentW) - 24 : width - 24 - (showPanel ? panelW + 12 : 0);
  const workH = shell ? shell.visible - 12 : bodyH;
  // a narrow work area (the shell's 2 : 1 split on an M window): the toolbar keeps the device switch and the publish action,
  // the service row two tiles, so no label is cut to an ellipsis
  const narrow = !!shell && colW < 340;
  // the page in the canvas card: the nav, the hero (its headline's and line's lines from the Overpass estimate of
  // `textFit.ts`, the line's Open Sans taken 12 % wider), the service row. A page taller than the card drops the line,
  // then the service row, so nothing is sliced by the window's edge; the next section only peeks in under them.
  const cardH = workH - 52 - 24;
  const heroW = Math.min(360, colW - 24 - 40);
  const headFit = fitText(site.headline, { size: 22, weight: 600, face: 'overpass', room: heroW, lines: 2 });
  const hl = headFit.lines;
  const hlH = Math.round(27 * headFit.size / 22);
  const textW = Math.min(340, heroW);
  const textFit = site.text ? fitText(site.text, { size: 13, weight: 400, face: 'open-sans', room: textW, lines: 2 }) : undefined;
  const tl = textFit ? textFit.lines : 0;
  const pageH = (line: boolean, row: boolean, rowH = ROW_H) => 44 + 44 + hlH * hl + (line && tl ? 8 + 18 * tl : 0) + (site.cta ? 8 + 4 + 32 : 0)
    + (row && services.length ? rowH : 0);
  // Task 6g: the service tiles that keep at least 64 px for their label (a 10-character word at 85 %), at most 3
  const nTiles = Math.max(1, Math.min(3, Math.floor((colW - 24 + 8) / (56 + 64 + 8))));
  // Task 7b: the row's tiles and their labels. As before where every label shown fits its tile on one line (`fitText`, at
  // the fit floor at the least): its tile's room beside the glyph, or under it in a tall tile. Else (`wrapTiles`) the tiles
  // drop their glyph discs (R72) and each label takes its tile's whole inner width, wrapping onto two lines where it must;
  // the row keeps its tiles.
  const showText0 = tl > 0 && pageH(true, true) <= cardH;
  const showServices0 = services.length > 0 && pageH(showText0, true) <= cardH;
  const tall0 = cardH - pageH(showText0, showServices0) >= 60;
  const tileRoom = (n: number, full: boolean) => (colW - 24 - 8 * (n - 1)) / n - 20 - (full ? 0 : 28 + 8);
  const labelFit = (label: string, room: number, lines: number) => fitText(label, { size: 13, weight: 600, face: 'open-sans', room, lines });
  const wrapTiles = showServices0 && services.slice(0, nTiles).some((s) => labelFit(s.label, tileRoom(nTiles, tall0), 1).cut);
  const nServices = nTiles;
  const tileFits = wrapTiles ? services.slice(0, nServices).map((s) => labelFit(s.label, tileRoom(nServices, true), 2)) : [];
  // the row: its padding 12 and the tile's 10 around the glyph's height (28, kept without the disc) or the label's lines,
  // whichever is taller
  const rowH = wrapTiles ? 24 + 20 + Math.max(28, ...tileFits.map((f) => f.lines * Math.round(TILE_LH * (f.size / 13)))) : ROW_H;
  const showText = tl > 0 && pageH(true, true, rowH) <= cardH;
  const showServices = services.length > 0 && pageH(showText, true, rowH) <= cardH;
  // fix round 1: the sections after the hero (and after the service row's section when it shows), by title, as many as
  // fit whole under the page, at least 12 px apart
  const restH = cardH - pageH(showText, showServices, rowH) - 12;
  // the service tiles stand their glyph over the label when the canvas gives them the height (Task 7b: not a wrapped row)
  const tallTiles = !wrapTiles && cardH - pageH(showText, showServices) >= 60;
  const further = sections.slice(showServices ? 2 : 1).slice(0, Math.max(0, Math.floor((restH + 12) / (20 + 12))));
  // fix round 1: the panel's sections and the pane's code lines that fit whole (a panel or pane clips at its padding box,
  // so the last one may take part of the bottom padding)
  const nSections0 = fitCount((shell ? shell.contentH - 6 : cardH) - 8 - 2, 40, 2);
  const nLines = code ? fitCount(cardH - 10 - 52 - 14 - 2, 20, 4) : 0;
  // fix round 1: few lines take more line height (20–28 px), so the pane is not a dark slab under four lines
  const codeLH = code ? Math.max(20, Math.min(28, Math.floor((cardH - 10 - 52 - 28 + 4) / Math.max(1, Math.min(nLines, code.length) + 1)) - 4)) : 20;
  // Task 7b R70: where the page column sits in the window (its top-left), for the highlight's zone
  const colLeft = shell ? shell.x0 + 12 : 12 + (showPanel ? panelW + 12 : 0);
  const colTop = shell ? shell.y0 + 52 + 12 : BAR + 52 + 12;
  const zoneRight = zone ? zone.x + zone.w : 0;
  /** whether the zone covers the box from `x` to `r` across, `y` to `b` down (window px) */
  const covers = (x: number, r: number, y: number, b: number) => !!zone && zone.x < r - 0.5 && zoneRight > x + 0.5 && zone.y < b - 0.5 && zone.y + zone.h > y + 0.5;
  // the app frame's sections list ends above the zone: a row whose words it covers is left out, with the rows after it
  // (rows of 40 px, 2 apart, from the panel's padding; the words a line of 20 px in the row's middle)
  const rowUnder = shell || !showPanel ? -1 : Array.from({ length: Math.min(nSections0, sections.length) }, (_, i) => i)
    .find((i) => covers(12 + 8 + 10 + 16 + 10, 12 + panelW - 8 - 10, colTop + 8 + 42 * i + 10, colTop + 8 + 42 * i + 30)) ?? -1;
  const nSections = rowUnder >= 0 ? rowUnder : nSections0;
  // the code pane ends before a line whose words would run under the zone (each line from the pane's padding, its number
  // 16 px and 14 apart, the words at its size: the estimate with the fits' slack, no wider than the pane)
  const lineX = colLeft + 16 + 16 + 14;
  const paneRight = colLeft + colW - 16;
  // Task 6g: the shell's sections share their area's height (40–64 px each); a design card closes the area when it has room
  const sideRows = Math.min(sections.length, nSections);
  const DESIGN_H = 100;
  const sideRowH = shell ? Math.max(40, Math.min(76, Math.floor((shell.contentH - 16 - (shell.contentH - 16 - sideRows * 42 >= DESIGN_H + 24 ? DESIGN_H + 12 : 0) + 2) / Math.max(1, sideRows)) - 2)) : 40;
  const showDesign = !!shell && !code && shell.contentH - 16 - sideRows * (sideRowH + 2) >= DESIGN_H + 12;
  // Task 6g: the code's one size, fitted to the longest line shown (Overpass Mono), down to 85 % of 13 px
  const paneText = colW - 32 - 16 - 14;
  const longest = code ? Math.max(1, ...code.slice(0, nLines).map((l) => textWidth(l, 13, 400, 'mono'))) : 1;
  const codeSize = Math.max(11.1, Math.min(13, Math.floor(((paneText - 2) / (longest * 1.04)) * 13 * 10) / 10));
  const lineUnder = !code ? -1 : code.slice(0, nLines).findIndex((l, i) => covers(lineX, Math.min(paneRight, lineX + textWidth(l, codeSize, 400, 'mono') * 1.04 + 2),
    colTop + 14 + i * (codeLH + 4), colTop + 14 + i * (codeLH + 4) + codeLH));
  const nCode = lineUnder >= 0 ? lineUnder : nLines;
  // the deploy row's site name (after its glyph, 14 + 20 + 12 in; a box its own width, at most half the row) keeps left of
  // the zone where the zone covers it: its box ends 4 px before the zone, its words fitted to that
  const nameX = colLeft + 14 + 20 + 12;
  const nameW = Math.min(Math.ceil(textWidth(site.name, 14, 600, 'open-sans') * 1.04 + 4), (colW - 28) / 2);
  const nameCap = code && zone && covers(nameX, nameX + nameW, colTop + cardH - 52 + 16, colTop + cardH - 16) ? Math.max(0, Math.floor(zone.x - 4 - nameX)) : undefined;
  // a further section's title the zone would cover starts 8 px past it. Its place in the column: the nav 44, the hero, the
  // service row (natural 72, 100 with tall tiles, a wrapped row's height), the further block; the free height shared by the
  // row (to 120 at most) and the block, whose titles (20 px, 12 apart) are spread evenly in it (padding 4 / 8)
  const heroH = 44 + hlH * hl + (showText && textFit ? 8 + Math.round(18 * (textFit.size / 13)) * tl : 0) + (site.cta ? 8 + 4 + 32 : 0);
  const rowNat = showServices ? (wrapTiles ? rowH : tallTiles ? 100 : 72) : 0;
  const furtherNat = further.length ? 12 + 20 * further.length + 12 * (further.length - 1) : 0;
  const free = cardH - (44 + heroH + rowNat + furtherNat);
  const rowFinal = !showServices ? 0 : free >= 0 ? Math.min(120, rowNat + (further.length ? free / 2 : free)) : Math.max(0, rowNat + free);
  const furtherTop = 44 + heroH + rowFinal;
  const evenly = further.length ? Math.max(0, cardH - furtherTop - furtherNat) / (further.length + 1) : 0;
  const furtherInset = further.map((t, i) => {
    const y = colTop + furtherTop + 4 + evenly * (i + 1) + 32 * i;
    const x = colLeft + 12;
    return covers(x, x + textWidth(t, 15, 600) * 1.04 + 2, y, y + 20) ? Math.ceil(zoneRight + 8 - x) : 0;
  });
  // the nav's links: the sections after the first that fit whole beside the site's name (none is cut)
  const navRoom = colW - 32 - Math.min(textWidth(site.name, 15, 600) * 1.04 + 2, (colW - 32) * 0.5) - 14;
  const navLinks = sections.slice(1, (shell ? colW >= 392 : width >= 600) ? 4 : 3).reduce<string[]>((acc, l) => {
    const used = acc.reduce((a, x) => a + textWidth(x, 12, 400, 'open-sans') * 1.04 + 2 + 14, 0);
    return used + textWidth(l, 12, 400, 'open-sans') * 1.04 + 2 + 14 <= navRoom ? [...acc, l] : acc;
  }, []);
  const ringStyle = (on: boolean) => (on ? { boxShadow: `0 0 0 ${2 * ring}px ${C.base}, 0 0 0 ${4 * ring}px ${C.active}` } : {});
  const tag = (label: string) => (
    <div style={{
      position: 'absolute', left: 10, top: -11, height: 22, maxWidth: 'calc(100% - 20px)', boxSizing: 'border-box', padding: '0 8px',
      borderRadius: 6, backgroundColor: C.active, display: 'flex', alignItems: 'center', opacity: ring,
    }}><Txt t="label" style={{ color: C.base, fontSize: 11 }}>{label}</Txt></div>
  );
  const toolBtn = (glyph: string, on = false) => (
    <div style={{
      width: 32, height: 32, borderRadius: 8, backgroundColor: on ? C.base : 'transparent', flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}><Glyph name={glyph} size={17} colour={on ? C.accent : C.meta} /></div>
  );
  const toolbar = (
    <div style={{
      height: 52, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6, padding: '0 14px',
      backgroundColor: C.base, boxSizing: 'border-box', minWidth: 0,
    }}>
      {narrow ? null : <>{toolBtn('undo')}{toolBtn('redo')}</>}
      <div style={{ display: 'flex', gap: 2, padding: 2, borderRadius: 10, backgroundColor: C.subtle, marginLeft: narrow ? 0 : 8, flexShrink: 0 }}>
        {toolBtn(code ? 'code' : 'desktop', true)}{toolBtn(code ? 'eye' : 'mobile')}
      </div>
      <div style={{ flex: '1 1 0' }} />
      {code || narrow ? null : toolBtn('eye')}
      {publish ? <Button label={publish} small glyph="upload" room={colW * 0.55} /> : null}
    </div>
  );
  const list = (
    <>
      {sections.slice(0, nSections).map((s, i) => {
        const on = i === selected;
        return (
          <div key={i} style={{
            height: shell ? sideRowH : 40, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 10, padding: '0 10px', borderRadius: 8,
            backgroundColor: on ? C.selected : 'transparent', minWidth: 0,
          }}>
            <Glyph name={code ? 'document' : 'layout'} size={16} colour={on ? C.active : C.meta} />
            <FitLine t="strong" style={{ fontSize: 13, color: on ? C.active : C.ink }}>{s}</FitLine>
          </div>
        );
      })}
    </>
  );
  // the hero's words: the headline, the line, the call to action (Task 7: the same over a photo)
  const heroWords = (
    <>
      <Fit t="headline" room={heroW} lines={2} style={{ fontSize: 22, lineHeight: '27px', color: C.base, maxWidth: '100%', width: 360 }}>{site.headline}</Fit>
      {site.text && showText ? <Fit t="body" room={textW} lines={2} style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, lineHeight: '18px', maxWidth: '100%', width: 340 }}>{site.text}</Fit> : null}
      {site.cta ? (
        <div style={{ marginTop: 4, height: 32, padding: '0 14px', borderRadius: 8, backgroundColor: C.base, display: 'flex', alignItems: 'center', maxWidth: '100%', minWidth: 0, boxSizing: 'border-box' }}>
          <Txt t="strong" style={{ fontSize: fitText(site.cta, { size: 13, weight: 600, face: 'open-sans', room: heroW - 28 }).size, color: colour }}>{site.cta}</Txt>
        </div>
      ) : null}
    </>
  );
  const column = code ? (
    <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{
        flex: '1 1 0', minHeight: 0, borderRadius: 12, backgroundColor: C.ink, padding: '14px 16px', overflow: 'hidden',
        display: 'flex', flexDirection: 'column', gap: 4,
      }}>
        {code.slice(0, nCode).map((l, i, shown) => {
          const t = beat(0.1 + (0.35 * i) / shown.length, 0.1 + (0.35 * (i + 1)) / shown.length);
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 14, fontFamily: MONO, fontSize: codeSize, lineHeight: `${codeLH}px`, whiteSpace: 'pre', opacity: t, flexShrink: 0, minWidth: 0 }}>
              <span style={{ color: '#5B6B80', width: 16, textAlign: 'right', flexShrink: 0 }}>{i + 1}</span>
              <span style={{ ...ONE_LINE, whiteSpace: 'pre' }}>{tint(l)}</span>
            </div>
          );
        })}
      </div>
      <div style={{
        height: 52, flexShrink: 0, borderRadius: 12, backgroundColor: C.base, display: 'flex', alignItems: 'center',
        gap: 12, padding: '0 14px', minWidth: 0,
      }}>
        <Glyph name={deploy >= 1 ? 'task' : 'upload'} size={20} colour={deploy >= 1 ? C.success : C.accent} />
        <FitLine t="strong" box={{ flex: '0 1 auto', width: Math.ceil(textWidth(site.name, 14, 600, 'open-sans') * 1.04 + 4), maxWidth: nameCap !== undefined ? nameCap : '50%' }}>{site.name}</FitLine>
        <div style={{ flex: '1 1 0', height: 6, borderRadius: 3, backgroundColor: C.subtle, overflow: 'hidden' }}>
          <div style={{ width: `${deploy * 100}%`, height: '100%', borderRadius: 3, backgroundColor: deploy >= 1 ? C.success : C.blue }} />
        </div>
      </div>
    </div>
  ) : (
    <div style={{ flex: '1 1 0', minWidth: 0, borderRadius: 12, backgroundColor: C.base, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', flexShrink: 0, minWidth: 0 }}>
        <FitLine t="title" box={{ flex: '0 1 auto', width: Math.ceil(textWidth(site.name, 15, 600) * 1.04 + 4) }} style={{ fontSize: 15, lineHeight: '20px' }}>{site.name}</FitLine>
        <div style={{ flex: '1 1 0' }} />
        {navLinks.map((s, i) => (
          <Txt key={i} t="meta" style={{ fontSize: 12, color: C.sub, flexShrink: 0 }}>{s}</Txt>
        ))}
      </div>
      <div style={{ padding: '0 12px', flex: '0 0 auto', display: 'flex', flexDirection: 'column' }}>
        <div style={{
          position: 'relative', borderRadius: 10, backgroundColor: colour, padding: '22px 20px', display: 'flex',
          flexDirection: 'column', gap: 8, alignItems: 'flex-start', ...ringStyle(selected === 0),
        }}>
          {/* Task 7: the photo first (absolute), the tag and the words after it, positioned, so they paint over it */}
          {site.photo ? (
            <div data-site-photo="" style={{ position: 'absolute', inset: 0, borderRadius: 10, overflow: 'hidden' }}>
              <Img src={site.photo} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: PHOTO_SCRIM }} />
            </div>
          ) : null}
          {selected === 0 ? tag(sections[0] ?? '') : null}
          {site.photo ? (
            <div style={{ position: 'relative', alignSelf: 'stretch', display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start', minWidth: 0 }}>
              {heroWords}
            </div>
          ) : heroWords}
        </div>
      </div>
      {showServices ? (
        <div style={{ position: 'relative', display: 'flex', gap: 8, padding: 12, flex: '1 1 auto', maxHeight: 120, minHeight: 0, ...ringStyle(selected === 1) }}>
          {services.slice(0, nServices).map((s, i) => (
            <div key={i} style={{
              flex: '1 1 0', minWidth: 0, borderRadius: 8, backgroundColor: C.subtle, padding: '10px 10px',
              display: 'flex', flexDirection: tallTiles ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
              ...(wrapTiles ? { minHeight: 28 } : {}),
            }}>
              {/* R72: a wrapped row's tiles are their words alone, at the glyph's height at the least (the words' box centred in
                  the tile, its lines set left: Chromium centres a line without its soft hyphen, then draws the hyphen past the
                  box) */}
              {wrapTiles ? null : (
                <div style={{ width: 28, height: 28, borderRadius: 999, backgroundColor: C.base, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Glyph name={s.glyph ?? 'star'} size={14} colour={colour} />
                </div>
              )}
              {wrapTiles
                ? <Fit t="strong" room={tileRoom(nServices, true)} lines={2} style={{ fontSize: 13, lineHeight: `${TILE_LH}px` }}>{s.label}</Fit>
                : <FitLine t="strong" {...(tallTiles ? { box: { flex: 'none', alignSelf: 'stretch' } } : {})} style={{ fontSize: 13, ...(tallTiles ? { textAlign: 'center' } : {}) }}>{s.label}</FitLine>}
            </div>
          ))}
        </div>
      ) : null}
      {/* fix round 1: the page's further sections, by their titles, spread down the canvas (the page goes on; no colour
          slab, no placeholder tiles) */}
      {further.length ? (
        <div style={{ flex: '1 0 auto', display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly', gap: 12, padding: '4px 12px 8px' }}>
          {further.map((t, i) => (
            <div key={i} style={{ display: 'flex', minWidth: 0, flexShrink: 0, ...(furtherInset[i] ? { paddingLeft: furtherInset[i] } : {}) }}>
              <FitLine t="title" style={{ fontSize: 15, lineHeight: '20px' }}>{t}</FitLine>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
  if (shell) {
    // R42: the work surface first (the toolbar over the canvas), the sections list in a second area beside it
    const main = (
      <div style={{ height: workH, display: 'flex', flexDirection: 'column' }}>
        {toolbar}
        <div style={{ flex: '1 1 0', minHeight: 0, display: 'flex', padding: 12 }}>{column}</div>
      </div>
    );
    const swatches = [...new Set([theme[0], theme[1], C.ink, C.base])];
    const side = (
      <div style={{
        height: shell.contentH, padding: 8, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden',
      }}>
        {list}
        {showDesign ? (
          <div style={{
            marginTop: 'auto', height: DESIGN_H, flexShrink: 0, borderRadius: 10, backgroundColor: C.subtle, padding: 12, boxSizing: 'border-box',
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {swatches.map((c, i) => <div key={i} style={{ width: 26, height: 26, borderRadius: 999, backgroundColor: c, boxShadow: 'inset 0 0 0 1px rgba(0,27,65,0.14)', flexShrink: 0 }} />)}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
              <div style={{ fontFamily: OVERPASS, fontWeight: 600, fontSize: 30, lineHeight: '34px', color: C.ink }}>Aa</div>
              <div style={{ fontFamily: 'Open Sans', fontWeight: 400, fontSize: 20, lineHeight: '24px', color: C.sub }}>Aa</div>
            </div>
          </div>
        ) : null}
      </div>
    );
    return (
      <ContainerShell width={width} height={height} railIcons={code ? ['document', 'folder', 'server', 'globe'] : ['layout', 'pen', 'image', 'color-palette']}
        areas={showPanel ? [main, side] : [main]} />
    );
  }
  return (
    <AppWindow productName={product} width={width} height={height}>
      <div data-window-body="" style={{ width: '100%', height: bodyH, display: 'flex', flexDirection: 'column', backgroundColor: C.subtle }}>
        {toolbar}
        <div style={{ flex: '1 1 0', minHeight: 0, display: 'flex', gap: 12, padding: 12 }}>
          {showPanel ? (
            <div style={{
              width: panelW, flexShrink: 0, borderRadius: 12, backgroundColor: C.base, padding: 8, boxSizing: 'border-box',
              display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden',
            }}>
              {list}
            </div>
          ) : null}
          {column}
        </div>
      </div>
    </AppWindow>
  );
}
