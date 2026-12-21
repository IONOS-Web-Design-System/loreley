/**
 * Task 6c: Calendar, a week of appointments with one booking landing (prod audit type 6, 7.4 %). Its own frame, the
 * AppWindow; in the body the month title and the week switch, the day heads (today filled), hour slots as
 * surface/subtle tiles (no grid lines) and the appointments as filled tiles; the `booked` one lands in the button blue with
 * a check. Highlight corner: bottom-left.
 * Template clock: the other appointments are there from the start; the booked one pops in at 36 → 50 %. It shows the days
 * (at least 108 px each) and the hours (at least 54 px each) that fit, around the booked event.
 * Task 6g: every word shows whole (`FitLine`: a long appointment name shrinks to 85 % before its ellipsis).
 */
import { AppWindow } from './AppWindow';
import { C, FitLine, Glyph, Txt, POP, useBeat } from './layoutKit';

export type CalendarEvent = { day: number; from: number; to: number; title: string; meta?: string };
export type CalendarProps = {
  product: string; width: number; height: number;
  title: string; days: string[]; today?: number;
  hours: [number, number];
  events: CalendarEvent[]; booked?: number;
};

const BAR = 30;

export function Calendar({ product, width, height, title, days, today, hours, events, booked }: CalendarProps) {
  const beat = useBeat();
  const bodyH = Math.max(0, height - BAR);
  const pad = width < 540 ? 14 : 18;
  const head = 40;
  const dayHead = 30;
  const gutter = 46;
  const gridH = bodyH - 2 * pad - head - 12 - dayHead - 6;
  const fitH = Math.max(3, Math.min(hours[1] - hours[0], Math.floor(gridH / 54)));
  const at = booked !== undefined ? Math.floor(events[booked]?.from ?? hours[0]) - 1 : hours[0];
  const h0 = Math.max(hours[0], Math.min(at, hours[1] - fitH));
  const n = fitH;
  const hourH = gridH / n;
  const fit = Math.max(3, Math.min(days.length, Math.floor((width - 2 * pad - gutter) / 114)));
  const focus = booked !== undefined ? events[booked]?.day ?? 0 : today ?? 0;
  const first = Math.max(0, Math.min(focus - 1, days.length - fit));
  const shownDays = days.slice(first, first + fit);
  const land = beat(0.36, 0.5, POP);
  const show = beat(0.36, 0.44);
  return (
    <AppWindow productName={product} width={width} height={height}>
      <div data-window-body="" style={{
        width: '100%', height: bodyH, boxSizing: 'border-box', padding: pad, display: 'flex', flexDirection: 'column',
        gap: 12, backgroundColor: C.base,
      }}>
        <div style={{ height: head, display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, minWidth: 0 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10, backgroundColor: C.subtle, flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}><Glyph name="calendar" size={18} colour={C.accent} /></div>
          <FitLine t="headline">{title}</FitLine>
          {['chevron-left', 'chevron-right'].map((g) => (
            <div key={g} style={{
              width: 32, height: 32, borderRadius: 999, backgroundColor: C.subtle, flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}><Glyph name={g} size={16} colour={C.ink} /></div>
          ))}
        </div>
        <div style={{ flex: '1 1 0', minHeight: 0, display: 'flex', gap: 6 }}>
          <div style={{ width: gutter, flexShrink: 0, paddingTop: dayHead + 6, position: 'relative' }}>
            {Array.from({ length: n }, (_, i) => (
              <div key={i} style={{ height: hourH, boxSizing: 'border-box', paddingTop: 4 }}>
                <Txt t="meta" style={{ fontSize: 12 }}>{`${String(h0 + i).padStart(2, '0')}:00`}</Txt>
              </div>
            ))}
          </div>
          {shownDays.map((d, k) => {
            const di = first + k;
            return (
              <div key={di} style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ height: dayHead, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, minWidth: 0 }}>
                  <div style={{
                    height: 26, padding: '0 10px', borderRadius: 999, display: 'flex', alignItems: 'center', minWidth: 0, maxWidth: '100%',
                    boxSizing: 'border-box', backgroundColor: di === today ? C.accent : 'transparent',
                  }}><Txt t="label" style={{ color: di === today ? C.base : C.ink, fontSize: 13 }}>{d}</Txt></div>
                </div>
                <div style={{ position: 'relative', height: gridH, flexShrink: 0, overflow: 'hidden' }}>
                  {Array.from({ length: n }, (_, i) => (
                    <div key={i} style={{
                      position: 'absolute', left: 0, right: 0, top: i * hourH + 2, height: hourH - 4, borderRadius: 6,
                      backgroundColor: C.subtle,
                    }} />
                  ))}
                  {events.map((e, ei) => {
                    if (e.day !== di) return null;
                    const isBooked = ei === booked;
                    const h = (e.to - e.from) * hourH - 4;
                    const top = (e.from - h0) * hourH + 2;
                    // the day's tiles run on past the last hour shown (cut by its edge, the week goes on), but never a
                    // sliced word: an appointment whose name would be cut is not drawn, and its second line only when it fits
                    if (top < 0 || top + 6 + 16 > gridH) return null;
                    const metaFits = h >= 46 && top + 6 + 16 + 1 + 15 <= gridH;
                    return (
                      <div key={ei} style={{
                        position: 'absolute', left: 3, right: 3, top, height: h, boxSizing: 'border-box',
                        borderRadius: 8, padding: '6px 8px', overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 1,
                        backgroundColor: isBooked ? C.blue : C.subtlest,
                        ...(isBooked ? {
                          opacity: show, transform: `scale(${0.9 + 0.1 * land})`, transformOrigin: '50% 50%',
                          boxShadow: '0 6px 16px rgba(20,116,196,0.35)',
                        } : {}),
                      }}>
                        <FitLine t="strong" box={{ flex: 'none' }} style={{ fontSize: 12, lineHeight: '16px', color: isBooked ? C.base : C.ink }}>{e.title}</FitLine>
                        {e.meta && metaFits ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                            <FitLine t="meta" style={{ fontSize: 11, lineHeight: '15px', color: isBooked ? 'rgba(255,255,255,0.85)' : C.sub }}>{e.meta}</FitLine>
                            {isBooked ? <Glyph name="task" size={14} colour={C.base} /> : null}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppWindow>
  );
}
