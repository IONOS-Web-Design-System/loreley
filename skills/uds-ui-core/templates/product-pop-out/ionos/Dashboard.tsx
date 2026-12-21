/**
 * Task 6c: Dashboard, KPIs and one chart (prod audit type 12 plus the folded "other" panels; 4.9 %). On surface/subtle
 * the title and the period, 2–4 KPI tiles (label, figure, change), a bar chart card and, when the body is wide enough, a
 * short list card. Its own frame: the AppWindow, or with `frame="shell"` the ContainerShell (hosting). Highlight corner:
 * bottom-right.
 * Template clock: the figures count up and the bars grow 12 → 45 %; the newest bar fills in the button blue. Three KPIs
 * under 640 px, the list only from 520 px.
 * Task 6g: in the shell the chart takes the area down to the shell's edge (no blank under it); every word shows whole
 * (`FitLine`).
 */
import { AppWindow } from './AppWindow';
import { ContainerShell } from './ContainerShell';
import { Avatar, C, FitLine, Glyph, Tag, Txt, countUp, fitCount, useBeat } from './layoutKit';

export type DashboardProps = {
  product: string; width: number; height: number; frame?: 'app' | 'shell';
  title: string; period?: string;
  kpis: { label: string; value: string; delta?: string }[];
  chart: { label: string; values: number[]; labels?: string[] };
  list?: { title: string; rows: [string, string][] };
};

const BAR = 30;
/** The shell's gutter above its work area (ContainerShell's 24 px). */
const GUTTER = 24;
const LIST_ROW = 33;
/** The chart card's height in the shell when it has the room (the gallery's). */
const SHELL_CHART = 200;

export function Dashboard({ product, width, height, frame = 'app', title, period, kpis, chart, list }: DashboardProps) {
  const beat = useBeat();
  const grow = beat(0.12, 0.45);
  const shell = frame === 'shell';
  const innerW = shell ? width - Math.max(56, Math.round((69 / 563) * width)) - 48 : width;
  const showList = !!list && innerW >= 520;
  const max = Math.max(...chart.values, 1);
  // the chart row's height: the body less the title, the KPI row and the gaps; in the shell what is left above the
  // shell's bottom edge (Task 6g: before, the gallery's 200 px, with a blank band under it on a tall window)
  const kpiH = 24 + 16 + 2 + 30 + (kpis.some((k) => k.delta) ? 2 + 16 : 0);
  const above = 16 + (period ? 28 : 26) + 12 + kpiH + 12;
  const shellRoom = height - GUTTER - above - 16;
  const chartH = shell ? Math.max(Math.min(SHELL_CHART, shellRoom), shellRoom) : Math.max(0, height - BAR) - above - 16;
  // the list's whole rows (the card's bottom padding may take the last row's lower part: it clips at its padding box)
  const nRows = list ? Math.min(4, fitCount(chartH - 12 - 20 - 10 - 4, LIST_ROW, 10)) : 0;
  const content = (
    <div {...(shell ? {} : { 'data-window-body': '' })} style={{
      width: '100%', height: shell ? 'auto' : Math.max(0, height - BAR), boxSizing: 'border-box', padding: 16,
      display: 'flex', flexDirection: 'column', gap: 12, backgroundColor: C.subtle,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, minWidth: 0 }}>
        <FitLine t="headline">{title}</FitLine>
        {period ? <div style={{ display: 'flex', flexShrink: 0, maxWidth: '45%', minWidth: 0 }}><Tag label={period} tone="info" size="m" /></div> : null}
      </div>
      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
        {kpis.slice(0, innerW >= 640 ? 4 : 3).map((k, i) => (
          <div key={i} style={{
            flex: '1 1 0', minWidth: 0, borderRadius: 12, backgroundColor: C.base, padding: '12px 14px',
            display: 'flex', flexDirection: 'column', gap: 2,
          }}>
            <FitLine t="label" box={{ flex: 'none' }}>{k.label}</FitLine>
            <FitLine t="figure" box={{ flex: 'none' }}>{countUp(k.value, grow)}</FitLine>
            {k.delta ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 }}>
                <Glyph name="up" size={12} colour={C.success} />
                <FitLine t="label" style={{ color: C.success }}>{k.delta}</FitLine>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <div style={{ flex: shell ? `0 0 ${chartH}px` : '1 1 0', minHeight: 0, display: 'flex', gap: 8 }}>
        <div style={{
          flex: '2 1 0', minWidth: 0, borderRadius: 12, backgroundColor: C.base, padding: '12px 14px',
          display: 'flex', flexDirection: 'column', gap: 10,
        }}>
          <FitLine t="strong" box={{ flex: 'none' }}>{chart.label}</FitLine>
          <div style={{ flex: '1 1 0', minHeight: 60, display: 'flex', alignItems: 'flex-end', gap: 8 }}>
            {chart.values.map((v, i) => (
              <div key={i} style={{ flex: '1 1 0', minWidth: 0, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
                <div style={{ flex: '1 1 0', minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                  <div style={{
                    height: `${(v / max) * 100 * grow}%`, minHeight: 2, borderRadius: 5,
                    backgroundColor: i === chart.values.length - 1 ? C.blue : C.subtlest,
                  }} />
                </div>
                {chart.labels?.[i] ? <Txt t="meta" style={{ fontSize: 11, lineHeight: '14px', textAlign: 'center' }}>{chart.labels[i]}</Txt> : null}
              </div>
            ))}
          </div>
        </div>
        {showList ? (
          <div style={{
            flex: '1 1 0', minWidth: 0, borderRadius: 12, backgroundColor: C.base, padding: '12px 14px',
            display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden',
          }}>
            <FitLine t="strong" box={{ flex: 'none' }}>{list!.title}</FitLine>
            {list!.rows.slice(0, nRows).map(([name, line], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flexShrink: 0 }}>
                <Avatar name={name} size={30} />
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: '1 1 0' }}>
                  <FitLine t="strong" box={{ flex: 'none' }} style={{ fontSize: 13, lineHeight: '17px' }}>{name}</FitLine>
                  <FitLine t="meta" box={{ flex: 'none' }} style={{ fontSize: 12, lineHeight: '16px' }}>{line}</FitLine>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
  if (shell) return <ContainerShell width={width} height={height} railIcons={['performance', 'server', 'globe', 'shield']} areas={[content]} />;
  return <AppWindow productName={product} width={width} height={height}>{content}</AppWindow>;
}
