/**
 * Task 6c (gallery round 2): DomainSearch, a domain search and its result (prod audit type 13: 16 of 653 requests are
 * domain-search screens, 52 more name a domain inside another screen). Its own frame: the ContainerShell with one light
 * work area (the search field with the typed name, the exact match with its available tag, price and the primary
 * action, the other endings with their prices, a taken one). With `ai` the AI variant in the AppWindow: `query` is the
 * business described, the rows are the AI's suggestions, and the prompt is the shipped `PromptWindow` floating as the
 * highlight. Highlight corner: bottom-right (with `ai` bottom-left).
 * Template clock: the name types 6 → 28 %, the rows land 32 → 48 % (AI: 48 → 62 %), the match's action is pressed at 62 %
 * and turns to done. A taken first result shows the taken tag and no price or action. The rows that do not fit whole are
 * left out.
 * Task 6g (6e 7a5cb538: three rows, then blank; "im 1. Jahr, danac…"): the rows share the room left (46–56 px each), and
 * after the press the cart bar slides up at the foot (64 → 74 %) where the rows leave room for it: the cart glyph, the
 * picked domain and its price, the result's own words. Every word shows whole (`FitLine`; a note takes at most 40 % of its row and shrinks first).
 */
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { AppWindow } from './AppWindow';
import { ContainerShell } from './ContainerShell';
import { AiIcon, AI_SVG } from '../promptWindow.icons';
import { useHighlightZone } from './compactFrame';
import { C, FitLine, Glyph, ONE_LINE, OVERPASS, Tag, Txt, fitCount, fitText, useBeat } from './layoutKit';
import { textWidth } from './textFit';

export type DomainRow = { domain: string; price?: string; note?: string; taken?: boolean };
export type DomainSearchProps = {
  width: number; height: number;
  query: string; action?: string; pick: string;
  results: DomainRow[];
  tags: [string, string];
  ai?: { product: string; label: string };
};

const BAR = 30;
const GUTTER = 24;
const MATCH_H = 96;
const MATCH_TAKEN_H = 52;
const ROW_H = 46;
const ROW_MAX = 56;
const CART_H = 52;

