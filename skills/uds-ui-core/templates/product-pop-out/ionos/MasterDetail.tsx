/**
 * Task 6c: Master-detail, a list or inbox with one record open (prod audit types 8 + 11 + 15: list / inbox, record
 * detail, file storage; 15.3 %). Its own frame, the AppWindow; on surface/subtle a white list card (rows: a disc, a name,
 * a line, a time) and a white detail card (head, two or three facts, an activity list). Highlight corner: bottom-left.
 * Template clock: rows stagger in (5 → 25 %), the `selected` row is picked at 30 → 36 %, the detail rises at 34 → 52 %.
 * Narrower than 420 px the list card is dropped; the list and the activity show the whole rows that fit.
 * Task 6g (6e 5a815001: "Lena Bra…", "Angebot Beratung…"; "Erstgespräch zu Projektum…"): every word shows whole
 * (`FitLine`, the headline wraps). The list column is 38 % of the window (210–280 px; its discs 32 px under 240), a
 * row's time sits beside its name only when both fit at full size, else at the end of the line under it when both fit
 * there, else on a third line of its own: the time never takes the name's room (an activity's time likewise sits under
 * its text when the two do not fit side by side). The rows share the list's height
 * (56–68 px each; a three-line row 18 px more), down to the highlight's top when it lies over the list. The detail card ends in its quick actions (mail, call, date: glyphs, no
 * words), so it fills its column. Contract minimum: 3 rows, and both `facts` (2) and `activity` (2).
 */
import { AppWindow } from './AppWindow';
import { useHighlightZone } from './compactFrame';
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

/** The list column's width for a window `width` wide: 38 %, 210–280 px. */
export const listWidth = (width: number) => Math.round(Math.min(280, Math.max(210, width * 0.38)));

