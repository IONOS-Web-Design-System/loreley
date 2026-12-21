/**
 * Task 6c: Setup, a wizard step, an onboarding choice, a settings form or a tariff choice (prod audit types 7 + 10 + 13;
 * 16.8 %). Its own frame, the AppWindow; in the body a step bar with the step names, the step's title and one line, then
 * option tiles (one selected: a fill, the interaction ring, a check) or labelled fields, and the primary action.
 * Highlight corner: bottom-left.
 * Template clock: the `selected` tile is picked at 30 → 40 %, the current step fills 45 → 62 %, the action is pressed at
 * 64 %.
 * Task 6g (6e: "tiles, then blank"; "fields, then a blank lower half"): the body is filled. The tiles stand upright in one
 * row (two rows of two when four would be narrower than 112 px) and take the height the step leaves; the fields stack
 * one under the other while that fits, else two columns; and a wizard's footer closes the body: a back button (a glyph,
 * no word) and the forward action (`action`, else a forward glyph). Every word shows whole (`Fit`, `FitLine`). When the
 * content is taller than the body it drops the line, then the tiles' second lines, then stacks fields in two columns.
 * The highlight's corner stays clear of words (`useHighlightZone`): the tiles end above the highlight (their glyph and
 * label centred in them) and the fields stack, beside the highlight when the stack would reach under it; the footer's
 * back glyph may sit under it.
 */
import { AppWindow } from './AppWindow';
import { useHighlightZone } from './compactFrame';
import { Button, C, Fit, FitLine, Glyph, POP, fitText, useBeat, usePress } from './layoutKit';

export type SetupProps = {
  product: string; width: number; height: number;
  steps: string[]; step?: number;
  title: string; text?: string;
  options?: { label: string; meta?: string; glyph?: string }[]; selected?: number;
  fields?: [string, string][];
  action?: string;
};

const BAR = 30;
/** The narrowest upright tile; four narrower ones go in two rows of two. */
const TILE_MIN = 112;
const FOOTER = 40;

