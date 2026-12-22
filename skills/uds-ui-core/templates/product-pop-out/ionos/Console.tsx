/**
 * Task 6c: Console, a server or cloud status screen (prod audit type 2, 8.6 %). Its own frame, the ContainerShell
 * (hosting is a non-AI product) with ONE light work area, cut at the shell's bottom edge as the shell does. In it: the
 * server's head (name, line, status), 2–4 metric tiles, a 24 h load chart and the instances with their status.
 * Task 6g (6e: blank below the chart): the instances that fit whole sit under the chart and the chart takes the rest of
 * the area down to the shell's edge (a chart grows when there are few rows); every word shows whole (`FitLine`).
 * An instance row the highlight reaches ends left of it (`useHighlightZone`). Highlight corner: bottom-right; without `size`, `CompactFrame` gives the Console the S window on a canvas under 600 px
 * high (`Console.compactSize`).
 * Template clock: the chart draws 15 → 50 %, the instances' status tags land 40 → 60 %.
 */
import { ContainerShell } from './ContainerShell';
import { useHighlightZone, type FrameSize } from './compactFrame';
import { C, FitLine, Glyph, Tag, Txt, useBeat } from './layoutKit';

export type ConsoleProps = {
  width: number; height: number;
  title: string; line?: string; status?: string;
  metrics: [string, string][];
  chart: { label: string; values: number[]; note?: string };
  nodes?: { name: string; meta?: string; status: string; tone?: 'success' | 'caution' | 'neutral' }[];
  rail?: string[];
};

/** The shell's gutter above its work area (ContainerShell's 24 px). */
const GUTTER = 24;
const NODE_H = 46;

/**
 * Task 6g: the gradient's id is a function of the values (FNV-1a), never `useId`: React's client renderer draws a `useId`
 * from a page-wide counter, so agent-svc's SVG capture (which remounts the composition on every frame) numbered it anew
 * on each frame and its fresh re-capture differed ("the composition depends on render history"). Two charts with the
 * same values share one identical gradient.
 */
