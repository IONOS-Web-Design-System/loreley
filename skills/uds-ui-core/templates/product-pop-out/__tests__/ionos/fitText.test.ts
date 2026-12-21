import { describe, it, expect } from 'vitest';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Fit, FitLine, fitText, wrapFit } from '../../ionos/layoutKit';
import { fits, lineCount, textWidth } from '../../ionos/textFit';

// Task 6g (6e "sliced words": 12 of 28 renders cut a word with "…"): a layout's text slot fits a contract-legal word
// whole. The order: the slot's size, then shrunk down to a floor of 85 % on one line, then (a slot with room for it)
// wrapped onto a second line, and an ellipsis only as the last resort, for text beyond the slot's budget. Pure: the
// estimate of `textFit.ts` in the face the slot is set in, so every frame is a function of its props alone.
const OS = { weight: 600, face: 'open-sans' as const };

describe('fitText: shrink, then wrap, then the last-resort cut', () => {
  it('a word that fits keeps the slot\'s size on one line', () => {
    expect(fitText('Lena Braun', { size: 14, ...OS, room: 120 })).toEqual({ size: 14, lines: 1, cut: false });
  });

  it('a word a little too wide shrinks on one line, never under 85 % of the size, and then fits the room', () => {
    const w = textWidth('Hannah Schmitt-Berger', 14, 600, 'open-sans');
    const room = Math.round(w * 0.95);
    const f = fitText('Hannah Schmitt-Berger', { size: 14, ...OS, room });
    expect(f.lines).toBe(1);
    expect(f.cut).toBe(false);
    expect(f.size).toBeLessThan(14);
    expect(f.size).toBeGreaterThanOrEqual(14 * 0.85);
    expect(fits(textWidth('Hannah Schmitt-Berger', f.size, 600, 'open-sans'), room)).toBe(true);
  });

  it('a one-line slot whose word is wider than its floor is cut (the ellipsis), at the floor size', () => {
    const f = fitText('Datenschutzgrundverordnung', { size: 14, ...OS, room: 120 });
    expect(f).toEqual({ size: 11.9, lines: 1, cut: true });
  });

  it('a two-line slot wraps what one line at the floor cannot hold, at the largest size two lines take', () => {
    const f = fitText('Erstgespräch zu Projektumfang, Budget und Zeitplan', { size: 14, weight: 400, face: 'open-sans', room: 200, lines: 2 });
    expect(f.lines).toBe(2);
    expect(f.cut).toBe(false);
    expect(f.size).toBeGreaterThanOrEqual(14 * 0.85);
    // one line at the floor cannot hold it, and half a pixel larger it would take a third line
    expect(fits(textWidth('Erstgespräch zu Projektumfang, Budget und Zeitplan', 11.9, 400, 'open-sans'), 200)).toBe(false);
    const up = f.size + 0.5;
    expect(lineCount(wrapFit('Erstgespräch zu Projektumfang, Budget und Zeitplan', 200, up, 400, 'open-sans'), up, 400, 200, 'open-sans')).toBeGreaterThan(2);
  });

  it('a long compound in a two-line slot breaks at a hyphenation point, not anywhere', () => {
    const f = fitText('Rechenzentrumsstandort', { size: 16, weight: 600, face: 'open-sans', room: 120, lines: 2 });
    expect(f.lines).toBe(2);
    expect(f.cut).toBe(false);
  });

  it('text beyond what the slot\'s lines hold at the floor is cut', () => {
    const f = fitText('Erstgespräch zu Projektumfang, Budget, Zeitplan und den nächsten Schritten im Team', { size: 14, weight: 400, face: 'open-sans', room: 150, lines: 2 });
    expect(f.cut).toBe(true);
    expect(f.lines).toBe(2);
  });

  it('the floor is a parameter', () => {
    const w = textWidth('Hannah Schmitt', 14, 600, 'open-sans');
    expect(fitText('Hannah Schmitt', { size: 14, ...OS, room: Math.round(w * 0.85), floor: 0.75 }).cut).toBe(false);
    expect(fitText('Hannah Schmitt', { size: 14, ...OS, room: Math.round(w * 0.85) }).cut).toBe(true);
  });
});

describe('<Fit>: the slot drawn at the fitted size', () => {
  const css = (m: string) => /style="([^"]*)"/.exec(m)![1]!;
  it('a fitting word keeps the type scale\'s size and line height', () => {
    const m = renderToStaticMarkup(h(Fit, { t: 'strong', room: 200, children: 'Lena Braun' }));
    expect(css(m)).toContain('font-size:14px');
    expect(css(m)).toContain('line-height:20px');
    expect(m).toContain('>Lena Braun<');
  });

  it('a shrunk word scales its line height with it; a one-line slot keeps the ellipsis only as the safety', () => {
    const w = textWidth('Hannah Schmitt-Berger', 14, 600, 'open-sans');
    const m = renderToStaticMarkup(h(Fit, { t: 'strong', room: Math.round(w * 0.93), children: 'Hannah Schmitt-Berger' }));
    const size = Number(/font-size:([\d.]+)px/.exec(css(m))![1]);
    expect(size).toBeLessThan(14);
    expect(size).toBeGreaterThanOrEqual(11.9);
    expect(css(m)).toContain('text-overflow:ellipsis');
  });

  it('a wrapped slot is clamped at its lines and carries soft hyphens only where a word needs them', () => {
    const m = renderToStaticMarkup(h(Fit, { t: 'title', room: 110, lines: 2, children: 'Rechenzentrumsstandort Frankfurt' }));
    expect(css(m)).toContain('-webkit-line-clamp:2');
    expect(m).toContain('­');
    expect(m.replaceAll('­', '')).toContain('Rechenzentrumsstandort Frankfurt');
  });
});

describe('<FitLine>: a one-line slot the layout sizes, fitted by CSS', () => {
  it('the slot is a size container; the words take the slot\'s width over their estimated width, between the floor and the size', () => {
    const m = renderToStaticMarkup(h(FitLine, { t: 'strong', children: 'Hannah Schmitt' }));
    expect(m).toMatch(/container-type:inline-size/);
    const w = textWidth('Hannah Schmitt', 14, 600, 'open-sans') * 1.04 + 2;
    const k = Math.floor((100 * 14 * 1000) / w) / 1000;
    expect(m).toContain(`font-size:clamp(11.9px, ${k}cqw, 14px)`);
    expect(m).toContain('text-overflow:ellipsis');
  });
});