export function Setup({ product, width, height, steps, step = 0, title, text, options, selected = 0, fields, action }: SetupProps) {
  const beat = useBeat();
  const press = usePress(0.64);
  const bodyH = Math.max(0, height - BAR);
  const pad = width < 540 ? 20 : 28;
  const pick = beat(0.3, 0.4);
  const pop = beat(0.32, 0.42, POP);
  const fill = beat(0.45, 0.62);
  const n = Math.min(4, options?.length ?? 0);
  const inner = width - 2 * pad;
  const cols0 = n <= 1 ? 1 : (inner - (n - 1) * 10) / n >= TILE_MIN ? n : 2;
  const tight = bodyH < 380;
  const gap = tight ? 14 : 18;
  const padY = tight ? pad - 6 : pad;
  const nFields = Math.min(4, fields?.length ?? 0);
  const fieldCols2 = width >= 520 ? 2 : 1;
  // what the content needs, top to bottom; a taller one drops the line, then the tiles' second lines, then puts the
  // fields in two columns
  const titleFit = fitText(title, { size: 20, weight: 600, face: 'overpass', room: inner, lines: 2 });
  const titleH = titleFit.lines * Math.round(26 * (titleFit.size / 20));
  const textFit = text ? fitText(text, { size: 14, weight: 400, face: 'open-sans', room: inner, lines: 2 }) : undefined;
  const textH = textFit ? 4 + textFit.lines * Math.round(20 * (textFit.size / 14)) : 0;
  const hasMeta = !!options?.some((o) => o.meta);
  const tileMin = (meta: boolean) => 16 + 40 + 12 + 21 + (meta ? 2 + 32 : 0) + 14;
  const rowsOf = (c: number) => (n ? Math.ceil(n / c) : 0);
  const tilesHFor = (c: number, meta: boolean) => (n ? rowsOf(c) * tileMin(meta) + (rowsOf(c) - 1) * 10 : 0);
  // fix round 1: two rows of tiles that would reach under the highlight stand in one row instead, while a tile keeps 90 px
  const zone = useHighlightZone();
  const zoneTop = zone && zone.x < width && zone.x + zone.w > 0 && zone.y < height ? zone.y - BAR : Infinity;
  const topOf = (line: boolean) => padY + 28 + gap + titleH + (line ? textH : 0) + gap;
  const oneRow = cols0 < n && topOf(false) + tilesHFor(cols0, false) > zoneTop - 10 && (inner - (n - 1) * 10) / n >= 90;
  const cols = oneRow ? n : cols0;
  const tileRows = rowsOf(cols);
  const tileW = (inner - (cols - 1) * 10) / cols;
  const tilesH = (meta: boolean) => tilesHFor(cols, meta);
  const fieldsH = (c: number) => (nFields ? Math.ceil(nFields / c) * 64 + (Math.ceil(nFields / c) - 1) * 12 : 0);
  const need = (line: boolean, meta: boolean, fc: number) => {
    const parts = [28, titleH + (line ? textH : 0), tilesH(meta), fieldsH(fc), FOOTER].filter(Boolean);
    return 2 * padY + parts.reduce((a, b) => a + b, 0) + (parts.length - 1) * gap;
  };
  // the highlight over the body's lower corner (CompactFrame's zone), in body px: words stay above its top; the tiles
  // (at their least height) end above it, dropping the line, then their second lines, while that helps
  const above = (line: boolean, meta: boolean) => !n || topOf(line) + tilesH(meta) <= zoneTop - 10;
  const showText = !!text && need(true, hasMeta, fieldCols2) <= bodyH && (above(true, hasMeta) || !above(false, false));
  const showMeta = hasMeta && need(showText, true, fieldCols2) <= bodyH && (above(showText, true) || !above(showText, false));
  const contentTop = topOf(showText);
  const stackedEnd = contentTop + fieldsH(1);
  // fix round 1: fields stack in one column; when that column would reach under the highlight, it stands beside it (its
  // left edge past the card), as long as it keeps 240 px; else two columns
  const zoneRight = zone && zone.x < width / 2 ? zone.x + zone.w - pad + 12 : 0;
  const stackFits = nFields > 0 && need(showText, showMeta, 1) <= bodyH;
  const beside = stackFits && stackedEnd > zoneTop - 8 && zoneRight > 0 && inner - zoneRight >= 240;
  const fieldCols = stackFits && (stackedEnd <= zoneTop - 8 || beside) ? 1 : fieldCols2;
  const fieldsInset = fieldCols === 1 && beside ? zoneRight : 0;
  // the tiles take the step's height, down to the highlight's top at most (when that leaves them their least height)
  const tilesCap = zoneTop - 10 - contentTop;
  const tilesMax = Math.min(tileRows * 220 + (tileRows - 1) * 10, tilesCap >= tilesH(showMeta) ? tilesCap : Infinity);
  const fieldW = (inner - fieldsInset - (fieldCols - 1) * 12) / fieldCols;
  return (
    <AppWindow productName={product} width={width} height={height}>
      <div data-window-body="" style={{
        width: '100%', height: bodyH, boxSizing: 'border-box', padding: `${padY}px ${pad}px`, display: 'flex',
        flexDirection: 'column', gap, backgroundColor: C.base, overflow: 'hidden',
      }}>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          {steps.map((s, i) => {
            const share = i < step ? 1 : i === step ? 0.5 + 0.5 * fill : 0;
            return (
              <div key={i} style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ height: 6, borderRadius: 3, backgroundColor: C.subtle, overflow: 'hidden' }}>
                  <div style={{ width: `${share * 100}%`, height: '100%', borderRadius: 3, backgroundColor: C.blue }} />
                </div>
                <FitLine t="label" box={{ flex: 'none' }} style={{ color: i <= step ? C.ink : C.meta }}>{`${i + 1}  ${s}`}</FitLine>
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}>
          <Fit t="headline" room={inner} lines={2}>{title}</Fit>
          {showText ? <Fit t="body" room={inner} lines={2}>{text!}</Fit> : null}
        </div>
        {n ? (
          <div style={{
            flex: '1 1 0', minHeight: 0, maxHeight: tilesMax, display: 'grid',
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: '1fr', gap: 10,
          }}>
            {options!.slice(0, 4).map((o, i) => {
              const on = i === selected ? pick : 0;
              return (
                <div key={i} style={{
                  position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start',
                  gap: 12, padding: '16px 14px 14px', borderRadius: 12, minWidth: 0, minHeight: 0, boxSizing: 'border-box',
                  backgroundColor: on > 0 ? `rgba(234,242,252,${0.4 + 0.6 * on})` : C.subtle,
                  boxShadow: on > 0 ? `inset 0 0 0 ${2 * on}px ${C.active}` : undefined,
                }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 999, backgroundColor: C.base, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}><Glyph name={o.glyph ?? 'layout'} size={20} colour={on > 0.5 ? C.active : C.accent} /></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, alignSelf: 'stretch' }}>
                    <Fit t="title" room={tileW - 28} lines={2}>{o.label}</Fit>
                    {o.meta && showMeta ? <Fit t="meta" room={tileW - 28} lines={2} style={{ fontSize: 12, lineHeight: '16px' }}>{o.meta}</Fit> : null}
                  </div>
                  {i === selected ? (
                    <div style={{
                      position: 'absolute', right: 12, top: 12,
                      width: 22, height: 22, borderRadius: 999, backgroundColor: C.active, flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop})`,
                    }}><Glyph name="check" size={13} colour={C.base} /></div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}
        {nFields ? (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${fieldCols}, minmax(0, 1fr))`, gap: '12px 12px', flexShrink: 0, marginLeft: fieldsInset }}>
            {fields!.slice(0, 4).map(([label, value], i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
                <FitLine t="label" box={{ flex: 'none' }}>{label}</FitLine>
                <div style={{
                  height: 42, borderRadius: 8, backgroundColor: C.subtle, display: 'flex', alignItems: 'center',
                  padding: '0 14px', boxSizing: 'border-box', minWidth: 0,
                  boxShadow: i === selected ? `inset 0 0 0 ${1.5 * pick}px ${C.active}` : undefined,
                }}><FitLine t="strong" box={{ maxWidth: fieldW - 28 }}>{value}</FitLine></div>
              </div>
            ))}
          </div>
        ) : null}
        {/* the wizard's footer: back (a glyph) and the forward action, at the body's foot */}
        <div style={{ marginTop: 'auto', height: FOOTER, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexShrink: 0, minWidth: 0 }}>
          <div style={{
            width: FOOTER, height: FOOTER, borderRadius: 8, backgroundColor: C.subtle, flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}><Glyph name="chevron-left" size={18} colour={C.ink} /></div>
          {action ? <Button label={action} press={press} room={inner - FOOTER - 12} /> : (
            <div style={{
              width: FOOTER, height: FOOTER, borderRadius: 8, backgroundColor: C.blue, flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - 0.06 * press})`,
            }}><Glyph name="chevron-right" size={18} colour={C.base} /></div>
          )}
        </div>
      </div>
    </AppWindow>
  );
}