export function chartId(values: number[]): string {
  let h = 0x811c9dc5;
  for (const ch of values.join(',')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return `console-area-${h.toString(36)}`;
}

function AreaChart({ values, height, draw }: { values: number[]; height: number; draw: number }) {
  const id = chartId(values);
  const max = Math.max(...values, 1) * 1.15;
  const pts = values.map((v, i) => [(i / Math.max(1, values.length - 1)) * 100, 40 - (v / max) * 40] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  const area = `${line} L100,40 L0,40 Z`;
  return (
    <div style={{ position: 'relative', height, overflow: 'hidden', width: `${draw * 100}%` }}>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0, width: `${100 / Math.max(draw, 0.001)}%`, height }}>
        <defs>
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={C.blue} stopOpacity={0.28} />
            <stop offset="1" stopColor={C.blue} stopOpacity={0} />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#${id})`} />
        <path d={line} fill="none" stroke={C.blue} strokeWidth={2.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export function Console({ width, height, title, line, status, metrics, chart, nodes = [], rail = ['server', 'database', 'globe', 'shield'] }: ConsoleProps) {
  const beat = useBeat();
  const narrow = width < 540;
  const pad = narrow ? 14 : 18;
  const base = narrow ? 64 : 84;
  // the area above the shell's bottom edge: the head, the tiles, the chart card at its base height, the instances that
  // fit whole under it, the bottom padding; the chart takes what is left
  const visible = height - GUTTER;
  const above = pad + 40 + 12 + 62 + 12;
  const card = (h: number) => 12 + 20 + 8 + h + 10;
  const room = visible - above - card(base) - pad;
  const shown = nodes.slice(0, Math.max(0, Math.floor((room + 0) / (NODE_H + 12))));
  const chartH = Math.max(base, visible - above - pad - shown.length * (NODE_H + 12) - (12 + 20 + 8 + 10));
  // an instance row the highlight reaches (CompactFrame's zone) ends left of it, so its status stays in view
  const zone = useHighlightZone();
  const left = Math.max(56, Math.round((69 / 563) * width)) + GUTTER + pad;
  const rowTop = (i: number) => GUTTER + above + card(chartH) + 12 + i * (NODE_H + 12);
  const capW = (i: number) => (zone && rowTop(i) + NODE_H > zone.y && zone.x > left + 200 && zone.x < width ? { maxWidth: zone.x - 12 - left } : {});
  const area = (
    <div style={{ padding: pad, display: 'flex', flexDirection: 'column', gap: 12, boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 40, minWidth: 0 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10, backgroundColor: C.base, flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}><Glyph name="server" size={20} colour={C.accent} /></div>
        <div style={{ display: 'flex', flexDirection: 'column', flex: '1 1 0', minWidth: 0 }}>
          {/* Task 6l (R50): floor 80 %, not 85 %: a 30-character title (the planner's "titles ≤ 30") reaches the 85 % floor
              in the S window's head and still drew "…" */}
          <FitLine t="title" box={{ flex: 'none' }} floor={0.8}>{title}</FitLine>
          {line ? <FitLine t="meta" box={{ flex: 'none' }}>{line}</FitLine> : null}
        </div>
        {status ? <div style={{ display: 'flex', flexShrink: 0, maxWidth: '40%', minWidth: 0 }}><Tag label={status} tone="success" dot size="m" /></div> : null}
      </div>
      <div style={{ display: 'flex', gap: 8, height: 62 }}>
        {metrics.slice(0, narrow ? 3 : 4).map(([label, value], i) => (
          <div key={i} style={{
            flex: '1 1 0', minWidth: 0, borderRadius: 10, backgroundColor: C.base, padding: '10px 12px', boxSizing: 'border-box',
            display: 'flex', flexDirection: 'column', gap: 2,
          }}>
            <FitLine t="label" box={{ flex: 'none' }}>{label}</FitLine>
            <FitLine t="title" box={{ flex: 'none' }} style={{ fontSize: 18, lineHeight: '24px' }}>{value}</FitLine>
          </div>
        ))}
      </div>
      <div style={{ borderRadius: 10, backgroundColor: C.base, padding: '12px 14px 10px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0, height: 20 }}>
          <FitLine t="strong">{chart.label}</FitLine>
          {chart.note ? <Txt t="meta" style={{ flexShrink: 0, maxWidth: '40%' }}>{chart.note}</Txt> : null}
        </div>
        <AreaChart values={chart.values} height={chartH} draw={Math.max(0.001, beat(0.15, 0.5))} />
      </div>
      {shown.map((n, i) => {
        const t = beat(0.4 + i * 0.05, 0.52 + i * 0.05);
        return (
          <div key={i} style={{
            height: NODE_H, boxSizing: 'border-box', borderRadius: 10, backgroundColor: C.base, padding: '0 12px',
            display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0, minWidth: 0, ...capW(i),
          }}>
            <div style={{
              width: 30, height: 30, borderRadius: 999, backgroundColor: C.subtle, flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}><Glyph name="server" size={15} colour={C.accent} /></div>
            <Txt t="strong" style={{ flexShrink: 0, maxWidth: '45%' }}>{n.name}</Txt>
            {n.meta ? <FitLine t="meta">{n.meta}</FitLine> : <div style={{ flex: '1 1 auto' }} />}
            <div style={{ display: 'flex', flexShrink: 0, maxWidth: '40%', minWidth: 0, opacity: t, transform: `scale(${0.85 + 0.15 * t})` }}>
              <Tag label={n.status} tone={n.tone ?? 'success'} dot />
            </div>
          </div>
        );
      })}
    </div>
  );
  return <ContainerShell width={width} height={height} railIcons={rail} areas={[area]} />;
}
/** Task 6g: the Console's window without a `size` (`CompactFrame` reads it): S on a canvas under 600 px high, else M.
 *  The small window is the Console's alone; every other layout's default is M. */
Console.compactSize = (_canvasW: number, canvasH: number): FrameSize => (canvasH < 600 ? 'S' : 'M');
