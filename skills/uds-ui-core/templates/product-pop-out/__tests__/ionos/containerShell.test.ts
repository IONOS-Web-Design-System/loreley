import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ContainerShell } from '../../ionos/ContainerShell';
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
    expect(SHELL_GRADIENT).toContain('#02102B');
    expect(m.shell.bg).toContain('rgb(2, 16, 43)');
    expect(m.shell.bg).toContain('rgb(0, 61, 143)');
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

describe('ContainerShell props', () => {
  it('accepts 1 to 3 areas and rejects more', () => {
    const a = createElement('i');
    expect(() => renderToStaticMarkup(createElement(ContainerShell, { width: 800, height: 600, areas: [a, a, a] }))).not.toThrow();
    expect(() => renderToStaticMarkup(createElement(ContainerShell, { width: 800, height: 600, areas: [a, a, a, a] }))).toThrow(/1 to 3/);
    expect(() => renderToStaticMarkup(createElement(ContainerShell, { width: 800, height: 600, areas: [] }))).toThrow(/1 to 3/);
  });
});
