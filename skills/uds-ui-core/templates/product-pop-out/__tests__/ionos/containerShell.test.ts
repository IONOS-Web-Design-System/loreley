import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { svgData as serverGlyph } from '@ionos-web-design-system/icon/system/server';
import { svgData as globeGlyph } from '@ionos-web-design-system/icon/system/globe';
import { ContainerShell, ShellSite } from '../../ionos/ContainerShell';
import { BookingSplit, SiteHero } from '../../ionos/siteLayouts';
import { AREA_FILL, SHELL_GRADIENT, SHELL_LOGO_TILE, SHELL_RAIL } from '../../ionos/tokens';
import { chromiumAvailable, layoutInChromium } from './chromium';

type Box = { x: number; y: number; w: number; h: number };
type Measured = {
  shell: Box & { radius: string; bg: string };
  rail: Box & { bg: string };
  logo: Box & { bg: string };
  icons: Box[];
  areas: (Box & { bg: string; shadow: string })[];
  kept: string;
};

const MEASURE = `
const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
const sh = document.querySelector('[data-shell]');
const cs = (e) => getComputedStyle(e);
const rail = document.querySelector('[data-rail]');
const logo = document.querySelector('[data-logo]');
return {
  shell: { ...box(sh), radius: cs(sh).borderTopLeftRadius, bg: cs(sh).backgroundImage },
  rail: { ...box(rail), bg: cs(rail).backgroundColor },
  logo: { ...box(logo), bg: cs(logo).backgroundColor },
  icons: [...document.querySelectorAll('[data-rail-icon]')].map(box),
  areas: [...document.querySelectorAll('[data-area]')].map((a) => ({ ...box(a), bg: cs(a).backgroundColor, shadow: cs(a).boxShadow })),
  kept: document.querySelector('#kept') ? cs(document.querySelector('#kept')).color : '',
};`;

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`;
};
const area = (id: string) => createElement('div', { id, style: { width: '100%', height: '100%' } });
const measure = (props: Record<string, unknown>) => layoutInChromium<Measured>(
  renderToStaticMarkup(createElement(ContainerShell, props as never)), MEASURE);

describe.skipIf(!chromiumAvailable())('ContainerShell (Figma IONOS Config)', () => {
  it('draws the shell, the rail with the logo tile and one container per area', () => {
    const m = measure({ width: 1126, height: 830, areas: [area('a'), area('b')] });
    expect(m.shell.radius).toBe('20px');
    expect(m.shell.bg).toContain('linear-gradient');
    // Task 6c (user 2026-12-18: "go with shell B"): one step lighter than the #0B2A63 canvas, so the shell reads on it
    expect(SHELL_GRADIENT).toContain('#0E2D66');
    expect(m.shell.bg).toContain('rgb(14, 45, 102)');
    expect(m.shell.bg).toContain('rgb(10, 79, 175)');
    expect(m.rail.w).toBeCloseTo((69 / 563) * 1126, 0);
    expect(m.rail.bg).toBe(rgb(SHELL_RAIL));
    expect(m.logo.bg).toBe(rgb(SHELL_LOGO_TILE));
    expect(m.logo.w).toBeCloseTo(m.rail.w, 0);
    expect(m.logo.h).toBeCloseTo(m.rail.w, 0);
    expect(m.icons).toHaveLength(6);
    const f = m.rail.w / 69;
    for (const i of m.icons) { expect(i.w).toBeCloseTo(48 * f, 0); expect(i.h).toBeCloseTo(40 * f, 0); }
    expect(m.icons[1]!.y - (m.icons[0]!.y + m.icons[0]!.h)).toBeCloseTo(2 * f, 0);
    expect(m.icons[0]!.y - m.shell.y).toBeCloseTo((89 / 415) * 830, 0);
    expect(m.areas).toHaveLength(2);
    for (const a of m.areas) { expect(a.bg).toBe(rgb(AREA_FILL)); expect(a.shadow).not.toBe('none'); expect(a.shadow).not.toBe(''); }
  });

  it('rail contents are board-sized on the 563x415 board and scale with the rail', () => {
    const b = measure({ width: 563, height: 415, areas: [area('a')] });
    expect(b.rail.w).toBe(69);
    for (const i of b.icons) { expect(i.w).toBe(48); expect(i.h).toBe(40); }
    expect(b.icons[1]!.y - (b.icons[0]!.y + 40)).toBe(2);
    expect(b.icons[0]!.y - (b.logo.y + b.logo.h)).toBeGreaterThanOrEqual(20 - 0.5);
    const w = measure({ width: 1280, height: 720, areas: [area('a')] });
    const f = w.icons[0]!.w / 48;
    expect(f).toBeGreaterThan(1.8);
    expect(f).toBeLessThanOrEqual(w.rail.w / 69 + 0.01);
    expect(w.icons[0]!.h).toBeCloseTo(40 * f, 0);
    expect(w.icons[0]!.y - (w.logo.y + w.logo.h)).toBeGreaterThanOrEqual(20 * f - 0.5);
    const last = w.icons[5]!;
    expect(last.y + last.h).toBeLessThanOrEqual(w.shell.y + w.shell.h);
  });

  it('a narrow top bar keeps every button inside the shell', () => {
    const m = measure({ width: 300, height: 700, areas: [area('a')] });
    expect(m.icons).toHaveLength(6);
    for (const i of m.icons) {
      expect(i.x).toBeGreaterThanOrEqual(m.shell.x);
      expect(i.x + i.w).toBeLessThanOrEqual(m.shell.x + m.shell.w);
    }
  });

  it('honours railIcons', () => {
    expect(measure({ width: 800, height: 600, railIcons: ['pen', 'image'], areas: [area('a')] }).icons).toHaveLength(2);
  });

  it('puts the rail on top on a slim canvas', () => {
    const m = measure({ width: 400, height: 800, areas: [area('a')] });
    expect(m.rail.w).toBeCloseTo(400, 0);
    expect(m.rail.h).toBeLessThan(120);
    expect(m.rail.y).toBeCloseTo(m.shell.y, 0);
    expect(m.areas[0]!.y).toBeGreaterThanOrEqual(m.rail.y + m.rail.h + 24 - 0.5);
  });

  it('keeps 24 px gaps and lets the main area run past the bottom when cutBottom', () => {
    const cut = measure({ width: 1126, height: 830, areas: [area('a')] });
    const main = cut.areas[0]!;
    expect(main.x - (cut.rail.x + cut.rail.w)).toBeCloseTo(24, 0);
    expect(main.y - cut.shell.y).toBeCloseTo(24, 0);
    expect(cut.shell.x + cut.shell.w - (main.x + main.w)).toBeCloseTo(24, 0);
    expect(main.y + main.h).toBeGreaterThan(cut.shell.y + cut.shell.h);
    const whole = measure({ width: 1126, height: 830, cutBottom: false, areas: [area('a')] });
    expect(whole.shell.y + whole.shell.h - (whole.areas[0]!.y + whole.areas[0]!.h)).toBeCloseTo(24, 0);
  });

  it('lays later areas beside the main one, in a row or stacked in a column', () => {
    const row = measure({ width: 1126, height: 830, areas: [area('a'), area('b'), area('c')] });
    expect(row.areas[1]!.x).toBeGreaterThan(row.areas[0]!.x + row.areas[0]!.w);
    expect(row.areas[2]!.x).toBeGreaterThan(row.areas[1]!.x + row.areas[1]!.w);
    const col = measure({ width: 1126, height: 830, areaDirection: 'column', areas: [area('a'), area('b'), area('c')] });
    expect(col.areas[1]!.x).toBeGreaterThan(col.areas[0]!.x + col.areas[0]!.w);
    expect(col.areas[2]!.y).toBeGreaterThan(col.areas[1]!.y + col.areas[1]!.h);
    expect(col.areas[2]!.x).toBeCloseTo(col.areas[1]!.x, 0);
  });

  it('does not style area content', () => {
    const m = measure({ width: 800, height: 600, areas: [createElement('div', { id: 'kept', style: { color: 'red' } }, 'x')] });
    expect(m.kept).toBe('rgb(255, 0, 0)');
  });
});

// R8 (controller, 2026-12-17): a site layout is drawn at board scale (~240 px wide, 7–9 px type) and its hero sits in a
// `Bleed`, which without a padded container is a zero-width flex item; SiteHero's headline sits at the hero's bottom, so a
// site as tall as a cut work surface loses it past the shell's edge. `ShellSite` places one in an area: width-fit, padded,
// from the area's top, its lower part cut by the shell's bottom edge on a cut work surface, the hero and headline kept.
type SiteBoxes = { shell: Box; area: Box; site: Box; hero: Box; headline: Box };
const SITE_MEASURE = `
const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
const head = [...document.querySelectorAll('div')].filter((e) => e.textContent === 'Frühstück am See').pop();
return { shell: box(document.querySelector('[data-shell]')), area: box(document.querySelector('[data-area]')),
  site: box(document.querySelector('[data-shell-site]')), headline: box(head), hero: box(head.parentElement.parentElement) };`;
const hero = () => createElement(SiteHero, { name: 'Café Sonne', headline: 'Frühstück am See', cta: 'Reservieren' });
const siteIn = (props: Record<string, unknown>, site = hero()) => layoutInChromium<SiteBoxes>(renderToStaticMarkup(
  createElement(ContainerShell, { ...props, areas: [createElement(ShellSite, null, site), ...((props.panels as unknown[]) ?? [])] } as never)),
  SITE_MEASURE);
const bottom = (b: Box) => b.y + b.h;

describe.skipIf(!chromiumAvailable())('ShellSite: a customer\'s site in a ContainerShell area (R8)', () => {
  // the rule example's shells on a 1280×720 and a 1280×549 canvas (w = min(0.72·W, 1.6·(H − 64)), 16:10), and the board
  const SHELLS = [[922, 576], [776, 485], [563, 415]] as const;
  for (const [width, height] of SHELLS) {
    for (const cutBottom of [true, false]) {
      it(`${width}x${height}${cutBottom ? ', cut' : ''}: the site starts at the area's top, its hero spans the area, hero and headline inside the shell`, () => {
        const m = siteIn({ width, height, cutBottom });
        expect(m.site.y).toBeCloseTo(m.area.y, 0);
        expect(m.site.x).toBeCloseTo(m.area.x, 0);
        expect(m.site.w).toBeCloseTo(m.area.w, 0);
        expect(m.hero.w).toBeGreaterThan(0.95 * m.area.w);
        expect(m.hero.h).toBeGreaterThan(0.4 * (bottom(m.shell) - m.area.y));
        expect(m.headline.w).toBeGreaterThan(0.5 * m.area.w);
        expect(m.headline.y).toBeGreaterThan(m.hero.y);
        expect(bottom(m.headline)).toBeLessThan(bottom(m.hero));
        expect(bottom(m.hero)).toBeLessThan(bottom(m.shell));
        // cut: the site runs to the shell's bottom edge, no gutter and no bottom padding, so its last row meets the edge as
        // if the page went on (the board's cut) and nothing is lost (a layout's CTA can be its last row); whole: it fills
        // the area
        if (cutBottom) expect(bottom(m.site)).toBeCloseTo(bottom(m.shell), 0);
        else expect(bottom(m.site)).toBeCloseTo(bottom(m.area), 0);
      });
    }
  }

  it('with a panel beside the work surface, and for another layout (BookingSplit), the site still fits its area', () => {
    const panel = createElement('div', { id: 'panel' });
    const m = siteIn({ width: 922, height: 576, panels: [panel] });
    expect(m.site.w).toBeCloseTo(m.area.w, 0);
    expect(m.hero.w).toBeGreaterThan(0.95 * m.area.w);
    expect(bottom(m.headline)).toBeLessThan(bottom(m.shell));
    const booking = layoutInChromium<{ site: Box; area: Box; shell: Box; cta: Box }>(renderToStaticMarkup(createElement(ContainerShell, {
      width: 922, height: 576,
      areas: [createElement(ShellSite, null, createElement(BookingSplit, { services: [{ name: 'Haarschnitt' }], month: 'Mai', slots: ['10:00', '11:00'], cta: 'Buchen' }))],
    })), `const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
      const cta = [...document.querySelectorAll('span, div')].filter((e) => e.textContent === 'Buchen').pop();
      return { site: box(document.querySelector('[data-shell-site]')), area: box(document.querySelector('[data-area]')),
        shell: box(document.querySelector('[data-shell]')), cta: box(cta) };`);
    expect(booking.site.w).toBeCloseTo(booking.area.w, 0);
    expect(bottom(booking.cta)).toBeLessThan(bottom(booking.shell));
  });
});

