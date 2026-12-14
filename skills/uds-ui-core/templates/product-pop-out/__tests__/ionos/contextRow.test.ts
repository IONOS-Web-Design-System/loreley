import { describe, it, expect, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Task 12 (spec addendum 2026-12-14, the user's review of mv-p14-ionos-3cfee1fe): the context card's row. (1) Its icon
// was codegen's white glyph on the light card (#FFFFFF on #F4F7FA, about 1.1:1); the template now draws the row and
// colours the icon by the card's tone, never the caller. (2) The context card says where the moment starts with real
// words and its own quiet motion: one soft pulse ring from the icon disc inside 15–35 %, a check badge settling on the
// disc with the result window (60–70 %, not on `grow` or `protect`); nothing else on the card moves; a still is the
// settled state. Controller ruling (Task 12 follow-up): protect's context holds the incoming change, whose verdict may be
// "blocked", so a green check there would contradict it; protect keeps the cue.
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
import { CONTEXT_MAX_ROW_HEIGHT, CONTEXT_ROW, CONTEXT_TITLE_LINES, CONTEXT_TWO_LINE_HEIGHT, SubContentCard } from '../../ionos/SubContentCard';
import { hyphenate } from '../../ionos/hyphenate';
import { lineCount, wordsFit } from '../../ionos/textFit';
import { MOMENT_ARRANGEMENTS, momentPlacement } from '../../ionos/momentGeometry';
import { chromiumAvailable, layoutInChromium } from './chromium';
import { MOMENT_REST_FROM, MOMENT_ROW_CUE, MOMENT_TIMING, MomentLayout, momentRowMotion } from '../../ionos/MomentLayout';
import { MOMENT_MOVEMENTS, type MomentMovement } from '../../ionos/momentGeometry';
import { FlatIcon } from '../../promptWindow.icons';
import { SkeletonBar } from '../../ionos/parts';
import { SUB_DARK, SURFACE_SUBTLE } from '../../ionos/tokens';
import { visible, walk, type StyledEl } from './helpers';

/** WCAG 2.x relative luminance of a `#RRGGBB` colour. */
const luminance = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};
/** WCAG contrast ratio of two `#RRGGBB` colours. */
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};
const style = (el: StyledEl) => (el.props.style ?? {}) as Record<string, unknown>;
const ofType = (root: unknown, type: unknown) => walk(root).filter((n) => n.type === type);
const texts = (root: unknown) =>
  walk(root).flatMap((n) => (typeof n.props.children === 'string' ? [visible(n.props.children)] : []));
const TONES = ['light', 'dark'] as const;
const ROW = { icon: phone, title: 'Eingehender Anruf', meta: 'Marie Becker' };

describe('the contrast checker is not vacuous', () => {
  it('reads the WCAG ratios: black on white 21, the evidence run\'s white glyph on the light card under 3', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrast('#FFFFFF', SURFACE_SUBTLE)).toBeLessThan(1.2);
  });
});

