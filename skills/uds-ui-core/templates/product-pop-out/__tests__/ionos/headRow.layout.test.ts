import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FocusCard, FOCUS_PADDING } from '../../ionos/FocusCard';
import { HEAD_ROW_HEIGHT, HeadRow, headRow } from '../../ionos/HeadRow';
import { MoreButton } from '../../ionos/interactions';
import { textWidth } from '../../ionos/textFit';
import { kids, resolveFlex, walk, type StyledEl } from './helpers';
import { chromiumAvailable, layoutInChromium } from './chromium';

// Task 14 fix round 1 (review I2): the head row's wrapping row dropped `end` (a dropdown's MoreButton) under the disc when
// the title was long — reproduced in Chromium (260 px inner width, "Präsentation Kundenprojekt.pptx", a 32 px `end`, no
// pill: `end` at x 0, y 44, the row 76 high), and nothing moved the cursor's click or the menu with it. `end` now sits in
// a row that never wraps, beside the words-and-pill part, and its width comes out of the title's room. Layout, not only
// the element tree: the flexbox algorithm over the markup's own flex values (always), and Chromium itself (gated).
const style = (el: StyledEl) => (el.props.style ?? {}) as Record<string, unknown>;
const INNER = 300 - 2 * FOCUS_PADDING;
const FILE = 'Präsentation Kundenprojekt.pptx';
const END_W = 32;
const end = createElement('div', { style: { width: END_W, height: 22 } });

describe('`end` never leaves the head row', () => {
  it('it is a direct child of the head row\'s row, which never wraps; no wrapping box holds it', () => {
    const el = headRow({ title: FILE, line: 'Ordner Kunden', end }, INNER) as StyledEl;
    const row = kids(el)[0]!;
    expect(style(row).flexWrap).toBeUndefined();
    const endBox = kids(row).find((k) => k.props['data-head-end'])!;
    expect(endBox, 'the end box').toBeDefined();
    expect(style(endBox)).toMatchObject({ flexShrink: 0, height: HEAD_ROW_HEIGHT, alignItems: 'center' });
    // the wrapping part (words and an inline pill) is its sibling, never its ancestor
    const wrapping = walk(el).filter((n) => style(n).flexWrap === 'wrap');
    expect(wrapping).toHaveLength(1);
    expect(walk(wrapping[0]).some((n) => n.props['data-head-end'])).toBe(false);
  });

  it('the flexbox algorithm over the markup: the words part shrinks, `end` keeps its width at the row\'s right edge', () => {
    const el = headRow({ title: FILE, line: 'Ordner Kunden', end }, INNER) as StyledEl;
    const [words, endBox] = kids(kids(el)[0]!);
    const gap = style(kids(el)[0]!).gap as number;
    const [grow, shrink] = String(style(words!).flex).split(' ').map(Number);
    // the words part's flex base size: its max-content (the disc, the gap, the title)
    const base = 36 + 12 + textWidth(FILE, 15, 600);
    const [w, e] = resolveFlex(INNER - gap, [
      { base, grow: grow!, shrink: shrink!, min: 0 },
      { base: END_W, grow: 0, shrink: style(endBox!).flexShrink as number },
    ]);
    expect(base + gap + END_W).toBeGreaterThan(INNER); // not vacuous: the title alone needs more than the room
    expect(e).toBe(END_W);
    expect(w! + gap + e!).toBeCloseTo(INNER, 6);
  });
});

// Chromium's own layout of the real markup (gated: chromium.ts).
type Box = { x: number; y: number; w: number; h: number };
/** The markup in a 300 px FocusCard, laid out by Chromium: the head row's box, each probe's box (by its selector) and
 *  whether the element holding `title` is cut (its scroll width past its box). */
function chromium(node: ReturnType<typeof createElement>, probes: Record<string, string>, title: string): Record<string, Box> {
  const markup = renderToStaticMarkup(createElement(FocusCard, { ai: false, width: 300, height: 150 }, node));
  return layoutInChromium<Record<string, Box>>(markup, `const r=(e)=>{const b=e.getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height}};`
    + `const o={row:r(document.querySelector('[data-head-row]'))};const p=${JSON.stringify(probes)};`
    + `for(const k in p){const e=document.querySelector(p[k]);if(e)o[k]=r(e);}`
    + `const t=[...document.querySelectorAll('div')].find((d)=>d.childNodes.length===1&&d.firstChild.nodeType===3&&d.textContent===${JSON.stringify(title)});`
    + `if(t)o.titleCut={w:t.scrollWidth-t.clientWidth,x:0,y:0,h:0};return o;`);
}

describe.skipIf(!chromiumAvailable())('the head row in Chromium (CHROME_HEADLESS_SHELL, OVERPASS_DIR)', () => {
  const card = { x: FOCUS_PADDING, right: 300 - FOCUS_PADDING };
  it('the review\'s case: a long file name, a 32 px `end`, no pill — `end` at the row\'s right edge, on the 36 px head row', () => {
    const o = chromium(createElement(HeadRow, { title: FILE, line: 'Ordner Kunden', end: createElement('div', { id: 'end', style: { width: END_W, height: 22 } }) }), { end: '#end' }, FILE);
    expect(o.row!.h).toBe(HEAD_ROW_HEIGHT);
    expect(o.end!.x + o.end!.w).toBeCloseTo(card.right, 1);
    expect(o.end!.y + o.end!.h / 2).toBeCloseTo(o.row!.y + HEAD_ROW_HEIGHT / 2, 1);
  });
  it('the real MoreButton with a pill and a long name: the button stays at the end; the pill takes its own line', () => {
    const o = chromium(createElement(HeadRow, {
      title: FILE, line: 'Ordner Kunden', pill: { label: 'Geteilt' },
      end: createElement('div', { id: 'end' }, createElement(MoreButton, { hover: 0, press: 0 })),
    }), { end: '#end', pill: '[data-head-pill]' }, FILE);
    expect(o.end!.x + o.end!.w).toBeCloseTo(card.right, 1);
    expect(o.end!.y).toBeLessThan(o.row!.y + HEAD_ROW_HEIGHT);
    expect(o.pill!.y).toBeGreaterThanOrEqual(o.row!.y + HEAD_ROW_HEIGHT);
  });
  it('a long name and a pill, no `end`: the name is whole on its line, the pill on its own line (the e2e case)', () => {
    const o = chromium(createElement(HeadRow, { title: 'Praxis Dr. med. Keller', line: '+49 89 4120 9380', pill: { label: 'Erreichbar' } }), { pill: '[data-head-pill]' }, 'Praxis Dr. med. Keller');
    expect(o.pill!.y).toBeGreaterThanOrEqual(o.row!.y + HEAD_ROW_HEIGHT);
    expect(o.titleCut!.w, 'the name is not cut').toBe(0);
    expect(o.row!.h).toBe(HEAD_ROW_HEIGHT + 8 + 24);
  });
});
