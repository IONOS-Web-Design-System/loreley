import { describe, it, expect, vi } from 'vitest';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Task 14 (spec Addendum B 2026-12-14, the user's item 1): on mv-p14b-ionos-3cfee1fe the "Erreichbar" pill cut the focus
// card's title to "Praxis Dr. med. Kell" (codegen drew its own head row; the SVG export then cut mid-glyph). The template
// now draws the head row (disc, title, one line, an optional pill) the way Task 12 draws the context row; when the title
// (or its line) and the pill do not fit side by side, the pill takes its own line under the head row instead of squeezing
// the title. Codegen passes the words, never the layout. The approved look of large-format.md §3 stays: a 36 px
// surface/subtle disc, the name 15 px 600 ink over one 11 px subtle line, the s pill at the row's end.
const clock = vi.hoisted(() => ({ frame: 0, durationInFrames: 150, fps: 30, width: 1280, height: 549 }));
vi.mock('remotion', async (importOriginal) => ({
  ...(await importOriginal<typeof import('remotion')>()),
  useCurrentFrame: () => clock.frame,
  useVideoConfig: () => ({
    width: clock.width, height: clock.height, fps: clock.fps, durationInFrames: clock.durationInFrames, id: 'test',
    defaultProps: {}, props: {}, defaultCodec: null, defaultOutName: null, defaultVideoImageFormat: null,
    defaultPixelFormat: null, defaultProResProfile: null,
  }),
}));

import { svgData as phone } from '@ionos-web-design-system/icon/system/filled-phone';
import {
  HEAD_PILL_LINE, HEAD_ROW_HEIGHT, HeadRow, headRow, headRowShift, headRowWraps, headPillWidth,
} from '../../ionos/HeadRow';
import { FocusCard, FOCUS_PADDING } from '../../ionos/FocusCard';
import { MomentLayout } from '../../ionos/MomentLayout';
import { MomentCursor } from '../../ionos/MomentCursor';
import { StatusPill } from '../../ionos/StatusPill';
import { ResultCard, resultCardHeight } from '../../ionos/ResultCard';
import { FlatIcon } from '../../promptWindow.icons';
import { fits, textWidth } from '../../ionos/textFit';
import { FONT_FAMILY, INK, SURFACE_SUBTLE, TEXT_SUBTLE } from '../../ionos/tokens';
import { kids, visible, walk, type StyledEl } from './helpers';

const style = (el: StyledEl) => (el.props.style ?? {}) as Record<string, unknown>;
const ofType = (root: unknown, type: unknown) => walk(root).filter((n) => n.type === type);
const holding = (root: unknown, text: string) =>
  walk(root).find((n) => typeof n.props.children === 'string' && visible(n.props.children) === text);
/** The floating focus card's inner width (300 − 2 × 20). */
const INNER = 300 - 2 * FOCUS_PADDING;
const DISC_AND_GAP = 36 + 12;
const LONG = 'Praxis Dr. med. Keller';
const SHORT = 'Rufweiterleitung';

describe('the head row: a pill never squeezes the title', () => {
  it('a long title + pill (the e2e "Praxis Dr. med. Keller" + "Erreichbar"): the title whole on its line, the pill on its own line under it', () => {
    const el = headRow({ title: LONG, line: '+49 89 4120 9380', icon: phone, pill: { label: 'Erreichbar' } }, INNER) as StyledEl;
    const [row, pillLine] = kids(el);
    expect(kids(el)).toHaveLength(2);
    expect(holding(row, LONG), 'the title, whole, in the head row').toBeDefined();
    expect(ofType(row, StatusPill), 'no pill beside the title').toHaveLength(0);
    expect(ofType(pillLine, StatusPill).map((p) => p.props.label)).toEqual(['Erreichbar']);
    expect(pillLine!.props['data-head-pill']).toBe(true);
    // the pill line sits under the words (indented past the disc), 8 px under the 36 px head row
    expect(style(pillLine!).paddingLeft).toBe(DISC_AND_GAP);
    expect(style(el).gap).toBe(8);
    expect(HEAD_PILL_LINE).toBe(8 + 24);
    // not vacuous: beside the pill the title would not have fit; on its own line it does
    const pillW = headPillWidth('Erreichbar');
    expect(fits(textWidth(LONG, 15, 600), INNER - DISC_AND_GAP - 12 - pillW)).toBe(false);
    expect(fits(textWidth(LONG, 15, 600), INNER - DISC_AND_GAP)).toBe(true);
  });

  it('a short title + pill (the step\'s "Rufweiterleitung" + "Aktiv"): the pill inline at the row\'s end, as §3 drew it', () => {
    const el = headRow({ title: SHORT, line: '+49 170 4821903', icon: phone, pill: { label: 'Aktiv' } }, INNER) as StyledEl;
    expect(kids(el)).toHaveLength(1);
    const [row] = kids(el);
    expect(holding(row, SHORT)).toBeDefined();
    const pills = ofType(row, StatusPill);
    expect(pills.map((p) => p.props.label)).toEqual(['Aktiv']);
    expect(walk(el).some((n) => n.props['data-head-pill'])).toBe(false);
    // the pill is the row's last item, after the words
    expect(walk(kids(row).at(-1)).includes(pills[0]!)).toBe(true);
  });

  it('headRowWraps agrees with the drawing; no pill never wraps; with no known width (outside a FocusCard) it stays inline', () => {
    expect(headRowWraps({ title: LONG, pill: { label: 'Erreichbar' } }, INNER)).toBe(true);
    expect(headRowWraps({ title: SHORT, pill: { label: 'Aktiv' } }, INNER)).toBe(false);
    expect(headRowWraps({ title: LONG }, INNER)).toBe(false);
    expect(headRowWraps({ title: LONG, pill: { label: 'Erreichbar' } }, undefined)).toBe(false);
    // the one line counts too: a short title over a long line wraps the pill rather than cut the line
    expect(headRowWraps({ title: 'Kontakt', line: 'praxis-dr-schmidt-und-partner.de', pill: { label: 'Erreichbar' } }, INNER)).toBe(true);
    // a wide card keeps the long title and its pill side by side
    expect(headRowWraps({ title: LONG, pill: { label: 'Erreichbar' } }, 520 - 2 * FOCUS_PADDING)).toBe(false);
  });

  // fix round 1 (review I2): `end` (a MoreButton, 24 px) comes out of the title's room; an empty label is no pill
  it('`end` takes its room from the title: a title that fits beside the pill alone wraps it once `end` is there too', () => {
    const more = createElement('i', { id: 'more' });
    // a title that just fits beside the "Aktiv" pill in the 260 px card
    const title = 'Rufweiterleitung';
    expect(headRowWraps({ title, pill: { label: 'Aktiv' } }, INNER)).toBe(false);
    expect(headRowWraps({ title, pill: { label: 'Aktiv' }, end: more }, INNER)).toBe(true);
    expect(headRowWraps({ title: LONG, pill: { label: '' } }, INNER)).toBe(false);
    expect(ofType(headRow({ title: LONG, pill: { label: '' } }, INNER), StatusPill)).toHaveLength(0);
  });

  it('the look of §3: a 36 px surface/subtle disc with a 20 px ink glyph, the name 15/600 ink over one 11/400 subtle line, each one line', () => {
    const el = headRow({ title: SHORT, line: '+49 170 4821903', icon: phone }, INNER) as StyledEl;
    const disc = walk(el).find((n) => style(n).width === 36 && style(n).borderRadius === 999)!;
    expect(style(disc)).toMatchObject({ height: 36, backgroundColor: SURFACE_SUBTLE, flexShrink: 0 });
    expect(ofType(disc, FlatIcon).map((i) => i.props)).toEqual([expect.objectContaining({ svg: phone, size: 20, colour: INK })]);
    const title = style(holding(el, SHORT)!);
    const line = style(holding(el, '+49 170 4821903')!);
    expect(title).toMatchObject({ fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 15, color: INK, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
    expect(line).toMatchObject({ fontFamily: FONT_FAMILY, fontWeight: 400, fontSize: 11, color: TEXT_SUBTLE, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
    // the two lines stack to the disc's 36 px: the head row stays 36 high
    expect(parseFloat(String(title.lineHeight)) + 2 + parseFloat(String(line.lineHeight))).toBe(HEAD_ROW_HEIGHT);
  });

  it('no icon: the initials, given or the title\'s (its first two words), 14 px 600 ink in the disc', () => {
    const own = headRow({ title: 'Julia Lehmann', initials: 'JL' }, INNER) as StyledEl;
    expect(holding(own, 'JL')).toBeDefined();
    expect(ofType(own, FlatIcon)).toHaveLength(0);
    expect(style(holding(own, 'JL')!)).toMatchObject({ fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 14, color: INK });
    expect(holding(headRow({ title: 'Julia Lehmann' }, INNER), 'JL')).toBeDefined();
    expect(holding(headRow({ title: 'praxis' }, INNER), 'P')).toBeDefined();
    // no line: the name alone, centred on the disc
    expect(walk(headRow({ title: 'Julia Lehmann' }, INNER)).filter((n) => style(n).fontSize === 11)).toHaveLength(0);
  });

  it('the pill: StatusPill size s, success by default (or its tone and icon), fading in with `shown` (opacity, a ≤ 6 px rise)', () => {
    const at = (shown?: number, extra = {}) => {
      const el = headRow({ title: SHORT, pill: { label: 'Aktiv', ...(shown === undefined ? {} : { shown }), ...extra } }, INNER) as StyledEl;
      const p = ofType(el, StatusPill)[0]!;
      const wrap = walk(el).find((n) => kids(n).includes(p))!;
      return { p, s: style(wrap) };
    };
    expect(at().p.props).toMatchObject({ tone: 'success', size: 's', label: 'Aktiv' });
    expect(at().s.opacity).toBe(1);
    expect(at(0).s).toMatchObject({ opacity: 0, transform: 'translateY(6px)' });
    expect(at(0.5).s).toMatchObject({ opacity: 0.5, transform: 'translateY(3px)' });
    expect(at(1).s.opacity).toBe(1);
    const neutral = at(1, { tone: 'neutral', icon: 'data:image/svg+xml,clock' }).p.props;
    expect(neutral).toMatchObject({ tone: 'neutral', icon: 'data:image/svg+xml,clock' });
    // the pill keeps its room while hidden: the layout never moves as it fades in
    expect(kids(headRow({ title: LONG, pill: { label: 'Erreichbar', shown: 0 } }, INNER) as StyledEl)).toHaveLength(2);
  });

  it('`end` (a dropdown\'s MoreButton) stays at the row\'s end and never moves to a line of its own', () => {
    const more = createElement('i', { id: 'more' });
    const el = headRow({ title: LONG, line: 'Ordner', end: more }, INNER) as StyledEl;
    expect(kids(el)).toHaveLength(1);
    expect(walk(kids(el)[0]).some((n) => n.props.id === 'more')).toBe(true);
  });

  it('inside a FocusCard the card\'s width decides: the long title and its pill wrap on a 300 card, stay inline on a 520 one', () => {
    const card = (width: number) => renderToStaticMarkup(createElement(FocusCard, { ai: false, width, height: 150 },
      createElement(HeadRow, { title: LONG, line: '+49 89 4120 9380', pill: { label: 'Erreichbar' } })));
    expect(card(300)).toContain('data-head-pill');
    expect(card(520)).not.toContain('data-head-pill');
    expect(card(300)).toContain(LONG);
    // outside a FocusCard: no width, so the estimate never wraps it (CSS flex-wrap still keeps the title whole)
    const bare = renderToStaticMarkup(createElement(HeadRow, { title: LONG, pill: { label: 'Erreichbar' } }));
    expect(bare).not.toContain('data-head-pill');
    expect(bare).toContain('flex-wrap:wrap');
  });
});

describe('headRowShift: a pill on its own line moves the block, and MomentLayout moves the cursor and the overlay with it', () => {
  const card = (title: string, label: string, width = 300) => createElement(FocusCard, { ai: false, width, height: 150 },
    createElement(HeadRow, { title, pill: { label } }), createElement('i', { id: 'block' }));

  it('reads the focused card\'s head row: 32 when its pill takes its own line, else 0; through wrappers and fragments', () => {
    expect(headRowShift(card(LONG, 'Erreichbar'), 300)).toBe(HEAD_PILL_LINE);
    expect(headRowShift(card(SHORT, 'Aktiv'), 300)).toBe(0);
    expect(headRowShift(card(LONG, 'Erreichbar', 520), 520)).toBe(0);
    expect(headRowShift(createElement('div', null, createElement(Fragment, null, card(LONG, 'Erreichbar'))), 300)).toBe(HEAD_PILL_LINE);
    expect(headRowShift(createElement(FocusCard, { ai: false, width: 300, height: 150 }, createElement('i')), 300)).toBe(0);
    expect(headRowShift(null, 300)).toBe(0);
  });

  it('MomentLayout shifts every cursor point and the rest below the head row, and the overlay, by that amount', () => {
    const points = [{ x: 150, y: 38, at: 0.3 }, { x: 150, y: 86, at: 0.45, act: 'click' as const }];
    const run = (title: string, label: string) => {
      const root = MomentLayout({
        layout: 'floating', context: () => null, marker: 'none',
        focus: () => card(title, label),
        focusOverlay: () => createElement('i', { id: 'menu' }),
        cursor: { points, rest: { x: 200, y: 100 } },
      }) as StyledEl;
      const cursor = walk(root).find((n) => n.type === MomentCursor)!;
      const overlay = walk(root).find((n) => kids(n).some((k) => k.props.id === 'menu'))!;
      return { points: cursor.props.points as typeof points, rest: cursor.props.rest, top: style(overlay).top };
    };
    const wrapped = run(LONG, 'Erreichbar');
    expect(wrapped.points.map((p) => p.y)).toEqual([38, 86 + HEAD_PILL_LINE]);
    expect(wrapped.rest).toEqual({ x: 200, y: 100 + HEAD_PILL_LINE });
    expect(wrapped.top).toBe(HEAD_PILL_LINE);
    const inline = run(SHORT, 'Aktiv');
    expect(inline.points).toBe(points);
    expect(inline.rest).toEqual({ x: 200, y: 100 });
    expect(inline.top).toBe(0);
  });
});

// Task 14 fix round 1 (F4): a result card with a two-line title and subtitle is 96 px, not the slot's 54; MomentLayout
// reserves its real height below the focused card (the band shrinks by the difference), so the card stays in the board.
describe('MomentLayout reserves a taller ResultCard below the focused card', () => {
  const run = (title: string, subtitle: string) => {
    const root = MomentLayout({
      layout: 'floating', context: () => null, marker: 'none',
      focus: (b) => createElement(FocusCard, { ai: false, width: b.w, height: b.h }),
      result: (b) => createElement(ResultCard, { title, subtitle, maxWidth: b.w }),
    }) as StyledEl;
    const wrap = walk(root).find((n) => kids(n).some((k) => k.type === ResultCard))!;
    const area = walk(root).find((n) => style(n).zIndex === 2 && style(n).flexDirection === 'column')!;
    return { h: style(wrap).height as number, bottom: style(wrap).bottom as number, band: style(area).height as number };
  };
  it('the sheet\'s card keeps the slot\'s 54; the two-line card is reserved at its height', () => {
    const short = run('Abmahnsicher', 'Rechtstexte aktuell');
    const long = run('Routineaufkommen eigenständig', 'Ihr Team konzentriert sich auf die Patientinnen und Patienten vor Ort');
    expect(short.h).toBe(54);
    expect(long.h).toBe(resultCardHeight({ title: 'Routineaufkommen eigenständig', subtitle: 'Ihr Team konzentriert sich auf die Patientinnen und Patienten vor Ort', maxWidth: 272 }));
    expect(long.h).toBeGreaterThan(54);
    expect(long.bottom - short.bottom).toBe(-(long.h - 54));
    expect(short.band - long.band).toBeCloseTo(long.h - 54, 6);
  });
});