describe('ContainerShell props', () => {
  it('R9: the rail takes product and hosting glyphs; an unknown name still throws', () => {
    const html = renderToStaticMarkup(createElement(ContainerShell, { width: 800, height: 600, railIcons: ['server', 'globe', 'database', 'envelope', 'gear'], areas: [createElement('i')] }));
    expect((html.match(/data-rail-icon/g) ?? [])).toHaveLength(5);
    expect(html).toContain(serverGlyph);
    expect(html).toContain(globeGlyph);
    for (const name of ['chart', 'analytics', 'mail', 'settings']) {
      expect(() => renderToStaticMarkup(createElement(ContainerShell, { width: 800, height: 600, railIcons: [name], areas: [createElement('i')] }))).toThrow(/unknown rail icon/);
    }
  });

  it('R8: ShellSite outside a ContainerShell area throws', () => {
    expect(() => renderToStaticMarkup(createElement(ShellSite, null, hero()))).toThrow(/ContainerShell area/);
  });

  it('accepts 1 to 3 areas and rejects more', () => {
    const a = createElement('i');
    expect(() => renderToStaticMarkup(createElement(ContainerShell, { width: 800, height: 600, areas: [a, a, a] }))).not.toThrow();
    expect(() => renderToStaticMarkup(createElement(ContainerShell, { width: 800, height: 600, areas: [a, a, a, a] }))).toThrow(/1 to 3/);
    expect(() => renderToStaticMarkup(createElement(ContainerShell, { width: 800, height: 600, areas: [] }))).toThrow(/1 to 3/);
  });
});