describe('SubContentCard row: the template draws it, the icon in the tone\'s accessible colour', () => {
  it.each(TONES)('%s: the icon is at least 3:1 against the card fill and its disc, computed from the drawn colours', (tone) => {
    const card = SubContentCard({ tone, width: 260, row: ROW }) as StyledEl;
    const fill = style(card).backgroundColor as string;
    expect(fill).toBe(tone === 'light' ? SURFACE_SUBTLE : SUB_DARK);
    const [icon] = ofType(card, FlatIcon).filter((n) => n.props.svg === phone);
    expect(icon, 'the row icon').toBeDefined();
    const colour = icon!.props.colour as string;
    expect(colour).toBe(CONTEXT_ROW[tone].icon);
    const disc = walk(card).find((n) => style(n).width === 36 && style(n).borderRadius === 999 && walk(n).includes(icon!))!;
    expect(disc, 'the 36px disc').toBeDefined();
    expect(style(disc).backgroundColor).toBe(CONTEXT_ROW[tone].disc);
    expect(contrast(colour, fill), `${tone} icon on the card`).toBeGreaterThanOrEqual(3);
    expect(contrast(colour, CONTEXT_ROW[tone].disc), `${tone} icon on its disc`).toBeGreaterThanOrEqual(3);
  });

  it.each(TONES)('%s: the title and meta are real text, ≥ 4.5:1 on the card; the title ≥ 14px', (tone) => {
    const card = SubContentCard({ tone, row: ROW }) as StyledEl;
    expect(texts(card)).toEqual(['Eingehender Anruf', 'Marie Becker']);
    expect(ofType(card, SkeletonBar)).toHaveLength(0);
    const fill = style(card).backgroundColor as string;
    const title = walk(card).find((n) => n.props.children === ROW.title)!;
    const meta = walk(card).find((n) => n.props.children === ROW.meta)!;
    expect(style(title).color).toBe(CONTEXT_ROW[tone].title);
    expect(style(meta).color).toBe(CONTEXT_ROW[tone].meta);
    expect(style(title).fontSize as number).toBeGreaterThanOrEqual(14);
    for (const el of [title, meta]) {
      expect(contrast(style(el).color as string, fill)).toBeGreaterThanOrEqual(4.5);
      // one line each: a long context ellipsizes inside the card, never wraps out of the 92px box
      expect(style(el)).toMatchObject({ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
    }
  });

  it('no row text: the icon beside two skeleton bars in the card\'s tone (today\'s icon + bars); a missing part is its bar', () => {
    for (const tone of TONES) {
      const bare = SubContentCard({ tone, row: { icon: phone } }) as StyledEl;
      expect(texts(bare)).toEqual([]);
      const bars = ofType(bare, SkeletonBar);
      expect(bars.map((b) => b.props.height ?? 8)).toEqual([12, 8]);
      expect(bars.every((b) => b.props.tone === tone)).toBe(true);
      expect(ofType(bare, FlatIcon).some((n) => n.props.svg === phone && n.props.colour === CONTEXT_ROW[tone].icon)).toBe(true);
    }
    const titleOnly = SubContentCard({ tone: 'light', row: { icon: phone, title: 'Website' } }) as StyledEl;
    expect(texts(titleOnly)).toEqual(['Website']);
    expect(ofType(titleOnly, SkeletonBar).map((b) => b.props.height ?? 8)).toEqual([8]);
    const metaOnly = SubContentCard({ tone: 'light', row: { icon: phone, meta: 'praxis-weber.de' } }) as StyledEl;
    expect(texts(metaOnly)).toEqual(['praxis-weber.de']);
    expect(ofType(metaOnly, SkeletonBar).map((b) => b.props.height ?? 8)).toEqual([12]);
  });

  it('children still win over the row; no row and no children: the default four bars, as before', () => {
    const own = SubContentCard({ tone: 'light', row: ROW, children: createElement('i', null, 'mine') }) as StyledEl;
    expect(texts(own)).toEqual(['mine']);
    expect(ofType(own, FlatIcon)).toHaveLength(0);
    expect(ofType(SubContentCard({ tone: 'light' }), SkeletonBar).map((b) => b.props.width)).toEqual([140, 220, 200, 170]);
  });

  it('outside MomentLayout (IONOS small, a piece) the row is static: no cue ring, no check badge', () => {
    const html = renderToStaticMarkup(createElement(SubContentCard, { tone: 'light', row: ROW }));
    expect(html).not.toContain('data-context-cue');
    expect(html).not.toContain('data-context-settle');
    expect(html).toContain('Eingehender Anruf');
  });
});

describe('momentRowMotion: the context row\'s cue and settle on the clip', () => {
  const D = 150;
  const [cueFrom, cueTo] = MOMENT_ROW_CUE;
  it('the cue window is 15–35 %, the settle the result window (60–70 %)', () => {
    expect(MOMENT_ROW_CUE).toEqual([0.15, 0.35]);
    expect(MOMENT_TIMING.result).toEqual([0.6, 0.7]);
  });
  it('the cue is 0 (no ring) before 15 % and from 35 %, between 0 and 1 inside', () => {
    for (let f = 0; f < D; f++) {
      const { cue } = momentRowMotion(f, D, false, 'answer');
      if (f <= cueFrom * D || f >= cueTo * D) expect(cue, `frame ${f}`).toBe(0);
      else expect(cue > 0 && cue < 1, `frame ${f}: ${cue}`).toBe(true);
    }
  });
  it('the settle is 0 before 60 %, rises in the result window, is 1 from 70 % and on a still', () => {
    for (let f = 0; f < D; f++) {
      const { settle } = momentRowMotion(f, D, false, 'answer');
      if (f <= MOMENT_TIMING.result[0] * D) expect(settle, `frame ${f}`).toBe(0);
      if (f >= MOMENT_TIMING.result[1] * D) expect(settle, `frame ${f}`).toBe(1);
    }
    expect(momentRowMotion(100, D, false, 'answer').settle).toBeGreaterThan(0);
    expect(momentRowMotion(100, D, false, 'answer').settle).toBeLessThan(1);
    expect(momentRowMotion(0, D, true, 'answer')).toEqual({ cue: 0, settle: 1 });
    expect(MOMENT_REST_FROM).toBe(0.7);
  });
  it('every movement but grow and protect settles; those two never do; no movement settles too', () => {
    const none = (m: MomentMovement) => m === 'grow' || m === 'protect';
    for (const m of MOMENT_MOVEMENTS as readonly MomentMovement[]) {
      expect(momentRowMotion(D - 1, D, false, m).settle, m).toBe(none(m) ? 0 : 1);
      expect(momentRowMotion(0, D, true, m).settle, `${m} still`).toBe(none(m) ? 0 : 1);
      for (let f = 0; f < D; f++) if (none(m)) expect(momentRowMotion(f, D, false, m).settle, `${m}@${f}`).toBe(0);
      // the cue plays on every movement
      expect(momentRowMotion(Math.round(0.25 * D), D, false, m).cue, m).toBeGreaterThan(0);
    }
    expect(momentRowMotion(D - 1, D, false, undefined).settle).toBe(1);
  });
});

describe('MomentLayout runs the cue and settle on the context card\'s row', () => {
  const D = clock.durationInFrames;
  const render = (frame: number, extra: Record<string, unknown> = {}, layout: 'floating' | 'frame' = 'floating') => {
    clock.frame = frame;
    return renderToStaticMarkup(createElement(MomentLayout, {
      layout, marker: 'none', movement: 'answer',
      context: (b: { w: number }) => createElement(SubContentCard, { tone: 'light', width: b.w, row: ROW }),
      focus: () => createElement('i', { id: 'focus' }), ...extra,
    } as never));
  };
  /** The ring's opacity in the markup, or null when no ring is drawn. */
  const ring = (html: string) => {
    const m = /<div data-context-cue="true" style="([^"]*)"/.exec(html);
    if (!m) return null;
    return Number(/opacity:([\d.e-]+)/.exec(m[1]!)?.[1] ?? 1);
  };
  const badge = (html: string) => html.includes('data-context-settle');

  it('the cue ring is invisible before 15 % and after 35 %, a soft ring (≤ 0.35 opacity) inside', () => {
    let peak = 0;
    for (let f = 0; f < D; f++) {
      const r = ring(render(f));
      if (f <= 0.15 * D || f >= 0.35 * D) expect(r === null || r === 0, `frame ${f}: ${r}`).toBe(true);
      else { expect(r, `frame ${f}`).not.toBeNull(); peak = Math.max(peak, r!); }
    }
    expect(peak).toBeGreaterThan(0.1);
    expect(peak).toBeLessThanOrEqual(0.35);
  });

  // render proof (2026-12-14): a 14 px ring crossed the title's first letter; it stays inside the row's 12 px gap
  it('the ring never reaches the words: it spreads less than the row\'s gap, inside the card\'s padding', () => {
    for (let f = 23; f < 53; f++) {
      const m = /<div data-context-cue="true" style="[^"]*left:(-?[\d.e-]+)px/.exec(render(f));
      expect(m, `frame ${f}`).not.toBeNull();
      expect(-Number(m![1]), `frame ${f}`).toBeLessThan(12);
    }
  });

  it('the check badge is absent before 60 % and present at rest and on a still; never on grow or protect', () => {
    for (const f of [0, 20, 45, 60, 89]) expect(badge(render(f)), `frame ${f}`).toBe(false);
    for (const f of [105, 120, 149]) expect(badge(render(f)), `frame ${f}`).toBe(true);
    expect(badge(render(0, { still: true }))).toBe(true);
    expect(ring(render(Math.round(0.25 * D), { still: true }))).toBeNull();
    for (const f of [0, 37, 105, 149]) expect(badge(render(f, { movement: 'grow', place: { context: { x: 0, y: 0, w: 0.4 } } })), `grow@${f}`).toBe(false);
    expect(badge(render(0, { movement: 'grow', still: true, place: { context: { x: 0, y: 0, w: 0.4 } } }))).toBe(false);
    // protect (its preset has a context card): no check at any frame or on a still, the cue ring still plays
    for (const f of [0, 37, 95, 105, 149]) expect(badge(render(f, { movement: 'protect' })), `protect@${f}`).toBe(false);
    expect(badge(render(0, { movement: 'protect', still: true }))).toBe(false);
    expect(ring(render(Math.round(0.25 * D), { movement: 'protect' }))).toBeGreaterThan(0);
  });

  it('nothing else on the context card moves: at 25 % and at rest the card differs only by the ring and the badge', () => {
    const strip = (html: string) => html
      .replace(/<div data-context-cue="true"[^>]*><\/div>/g, '')
      .replace(/<div data-context-settle="true"[\s\S]*?<\/div><\/div>/g, '');
    // 30 %: inside the cue, every entrance but the context's own cue at rest (the focused card landed at 25 %)
    const cue = render(Math.round(0.3 * D));
    const rest = render(120);
    expect(ring(cue)).not.toBeNull();
    expect(badge(rest)).toBe(true);
    expect(strip(cue)).toBe(strip(rest));
    // the strip is not vacuous: it removed something from each
    expect(strip(cue)).not.toBe(cue);
    expect(strip(rest)).not.toBe(rest);
  });

  it('the main frame (no context card row by design) gets no row motion', () => {
    for (const f of [37, 120]) {
      const html = render(f, {}, 'frame');
      expect(ring(html)).toBeNull();
      expect(badge(html)).toBe(false);
    }
  });
});

