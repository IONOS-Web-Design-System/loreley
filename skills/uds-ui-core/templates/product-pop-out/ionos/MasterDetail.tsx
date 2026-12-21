/**
 * Task 6c: Master-detail, a list or inbox with one record open (prod audit types 8 + 11 + 15: list / inbox, record
 * detail, file storage; 15.3 %). Its own frame, the AppWindow; on surface/subtle a white list card (rows: a disc, a name,
 * a line, a time) and a white detail card (head, two or three facts, an activity list). Highlight corner: bottom-left.
 * Template clock: rows stagger in (5 → 25 %), the `selected` row is picked at 30 → 36 %, the detail rises at 34 → 52 %.
 * Narrower than 420 px the list card is dropped; the list and the activity show the whole rows that fit.
 */
import { AppWindow } from './AppWindow';
import { Avatar, C, Glyph, Tag, Txt, fitCount, useBeat } from './layoutKit';

export type Row = { title: string; line?: string; meta?: string; glyph?: string };
export type MasterDetailProps = {
  product: string; width: number; height: number;
  rows: Row[]; selected?: number;
  detail: { title: string; subtitle?: string; status?: string; glyph?: string };
  facts?: [string, string][];
  activity?: { glyph: string; text: string; time?: string }[];
};

const BAR = 30;
const ROW_H = 56;
const ACT_H = 32;

export function MasterDetail({ product, width, height, rows, selected = 0, detail, facts = [], activity = [] }: MasterDetailProps) {
  const beat = useBeat();
  const bodyH = Math.max(0, height - BAR);
  const showList = width >= 420;
  const listW = Math.round(Math.min(280, Math.max(196, width * 0.34)));
  const detailW = (showList ? width - listW - 12 : width) - 24 - 40;
  const nFacts = detailW >= 440 ? 3 : 2;
  const nRows = fitCount(bodyH - 24 - 16, ROW_H, 2, 1);
  // the detail card's inner height, less its head, status and facts: the activity rows that fit whole
  const head = 48 + 16 + (detail.status ? 18 + 16 : 0) + (facts.length ? 59 + 16 : 0);
  // the card's bottom padding may take the last row's lower part (it clips at its padding box, as the gallery drew it)
  const nAct = Math.min(4, fitCount(bodyH - 24 - 20 - 8 - head, ACT_H, 10));
  const pick = beat(0.3, 0.36);
  const rise = (i: number) => {
    const t = beat(0.34 + i * 0.05, 0.5 + i * 0.05);
    return { opacity: t, transform: `translateY(${(1 - t) * 10}px)` };
  };
  return (
    <AppWindow productName={product} width={width} height={height}>
      <div data-window-body="" style={{
        width: '100%', height: bodyH, boxSizing: 'border-box', padding: 12, display: 'flex', gap: 12,
        backgroundColor: C.subtle,
      }}>
        {showList ? (
          <div style={{
            width: listW, flexShrink: 0, borderRadius: 14, backgroundColor: C.base, padding: 8, boxSizing: 'border-box',
            display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden',
          }}>
            {rows.slice(0, nRows).map((r, i) => {
              const t = beat(0.05 + i * 0.03, 0.2 + i * 0.03);
              const on = i === selected ? pick : 0;
              return (
                <div key={i} style={{
                  height: ROW_H, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 10, padding: '0 10px',
                  borderRadius: 10, flexShrink: 0, backgroundColor: on > 0 ? `rgba(234,242,252,${on})` : 'transparent',
                  opacity: t, transform: `translateY(${(1 - t) * 8}px)`,
                }}>
                  <Avatar name={r.title} glyph={r.glyph} size={36} fill={on > 0.5 ? C.base : C.subtlest} />
                  <div style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 }}>
                      <Txt t="strong" style={{ flex: '1 1 auto' }}>{r.title}</Txt>
                      {r.meta ? <Txt t="meta" style={{ fontSize: 12, flexShrink: 0, maxWidth: '40%' }}>{r.meta}</Txt> : null}
                    </div>
                    {r.line ? <Txt t="meta">{r.line}</Txt> : null}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
        <div style={{
          flex: '1 1 0', minWidth: 0, borderRadius: 14, backgroundColor: C.base, padding: 20, boxSizing: 'border-box',
          display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0, ...rise(0) }}>
            <Avatar name={detail.title} glyph={detail.glyph} size={48} />
            <div style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minWidth: 0 }}>
              <Txt t="headline">{detail.title}</Txt>
              {detail.subtitle ? <Txt t="body">{detail.subtitle}</Txt> : null}
            </div>
          </div>
          {detail.status ? <div style={{ display: 'flex', marginTop: -6, flexShrink: 0, ...rise(0) }}><Tag label={detail.status} tone="info" dot /></div> : null}
          {facts.length ? (
            <div style={{ display: 'flex', gap: 8, flexShrink: 0, ...rise(1) }}>
              {facts.slice(0, nFacts).map(([label, value], i) => (
                <div key={i} style={{
                  flex: '1 1 0', minWidth: 0, borderRadius: 10, backgroundColor: C.subtle, padding: '10px 12px',
                  display: 'flex', flexDirection: 'column', gap: 2,
                }}>
                  <Txt t="label">{label}</Txt>
                  <Txt t="title">{value}</Txt>
                </div>
              ))}
            </div>
          ) : null}
          {activity.length && nAct > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flexShrink: 0, ...rise(2) }}>
              {activity.slice(0, nAct).map((a, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, height: ACT_H }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 999, backgroundColor: C.subtle, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}><Glyph name={a.glyph} size={16} colour={C.accent} /></div>
                  <Txt t="body" style={{ color: C.ink, flex: '1 1 auto' }}>{a.text}</Txt>
                  {a.time ? <Txt t="meta" style={{ flexShrink: 0, maxWidth: '35%' }}>{a.time}</Txt> : null}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </AppWindow>
  );
}
