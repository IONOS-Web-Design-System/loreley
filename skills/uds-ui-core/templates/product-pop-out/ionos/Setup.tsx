/**
 * Task 6c: Setup, a wizard step, an onboarding choice, a settings form or a tariff choice (prod audit types 7 + 10 + 13;
 * 16.8 %). Its own frame, the AppWindow; in the body a step bar with the step names, the step's title and one line, then
 * option tiles (one selected: a fill, the interaction ring, a check) or labelled fields, and the primary action.
 * Highlight corner: bottom-left; the action follows the content, so the body's bottom stays quiet for the highlight.
 * Template clock: the `selected` tile is picked at 30 → 40 %, the current step fills 45 → 62 %, the action is pressed at
 * 64 %. Options: up to 4, one row of upright tiles on a body 560 px or wider, else two columns of flat tiles. Fields: two
 * columns from 520 px. When the content is taller than the body it drops the line, then the tiles' second lines.
 */
import { AppWindow } from './AppWindow';
import { Button, C, Glyph, Txt, POP, useBeat, usePress } from './layoutKit';

export type SetupProps = {
  product: string; width: number; height: number;
  steps: string[]; step?: number;
  title: string; text?: string;
  options?: { label: string; meta?: string; glyph?: string }[]; selected?: number;
  fields?: [string, string][];
  action?: string;
};

const BAR = 30;

export function Setup({ product, width, height, steps, step = 0, title, text, options, selected = 0, fields, action }: SetupProps) {
  const beat = useBeat();
  const press = usePress(0.64);
  const bodyH = Math.max(0, height - BAR);
  const pad = width < 540 ? 20 : 28;
  const pick = beat(0.3, 0.4);
  const pop = beat(0.32, 0.42, POP);
  const fill = beat(0.45, 0.62);
  const n = Math.min(4, options?.length ?? 0);
  const row = n >= 2 && width >= 560;
  const cols = row ? n : n >= 2 ? 2 : 1;
  const tight = bodyH < 380;
  const fieldCols = width >= 520 ? 2 : 1;
  const inner = width - 2 * pad;
  const tileText = (inner - (cols - 1) * 10) / cols - 28;
  const nFields = Math.min(4, fields?.length ?? 0);
  // what the content needs, top to bottom; a taller one drops the line, then the tiles' second lines
  const gap = tight ? 14 : 18;
  const hasMeta = !!options?.some((o) => o.meta);
  const tilesH = (meta: boolean) => (!n ? 0 : row ? 16 + 40 + 12 + 21 + (meta ? 32 : 0) + 14
    : Math.ceil(n / cols) * (28 + Math.max(40, 21 + (meta ? 18 : 0))) + (Math.ceil(n / cols) - 1) * 10);
  const fieldsH = nFields ? Math.ceil(nFields / fieldCols) * 64 + (Math.ceil(nFields / fieldCols) - 1) * 12 : 0;
  const parts = (line: boolean, meta: boolean) => [28, 26 + (line ? 44 : 0), tilesH(meta), fieldsH, action ? 38 : 0].filter(Boolean);
  const need = (line: boolean, meta: boolean) => { const p = parts(line, meta); return 2 * (tight ? pad - 6 : pad) + p.reduce((a, b) => a + b, 0) + (p.length - 1) * gap; };
  const showText = !!text && need(true, hasMeta) <= bodyH;
  const showMeta = hasMeta && need(showText, true) <= bodyH;
  return (
    <AppWindow productName={product} width={width} height={height}>
      <div data-window-body="" style={{
        width: '100%', height: bodyH, boxSizing: 'border-box', padding: tight ? `${pad - 6}px ${pad}px` : pad, display: 'flex',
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
                <Txt t="label" style={{ color: i <= step ? C.ink : C.meta }}>{`${i + 1}  ${s}`}</Txt>
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}>
          <Txt t="headline">{title}</Txt>
          {showText ? <Txt t="body" lines={2} room={inner}>{text!}</Txt> : null}
        </div>
        {n ? (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: 10, flexShrink: 0 }}>
            {options!.slice(0, 4).map((o, i) => {
              const on = i === selected ? pick : 0;
              return (
                <div key={i} style={{
                  position: 'relative', display: 'flex', flexDirection: row ? 'column' : 'row', alignItems: row ? 'flex-start' : 'center',
                  gap: 12, padding: row ? '16px 14px 14px' : '14px 14px', borderRadius: 12, minWidth: 0,
                  backgroundColor: on > 0 ? `rgba(234,242,252,${0.4 + 0.6 * on})` : C.subtle,
                  boxShadow: on > 0 ? `inset 0 0 0 ${2 * on}px ${C.active}` : undefined,
                }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 999, backgroundColor: C.base, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}><Glyph name={o.glyph ?? 'layout'} size={20} colour={on > 0.5 ? C.active : C.accent} /></div>
                  <div style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minWidth: 0, maxWidth: '100%', alignSelf: row ? 'stretch' : 'auto' }}>
                    <Txt t="title">{o.label}</Txt>
                    {o.meta && showMeta ? (row
                      ? <Txt t="meta" lines={2} room={tileText} style={{ fontSize: 12, lineHeight: '16px' }}>{o.meta}</Txt>
                      : <Txt t="meta">{o.meta}</Txt>) : null}
                  </div>
                  {i === selected ? (
                    <div style={{
                      ...(row ? { position: 'absolute', right: 12, top: 12 } : {}),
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
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${fieldCols}, minmax(0, 1fr))`, gap: '12px 12px', flexShrink: 0 }}>
            {fields!.slice(0, 4).map(([label, value], i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
                <Txt t="label">{label}</Txt>
                <div style={{
                  height: 42, borderRadius: 8, backgroundColor: C.subtle, display: 'flex', alignItems: 'center',
                  padding: '0 14px', boxSizing: 'border-box', minWidth: 0,
                  boxShadow: i === selected ? `inset 0 0 0 ${1.5 * pick}px ${C.active}` : undefined,
                }}><Txt t="strong">{value}</Txt></div>
              </div>
            ))}
          </div>
        ) : null}
        {action ? (
          <div style={{ display: 'flex', justifyContent: 'flex-end', flexShrink: 0, minWidth: 0 }}>
            <Button label={action} press={press} />
          </div>
        ) : null}
      </div>
    </AppWindow>
  );
}