export function MasterDetail({ product, width, height, rows, selected = 0, detail, facts = [], activity = [] }: MasterDetailProps) {
  const beat = useBeat();
  const bodyH = Math.max(0, height - BAR);
  const showList = width >= 420;
  const listW = listWidth(width);
  const cardW = showList ? width - 24 - listW - 12 : width - 24;
  const detailW = cardW - 40;
  const nFacts = detailW >= 440 ? 3 : 2;
  // the list's whole rows at their least height, then sharing the list's height up to ROW_MAX each
  // the list's rows end above the highlight when it lies over the list column (CompactFrame's zone, bottom-left)
  const zone = useHighlightZone();
  const listBottom = zone && showList && zone.x < 12 + listW && zone.x + zone.w > 12 && zone.y < height ? zone.y - BAR - 12 - 8 - 6 : Infinity;
  const listInner = Math.min(bodyH - 24 - 16, Math.max(2 * ROW_MIN, listBottom));
  const disc = listW < 240 ? 32 : 36;
  const textRoom = listW - 16 - 20 - disc - 10;
  // where each row's time goes: beside the name, at the end of the line under it, or on a third line of its own
  const metaAt = (r: Row): 'beside' | 'line' | 'own' | 'none' => {
    if (!r.meta) return 'none';
    const meta = textWidth(r.meta, 12, 400, 'open-sans');
    if (fits(textWidth(r.title, 14, 600, 'open-sans') + 8 + meta, textRoom)) return 'beside';
    if (!r.line || fits(0.85 * textWidth(r.line, 13, 400, 'open-sans') + 8 + meta, textRoom)) return 'line';
    return 'own';
  };
  const extra = (r: Row) => (metaAt(r) === 'own' ? 18 : 0);
  let nRows = 0;
  for (let used = 0; nRows < rows.length && used + ROW_MIN + extra(rows[nRows]!) + (nRows ? 2 : 0) <= listInner; nRows += 1) used += ROW_MIN + extra(rows[nRows]!) + (nRows ? 2 : 0);
  nRows = Math.max(1, nRows);
  const extras = rows.slice(0, nRows).reduce((a, r) => a + extra(r), 0);
  const rowH = Math.max(ROW_MIN, Math.min(ROW_MAX, Math.floor((listInner + 2 - extras) / Math.max(1, nRows)) - 2));
  // the detail: its head (the headline on one or two lines), status, facts, the activity rows that fit whole, the
  // quick actions at its foot
  const headFit = fitText(detail.title, { size: 20, weight: 600, face: 'overpass', room: detailW - 48 - 14, lines: 2 });
  const headH = Math.max(48, headFit.lines * Math.round(26 * headFit.size / 20) + (detail.subtitle ? 20 : 0));
  const head = headH + 16 + (detail.status ? 18 + 16 : 0) + (facts.length ? 59 + 16 : 0);
  // an activity row's time sits beside its text when both fit at full size, else under it (the row 4 px taller); the
  // activity rows that fit whole; the quick actions (36 px and a gap) only in the room the activity leaves
  const actText = detailW + 40 - 40 - 32 - 12;
  const timeUnder = (a: { text: string; time?: string }) => !!a.time
    && !fits(textWidth(a.text, 14, 400, 'open-sans') + 12 + textWidth(a.time, 13, 400, 'open-sans'), actText);
  const actRowH = (a: { text: string; time?: string }) => (timeUnder(a) ? ACT_H + 4 : ACT_H);
  const actRoom = bodyH - 24 - 40 - head;
  let nAct = 0;
  for (let used = 0; nAct < Math.min(4, activity.length) && used + actRowH(activity[nAct]!) + (nAct ? 10 : 0) <= actRoom; nAct += 1) used += actRowH(activity[nAct]!) + (nAct ? 10 : 0);
  const actH = activity.slice(0, nAct).reduce((a, x, i) => a + actRowH(x) + (i ? 10 : 0), 0);
  const showActions = actRoom - actH - 16 >= 36;
  // fix round 1: the activity rows spread into the room left above the quick actions (10–22 px apart)
  const shownAct = Math.min(nAct, activity.length);
  const actGap = shownAct > 1 ? Math.max(10, Math.min(22, 10 + Math.floor((actRoom - actH - (showActions ? 52 : 0)) / (shownAct - 1)))) : 10;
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
              const at = metaAt(r);
              const meta = <Txt t="meta" style={{ fontSize: 12, flexShrink: 0 }}>{r.meta!}</Txt>;
              return (
                <div key={i} style={{
                  height: rowH + extra(r), boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 10, padding: '0 10px',
                  borderRadius: 10, flexShrink: 0, backgroundColor: on > 0 ? `rgba(234,242,252,${on})` : 'transparent',
                  opacity: t, transform: `translateY(${(1 - t) * 8}px)`,
                }}>
                  <Avatar name={r.title} glyph={r.glyph} size={disc} fill={on > 0.5 ? C.base : C.subtlest} />
                  <div style={{ display: 'flex', flexDirection: 'column', flex: '1 1 0', minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 }}>
                      <FitLine t="strong">{r.title}</FitLine>
                      {at === 'beside' ? meta : null}
                    </div>
                    {r.line || at === 'line' ? (
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 }}>
                        {r.line ? <FitLine t="meta">{r.line}</FitLine> : <div style={{ flex: '1 1 0' }} />}
                        {at === 'line' ? meta : null}
                      </div>
                    ) : null}
                    {at === 'own' ? meta : null}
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: actGap, flexShrink: 0, ...rise(2) }}>
              {activity.slice(0, nAct).map((a, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, height: actRowH(a) }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 999, backgroundColor: C.subtle, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}><Glyph name={a.glyph} size={16} colour={C.accent} /></div>
                  {timeUnder(a) ? (
                    <div style={{ display: 'flex', flexDirection: 'column', flex: '1 1 0', minWidth: 0 }}>
                      <FitLine t="body" box={{ flex: 'none' }} style={{ color: C.ink }}>{a.text}</FitLine>
                      <Txt t="meta" style={{ fontSize: 12, lineHeight: '16px' }}>{a.time!}</Txt>
                    </div>
                  ) : (
                    <>
                      <FitLine t="body" style={{ color: C.ink }}>{a.text}</FitLine>
                      {a.time ? <Txt t="meta" style={{ flexShrink: 0, maxWidth: '35%' }}>{a.time}</Txt> : null}
                    </>
                  )}
                </div>
              ))}
            </div>
          ) : null}
          {/* the record's quick actions at the card's foot, in the room the activity leaves: glyphs, no words */}
          {showActions ? <div style={{ marginTop: 'auto', display: 'flex', gap: 8, flexShrink: 0, ...rise(2) }}>
            {ACTIONS.map((g, i) => (
              <div key={g} style={{
                width: 36, height: 36, borderRadius: 999, backgroundColor: i === 0 ? C.blue : C.subtle, flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}><Glyph name={g} size={17} colour={i === 0 ? C.base : C.accent} /></div>
            ))}
          </div> : null}
        </div>
      </div>
    </AppWindow>
  );
}