export function DomainSearch({ width, height, query, action, pick, results, tags, ai }: DomainSearchProps) {
  const beat = useBeat();
  const frame = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const still = d <= 1;
  const typedN = still ? query.length : Math.round(interpolate(frame, [0.06 * (d - 1), 0.28 * (d - 1)], [0, query.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const typing = !ai && typedN < query.length;
  const rowsAt = ai ? 0.48 : 0.32;
  const pressAt = 0.62 * Math.max(0, d - 1);
  const press = interpolate(frame, [pressAt, pressAt + 3, pressAt + 10], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const done = still || frame >= pressAt + 3;
  const [match, ...rest] = results;
  const rise = (i: number) => {
    const t = beat(rowsAt + i * 0.04, rowsAt + 0.1 + i * 0.04);
    return { opacity: t, transform: `translateY(${(1 - t) * 10}px)` };
  };
  const onWhite = !!ai;
  const rowFill = onWhite ? C.subtle : C.base;
  // the rows that fit whole between the field (or the AI's brief) and the match, and the window's (the shell's) bottom
  // edge, as the gallery drew them: the last row may meet the edge
  const above = ai ? 20 + 60 + 10 : 18 + 56 + 10;
  // fix round 1 (R35): a taken first result is not offered: the taken tag, no price, no action, one line
  const matchH = match?.taken ? MATCH_TAKEN_H : MATCH_H;
  // Task 6g: the picked domain for the cart bar (the match, else the first free row)
  const picked = results.find((r) => !r.taken && r.price);
  const pad = ai ? 20 : 18;
  const room0 = (ai ? height - BAR : height - GUTTER) - above - (match ? matchH + 10 : 0) - pad;
  // the AI variant's rows give up to 8 px each before one is left out (the gallery's suggestions sat 38 px tall)
  const least = ai ? Math.max(38, Math.min(ROW_H, Math.floor((room0 + 10) / Math.max(1, Math.min(rest.length, 4))) - 10)) : ROW_H;
  const others = rest.slice(0, fitCount(room0, least, 10));
  // the rows first; the cart bar where the room they leave holds it; the rows share what is left, up to ROW_MAX each
  const showCart = !!picked && room0 - others.length * (least + 10) >= CART_H + 10;
  const room = room0 - (showCart ? CART_H + 10 : 0);
  const tight = others.length ? Math.max(least, Math.min(ROW_MAX, Math.floor((room + 10) / others.length) - 10)) : least;
  const rowInner = width - (ai ? 0 : Math.max(56, Math.round((69 / 563) * width)) + 48) - 2 * pad - 26;
  /** a note's slot: its own width at full size, at most 40 % of its row */
  const noteW = (note: string) => Math.min(Math.ceil(textWidth(note, 12, 400, 'open-sans') * 1.04 + 4), Math.round(0.4 * rowInner));
  // the highlight over the window (CompactFrame's zone): a row or the cart bar it reaches ends left of it, so its price
  // and action stay in view
  const zone = useHighlightZone();
  const left = ai ? 20 : Math.max(56, Math.round((69 / 563) * width)) + 24 + 18;
  const top0 = (ai ? BAR : GUTTER) + pad + (ai ? 60 + 10 : 56 + 4 + 10);
  const capW = (y0: number, y1: number) => (zone && y1 > zone.y && y0 < zone.y + zone.h && zone.x > left + 160 && zone.x < width
    ? { maxWidth: zone.x - 12 - left } : {});
  const rowTop = (i: number) => top0 + (match ? matchH + 10 : 0) + i * (tight + 10);
  const cartBottom = (ai ? height : height) - pad;
  const cartAt = 0.64 * Math.max(0, d - 1);
  const cart = still ? 1 : interpolate(frame, [cartAt, cartAt + 0.1 * Math.max(0, d - 1)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const matchRow = match?.taken ? (
    <div style={{ height: MATCH_TAKEN_H, boxSizing: 'border-box', borderRadius: 12, backgroundColor: rowFill, padding: '0 16px', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, minWidth: 0, ...rise(0) }}>
      <FitLine t="title" style={{ fontSize: 19, lineHeight: '24px', color: C.meta }}>{match.domain}</FitLine>
      <div style={{ display: 'flex', flexShrink: 0, maxWidth: '45%', minWidth: 0 }}><Tag label={tags[1]} tone="neutral" /></div>
    </div>
  ) : match ? (
    <div style={{ height: MATCH_H, boxSizing: 'border-box', borderRadius: 12, backgroundColor: rowFill, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0, minWidth: 0, ...rise(0) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <FitLine t="title" box={{ flex: '0 1 auto', width: Math.ceil(textWidth(match.domain, 19, 600) * 1.04 + 4) }} style={{ fontSize: 19, lineHeight: '24px' }}>{match.domain}</FitLine>
        <div style={{ display: 'flex', flexShrink: 0, maxWidth: '45%', minWidth: 0 }}><Tag label={tags[0]} tone="success" dot /></div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        {match.price ? (
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0, flex: '1 1 0' }}>
            <Txt t="title" style={{ flexShrink: 0, maxWidth: '50%' }}>{match.price}</Txt>
            {match.note ? <FitLine t="meta" style={{ fontSize: 12 }}>{match.note}</FitLine> : null}
          </div>
        ) : <div style={{ flex: '1 1 auto' }} />}
        <div style={{
          height: 36, padding: '0 14px', borderRadius: 8, flexShrink: 0, maxWidth: '55%', minWidth: 0, boxSizing: 'border-box',
          display: 'flex', alignItems: 'center', gap: 6, backgroundColor: done ? C.success : C.blue, transform: `scale(${1 - 0.06 * press})`,
        }}>
          <Glyph name={done ? 'check' : 'cart'} size={15} colour={C.base} />
          <Txt t="strong" style={{ fontSize: fitText(pick, { size: 13, weight: 600, face: 'open-sans', room: 0.55 * rowInner - 49 }).size, color: C.base }}>{pick}</Txt>
        </div>
      </div>
    </div>
  ) : null;

  const otherRows = others.map((r, i) => (
    <div key={`${r.domain}-${i}`} style={{
      borderRadius: 10, backgroundColor: rowFill, height: tight, boxSizing: 'border-box', padding: '0 10px 0 16px',
      display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, minWidth: 0, ...capW(rowTop(i), rowTop(i) + tight), ...rise(i + 1),
    }}>
      <FitLine t="strong" style={{ color: r.taken ? C.meta : C.ink }}>{r.domain}</FitLine>
      {r.taken ? <div style={{ display: 'flex', flexShrink: 0, maxWidth: '40%', minWidth: 0 }}><Tag label={tags[1]} tone="neutral" /></div> : (
        <>
          {r.price ? <Txt t="strong" style={{ flexShrink: 0, maxWidth: '25%' }}>{r.price}</Txt> : null}
          {r.note ? <FitLine t="meta" box={{ flex: `0 1 ${noteW(r.note)}px` }} style={{ fontSize: 12 }}>{r.note}</FitLine> : null}
          <div style={{
            width: 32, height: 32, borderRadius: 999, backgroundColor: onWhite ? C.base : C.subtle, flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}><Glyph name="cart" size={15} colour={C.accent} /></div>
        </>
      )}
    </div>
  ));

  // Task 6g: the cart bar at the foot, after the press: the picked domain and its price
  const cartBar = picked && showCart ? (
    <div style={{
      marginTop: 'auto', height: CART_H, boxSizing: 'border-box', borderRadius: 12, backgroundColor: onWhite ? C.subtle : C.base,
      ...capW(cartBottom - CART_H, cartBottom),
      padding: '0 8px 0 10px', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0, minWidth: 0,
      opacity: cart, transform: `translateY(${(1 - cart) * 14}px)`,
    }}>
      <div style={{ position: 'relative', width: 34, height: 34, borderRadius: 999, backgroundColor: C.blue, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Glyph name="cart" size={16} colour={C.base} />
        <div style={{ position: 'absolute', right: -3, top: -3, width: 16, height: 16, borderRadius: 999, backgroundColor: C.success, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Glyph name="check" size={10} colour={C.base} />
        </div>
      </div>
      <FitLine t="strong">{picked.domain}</FitLine>
      <Txt t="title" style={{ flexShrink: 0, maxWidth: '35%', paddingRight: 8 }}>{picked.price!}</Txt>
    </div>
  ) : null;

  if (ai) {
    return (
      <AppWindow productName={ai.product} width={width} height={height}>
        <div data-window-body="" style={{ width: '100%', height: height - BAR, boxSizing: 'border-box', padding: 20, display: 'flex', flexDirection: 'column', gap: 10, backgroundColor: C.base, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 14px', borderRadius: 12, backgroundColor: C.aiPale, flexShrink: 0, height: 60, boxSizing: 'border-box', minWidth: 0 }}>
            <div style={{ width: 32, height: 32, borderRadius: 999, backgroundColor: C.base, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <AiIcon svg={AI_SVG['filled-sparkles']} size={16} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <Txt t="label" style={{ color: C.aiText }}>{ai.label}</Txt>
              <Txt t="body" style={{ color: C.ink }}>{`„${query}“`}</Txt>
            </div>
          </div>
          {matchRow}
          {otherRows}
          {cartBar}
        </div>
      </AppWindow>
    );
  }
  const area = (
    <div style={{ height: height - GUTTER, padding: 18, display: 'flex', flexDirection: 'column', gap: 10, boxSizing: 'border-box' }}>
      <div style={{
        height: 52, borderRadius: 999, backgroundColor: C.base, display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0,
        padding: '0 6px 0 18px', boxShadow: typing ? `inset 0 0 0 1.5px ${C.active}` : undefined, marginBottom: 4, minWidth: 0,
      }}>
        <Glyph name="globe" size={18} colour={C.meta} />
        <div style={{ flex: '1 1 auto', minWidth: 0, display: 'flex', alignItems: 'center' }}>
          <div style={{ fontFamily: OVERPASS, fontWeight: 600, fontSize: 18, lineHeight: '24px', color: C.ink, ...ONE_LINE }}>{query.slice(0, typedN)}</div>
          <div style={{ width: 2, height: 20, marginLeft: 1, borderRadius: 1, flexShrink: 0, backgroundColor: C.ink, opacity: typing && Math.floor(frame / 8) % 2 === 0 ? 1 : 0 }} />
        </div>
        {action ? (
          <div style={{ height: 40, padding: '0 16px', borderRadius: 999, backgroundColor: C.blue, display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0, maxWidth: '40%', minWidth: 0, boxSizing: 'border-box' }}>
            <Glyph name="search" size={15} colour={C.base} />
            <Txt t="strong" style={{ fontSize: 13, color: C.base }}>{action}</Txt>
          </div>
        ) : null}
      </div>
      {matchRow}
      {otherRows}
      {cartBar}
    </div>
  );
  return <ContainerShell width={width} height={height} railIcons={['globe', 'cart', 'shield', 'envelope']} areas={[area]} />;
}
