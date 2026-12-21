/**
 * Task 6c: Master-detail, a list or inbox with one record open (prod audit types 8 + 11 + 15: list / inbox, record
 * detail, file storage; 15.3 %). Its own frame, the AppWindow; on surface/subtle a white list card (rows: a disc, a name,
 * a line, a time) and a white detail card (head, two or three facts, an activity list). Highlight corner: bottom-left.
 * Template clock: rows stagger in (5 → 25 %), the `selected` row is picked at 30 → 36 %, the detail rises at 34 → 52 %.
 * Narrower than 420 px the list card is dropped; the list and the activity show the whole rows that fit.
 * Task 6g (6e 5a815001: "Lena Bra…", "Angebot Beratung…"; "Erstgespräch zu Projektum…"): every word shows whole
 * (`FitLine`, the headline wraps). The list column is 38 % of the window (200–280 px), a row's time sits beside its name
 * only when both fit at full size, else under it at the line's end, so the time never takes the name's room; the rows
 * share the list's height (56–68 px each). The detail card ends in its quick actions (mail, call, date: glyphs, no
 * words), so it fills its column. Contract minimum: 3 rows, and both `facts` (2) and `activity` (2).
 */
import { AppWindow } from './AppWindow';
import { Avatar, C, Fit, FitLine, Glyph, Tag, Txt, fitCount, fitText, useBeat } from './layoutKit';
import { fits, textWidth } from './textFit';

export type Row = { title: string; line?: string; meta?: string; glyph?: string };
export type MasterDetailProps = {
  product: string; width: number; height: number;
  rows: Row[]; selected?: number;
  detail: { title: string; subtitle?: string; status?: string; glyph?: string };
  facts?: [string, string][];
  activity?: { glyph: string; text: string; time?: string }[];
};

const BAR = 30;
const ROW_MIN = 56;
const ROW_MAX = 68;
const ACT_H = 32;
const ACTIONS = ['mail', 'phone', 'calendar'];

/** The list column's width for a window `width` wide: 38 %, 200–280 px. */
export const listWidth = (width: number) => Math.round(Math.min(280, Math.max(200, width * 0.38)));

export function MasterDetail({ product, width, height, rows, selected = 0, detail, facts = [], activity = [] }: MasterDetailProps) {
  const beat = useBeat();
  const bodyH = Math.max(0, height - BAR);
  const showList = width >= 420;
  const listW = listWidth(width);
  const cardW = showList ? width - 24 - listW - 12 : width - 24;
  const detailW = cardW - 40;
  const nFacts = detailW >= 440 ? 3 : 2;
  // the list's whole rows at their least height, then sharing the list's height up to ROW_MAX each
  const listInner = bodyH - 24 - 16;
  const nRows = Math.min(rows.length, fitCount(listInner, ROW_MIN, 2, 1));
  const rowH = Math.max(ROW_MIN, Math.min(ROW_MAX, Math.floor((listInner + 2) / Math.max(1, nRows)) - 2));
  const textRoom = listW - 16 - 20 - 36 - 10;
  // the detail: its head (the headline on one or two lines), status, facts, the activity rows that fit whole, the
  // quick actions at its foot
  const headFit = fitText(detail.title, { size: 20, weight: 600, face: 'overpass', room: detailW - 48 - 14, lines: 2 });
  const headH = Math.max(48, headFit.lines * Math.round(26 * headFit.size / 20) + (detail.subtitle ? 20 : 0));
  const head = headH + 16 + (detail.status ? 18 + 16 : 0) + (facts.length ? 59 + 16 : 0);
  const nAct = Math.min(4, fitCount(bodyH - 24 - 40 - head - 16 - 36, ACT_H, 10));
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
              // the time beside the name only when both fit at full size; else at the end of the line under it
              const beside = !!r.meta && fits(textWidth(r.title, 14, 600, 'open-sans') + 8 + textWidth(r.meta, 12, 400, 'open-sans'), textRoom);
              const under = !!r.meta && !beside;
              return (
                <div key={i} style={{
                  height: rowH, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 10, padding: '0 10px',
                  borderRadius: 10, flexShrink: 0, backgroundColor: on > 0 ? `rgba(234,242,252,${on})` : 'transparent',
                  opacity: t, transform: `translateY(${(1 - t) * 8}px)`,
                }}>
                  <Avatar name={r.title} glyph={r.glyph} size={36} fill={on > 0.5 ? C.base : C.subtlest} />
                  <div style={{ display: 'flex', flexDirection: 'column', flex: '1 1 0', minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 }}>
                      <FitLine t="strong">{r.title}</FitLine>
                      {beside ? <Txt t="meta" style={{ fontSize: 12, flexShrink: 0 }}>{r.meta!}</Txt> : null}
                    </div>
                    {r.line || under ? (
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 }}>
                        {r.line ? <FitLine t="meta">{r.line}</FitLine> : <div style={{ flex: '1 1 0' }} />}
                        {under ? <Txt t="meta" style={{ fontSize: 12, flexShrink: 0 }}>{r.meta!}</Txt> : null}
                      </div>
                    ) : null}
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
            <div style={{ display: 'flex', flexDirection: 'column', flex: '1 1 0', minWidth: 0 }}>
              <Fit t="headline" room={detailW - 48 - 14} lines={2}>{detail.title}</Fit>
              {detail.subtitle ? <FitLine t="body" box={{ flex: 'none' }}>{detail.subtitle}</FitLine> : null}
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
                  <FitLine t="label" box={{ flex: 'none' }}>{label}</FitLine>
                  <FitLine t="title" box={{ flex: 'none' }}>{value}</FitLine>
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
                  <FitLine t="body" style={{ color: C.ink }}>{a.text}</FitLine>
                  {a.time ? <Txt t="meta" style={{ flexShrink: 0, maxWidth: '35%' }}>{a.time}</Txt> : null}
                </div>
              ))}
            </div>
          ) : null}
          {/* the record's quick actions at the card's foot: glyphs, no words */}
          <div style={{ marginTop: 'auto', display: 'flex', gap: 8, flexShrink: 0, ...rise(2) }}>
            {ACTIONS.map((g, i) => (
              <div key={g} style={{
                width: 36, height: 36, borderRadius: 999, backgroundColor: i === 0 ? C.blue : C.subtle, flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}><Glyph name={g} size={17} colour={i === 0 ? C.base : C.accent} /></div>
            ))}
          </div>
        </div>
      </div>
    </AppWindow>
  );
}