// Task 14 (controller addition to spec Addendum B 2026-12-14): write's 170 px context card on 4:3 and square showed
// "Terminan…" (presets/context-card/sheet-fr1-wide.png): even one word is wider than the narrow card's text column, so a
// word cap cannot help. The title is whole: a title wider than its column wraps to two lines, German-hyphenated like the
// other wrapping labels, with the disc on top (where the cue box is); a title that fits keeps today's one line.
describe('Task 14: the context row\'s title is whole', () => {
  const NARROW = { icon: phone, title: 'Terminanfrage', meta: 'Frau Dr. Weber' };
  const titleOf = (card: StyledEl, text: string) =>
    walk(card).find((n) => typeof n.props.children === 'string' && visible(n.props.children) === text)!;
  const rowOf = (card: StyledEl) => walk(card).find((n) => style(n).gap === 12 && style(n).display === 'flex' && style(n).minWidth === 0)!;

  it('a title wider than its column (170 px card): it wraps (three lines at most), hyphenated, the disc at the row\'s top', () => {
    const card = SubContentCard({ tone: 'light', width: 170, row: NARROW }) as StyledEl;
    const t = titleOf(card, 'Terminanfrage');
    expect(style(t)).toMatchObject({ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: CONTEXT_TITLE_LINES, overflow: 'hidden', hyphens: 'manual', overflowWrap: 'anywhere', lineHeight: '19px' });
    expect(CONTEXT_TITLE_LINES).toBe(3);
    expect(style(t).whiteSpace).toBeUndefined();
    expect(style(t).textOverflow).toBeUndefined();
    expect(String(t.props.children)).toContain('­');
    expect(style(rowOf(card)).alignItems).toBe('flex-start');
    // the meta stays one line (its ellipsis, if any, is one the SVG export now draws)
    expect(style(titleOf(card, 'Frau Dr. Weber'))).toMatchObject({ whiteSpace: 'nowrap', textOverflow: 'ellipsis' });
    // the card's height then: padding, two (at most three) title lines, the gap and the meta line
    expect(CONTEXT_TWO_LINE_HEIGHT).toBe(20 + 2 * 19 + 6 + 15 + 20);
    expect(CONTEXT_MAX_ROW_HEIGHT).toBe(20 + 3 * 19 + 6 + 15 + 20);
  });

  it('a title that fits keeps today\'s row: one line with the ellipsis backstop, the disc centred', () => {
    const card = SubContentCard({ tone: 'light', width: 260, row: ROW }) as StyledEl;
    expect(style(titleOf(card, ROW.title))).toMatchObject({ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
    expect(String(titleOf(card, ROW.title).props.children)).not.toContain('­');
    expect(style(rowOf(card)).alignItems).toBe('center');
    // the same word fits a wide card
    const wide = SubContentCard({ tone: 'light', width: 260, row: NARROW }) as StyledEl;
    expect(style(titleOf(wide, 'Terminanfrage')).whiteSpace).toBe('nowrap');
  });
});

// Fix round 1, controller ruling on I3: a context title may take a third line before it is ever cut, and the planner keeps
// it ≤ 3 words and ≤ ~20 characters, so a typical title takes two. No preset is widened (ruling), so the long 3-word title
// the review tried, "Neue Terminanfrage Sprechstunde", needs a 190 px card for three lines: four presets on 4:3 and square
// place a narrower one and cut it there (KNOWN_TOO_NARROW, reported to the controller); every other preset and the approved
// board hold it whole. Checked by the estimate on every preset × the five shapes, and by Chromium.
const SHAPES = [[1280, 549], [1280, 720], [1024, 768], [1080, 1080], [720, 1280]] as const;
const LONGEST = 'Neue Terminanfrage Sprechstunde';
/** Titles of ≤ 20 characters as the e2e plans wrote them (mv-p14b-: Terminanfrage, Hannah Schmitt, Praxis-Website). */
const TYPICAL = ['Terminanfrage', 'Hannah Schmitt', 'Praxis-Website', 'Neue Bewerbung', 'Rückruf Praxis'];
const column = (card: number) => card - 2 * 20 - 36 - 12;
const shown = (t: string, col: number) => (wordsFit(t, 15, 600, col) ? t : hyphenate(t, 'de'));
const lines = (t: string, card: number) => lineCount(shown(t, column(card)), 15, 600, column(card));
/** Every context card a preset places on the five shapes, and the approved board's. */
const CARDS = [
  ...SHAPES.flatMap(([w, h]) => MOMENT_MOVEMENTS.flatMap((m) => {
    const p = momentPlacement('floating', w, h, undefined, m);
    return p.context ? [{ name: `${m} ${w}x${h}`, family: p.family, movement: m, w: p.context.w }] : [];
  })),
  ...Object.entries(MOMENT_ARRANGEMENTS.floating).map(([family, a]) => ({ name: `board ${family}`, family, movement: 'act', w: a.context.w })),
];
const KNOWN_TOO_NARROW = ['answer', 'write', 'build', 'connect'].flatMap((m) => [`${m} 1024x768`, `${m} 1080x1080`]);
const NARROWEST = Math.min(...CARDS.map((c) => c.w));
const NARROWEST_WHOLE = Math.min(...CARDS.filter((c) => !KNOWN_TOO_NARROW.includes(c.name)).map((c) => c.w));

describe('a context title within three lines; the planner\'s ≤ 20 characters within two', () => {
  it('the long 3-word title is whole (≤ 3 lines) in every context card but the four narrow presets on 4:3 and square', () => {
    const cut = CARDS.filter((c) => lines(LONGEST, c.w) > CONTEXT_TITLE_LINES).map((c) => c.name);
    expect(cut.sort()).toEqual([...KNOWN_TOO_NARROW].sort());
    // the 190 px three lines need; the narrowest card that holds it
    expect(lines(LONGEST, 190)).toBeLessThanOrEqual(3);
    expect(lines(LONGEST, 189)).toBeGreaterThan(3);
    expect(NARROWEST_WHOLE).toBeGreaterThanOrEqual(190);
  });
  it('typical ≤ 20-character titles take at most two lines on the narrowest card (161 px, answer on 4:3 and square)', () => {
    expect(Math.round(NARROWEST)).toBe(161);
    for (const t of TYPICAL) {
      expect(t.length, t).toBeLessThanOrEqual(20);
      expect(lines(t, NARROWEST), t).toBeLessThanOrEqual(2);
    }
  });
});

describe.skipIf(!chromiumAvailable())('context titles in Chromium (CHROME_HEADLESS_SHELL, OVERPASS_DIR)', () => {
  /** The title's lines (its box / 19) and how much of it is cut (its scroll height past its box), in a card `width` wide. */
  const measure = (title: string, width: number) => layoutInChromium<{ lines: number; cut: number }>(
    renderToStaticMarkup(createElement(SubContentCard, { tone: 'light', width, row: { icon: phone, title, meta: 'Frau Dr. Weber' } })),
    `const t=[...document.querySelectorAll('div')].find((d)=>d.childNodes.length===1&&d.firstChild.nodeType===3&&d.textContent.replace(/\u00AD/g,'')===${JSON.stringify(title)});`
    + `return{lines:t.clientHeight/19,cut:t.scrollHeight-t.clientHeight};`,
  );
  it('"Neue Terminanfrage Sprechstunde" is whole within three lines on the narrowest card that holds it', () => {
    const m = measure(LONGEST, NARROWEST_WHOLE);
    expect(m.cut).toBe(0);
    expect(m.lines).toBeLessThanOrEqual(3);
  });
  it('… and is cut on the 161 px card (a known narrow preset, reported)', () => {
    expect(measure(LONGEST, NARROWEST).cut).toBeGreaterThan(0);
  });
  it.each(TYPICAL)('"%s" (≤ 20 characters) takes at most two lines on the narrowest card, whole', (t) => {
    const m = measure(t, NARROWEST);
    expect(m.cut).toBe(0);
    expect(m.lines).toBeLessThanOrEqual(2);
  });
});
