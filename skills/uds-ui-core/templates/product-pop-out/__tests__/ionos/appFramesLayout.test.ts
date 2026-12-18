import { describe, it, expect, vi } from 'vitest';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { chromiumAvailable, layoutInChromium } from './chromium';

// Task 6c: the app-frame layouts in Chromium's own layout, at the compact window on 1280×720 and 1280×549, with the
// gallery's words and with very long German words: no text runs past its box unless it ends in an ellipsis, and no
// line is sliced by a clipping edge (the window's, a card's, the shell's): a text box is either inside its clip or wholly
// outside it. The clip is every ancestor with overflow other than visible. The rest state (the last frame).
const clock = vi.hoisted(() => ({ frame: 119, durationInFrames: 120 }));
vi.mock('remotion', async (importOriginal) => {
  const { createElement } = await import('react');
  return {
    ...(await importOriginal<typeof import('remotion')>()),
    Img: (p: Record<string, unknown>) => createElement('img', p),
    useCurrentFrame: () => clock.frame,
    useVideoConfig: () => ({
      width: 1280, height: 720, fps: 30, durationInFrames: clock.durationInFrames, id: 'test',
      defaultProps: {}, props: {}, defaultCodec: null, defaultOutName: null, defaultVideoImageFormat: null,
      defaultPixelFormat: null, defaultProResProfile: null,
    }),
  };
});

import { appFrameScenes, CONV_3CFEE1FE, DOMAIN, EDITOR_4E85927E, MD_5A815001, SETUP_B92D2301, CAL_851E0F5F, CONSOLE, DASH } from './appFrameCases';
import { compactFrame } from '../../ionos/compactFrame';
import { Conversation } from '../../ionos/Conversation';
import { MasterDetail } from '../../ionos/MasterDetail';
import { Setup } from '../../ionos/Setup';
import { Editor } from '../../ionos/Editor';
import { Calendar } from '../../ionos/Calendar';
import { Console } from '../../ionos/Console';
import { Dashboard } from '../../ionos/Dashboard';
import { DomainSearch } from '../../ionos/DomainSearch';
import { AiSuggestion, ControlCard, DomainCard, IncomingCall, StatusCard } from '../../ionos/highlightCards';
import { MobilePage, MobileSite } from '../../ionos/MobileSite';

type Problem = { scene: string; text: string; why: string };
type Measured = { problems: Problem[]; checked: number };
/** The problems, after checking the page found the text it was meant to check (anti-vacuity). */
const problems = (markup: string, atLeast: number) => {
  const m = layoutInChromium<Measured>(markup, MEASURE);
  expect(m.checked).toBeGreaterThanOrEqual(atLeast);
  return m.problems;
};
const MEASURE = `
const out = [];
let checked = 0;
const rect = (e) => e.getBoundingClientRect();
for (const scene of document.querySelectorAll('[data-scene]')) {
  const id = scene.getAttribute('data-scene');
  const root = scene.firstElementChild;
  const win = rect(root);
  for (const e of scene.querySelectorAll('*')) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
    const r = rect(e);
    if (r.width === 0 || r.height === 0) continue;
    // the clip: the frame's box and every clipping ancestor up to it
    let c = { l: win.left, t: win.top, r: win.right, b: win.bottom };
    // a run inside a one-line box that ends in an ellipsis is cut on purpose, with the ellipsis: only its height counts
    let ellipsis = cs.textOverflow === 'ellipsis';
    for (let a = e.parentElement; a && a !== scene; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.textOverflow === 'ellipsis' && s.whiteSpace !== 'normal') ellipsis = true;
      if (s.overflow === 'visible' && s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      const ar = rect(a);
      c = { l: Math.max(c.l, ar.left), t: Math.max(c.t, ar.top), r: Math.min(c.r, ar.right), b: Math.min(c.b, ar.bottom) };
    }
    checked += 1;
    const text = e.textContent.trim().slice(0, 48);
    const outside = r.right <= c.l + 0.5 || r.left >= c.r - 0.5 || r.bottom <= c.t + 0.5 || r.top >= c.b - 0.5;
    if (outside) continue; // wholly clipped: not drawn
    const sliced = (!ellipsis && (r.left < c.l - 1 || r.right > c.r + 1)) || r.top < c.t - 1 || r.bottom > c.b + 1;
    if (sliced) out.push({ scene: id, text, why: 'sliced ' + JSON.stringify([Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]) + ' by ' + JSON.stringify([Math.round(c.l), Math.round(c.t), Math.round(c.r), Math.round(c.b)]) });
    const block = cs.display !== 'inline';
    if (block && e.scrollWidth > e.clientWidth + 1 && !ellipsis) out.push({ scene: id, text, why: 'overflows its box ' + e.scrollWidth + ' > ' + e.clientWidth });
  }
}
return { problems: out, checked };`;

const page = (scenes: [string, ReactElement][]) => renderToStaticMarkup(h('div', null, ...scenes.map(([id, el], i) =>
  h('div', { key: i, 'data-scene': id, style: { position: 'relative', margin: 40, width: 'fit-content' } }, el))));

const LONG = 'Datenschutzgrundverordnungskonformitätsprüfung';
const LONG2 = 'Kundenzufriedenheitsauswertungsbericht';

describe.skipIf(!chromiumAvailable())('the app-frame layouts in Chromium (CHROME_HEADLESS_SHELL, OVERPASS_DIR)', () => {
  it('the gallery\'s scenes at 1280×720 and 1280×549: no text overflows or is sliced', () => {
    clock.frame = 119;
    const scenes: [string, ReactElement][] = appFrameScenes().map((s) => {
      const g = compactFrame(s.canvas[0], s.canvas[1], s.size);
      return [s.id, s.frame(g.frame.w, g.frame.h)];
    });
    expect(problems(page(scenes), 15 * scenes.length)).toEqual([]);
  }, 60_000);

  it('the highlight cards: no text overflows or is sliced', () => {
    clock.frame = 119;
    const cards: [string, ReactElement][] = [
      ['AiSuggestion', h(AiSuggestion, { label: 'KI-Vorschlag', title: 'Angebot nachfassen', text: 'Hannah Schmitt hat seit 9 Tagen nicht auf Ihr Angebot geantwortet.', action: 'E-Mail-Entwurf öffnen' })],
      ['IncomingCall', h(IncomingCall, { who: 'Laura Fischer', number: 'Eingehender Anruf · 11:05', take: 'KI nimmt an', result: 'Terminanfrage Rezept', subtitle: 'Notiert für Dr. Weber' })],
      ['StatusCard', h(StatusCard, { title: 'Tobias Richter', line: 'Online gebucht · vor 2 Min.', rows: [{ glyph: 'calendar', text: 'Di., 15. Dez. · 10:00–11:00' }, { glyph: 'chat', text: 'Beratungstermin' }], pill: 'Bestätigt' })],
      ['ControlCard', h(ControlCard, { title: 'Arbeitsspeicher', steps: ['4 GB', '8 GB', '16 GB', '32 GB'], from: 1, to: 2, note: 'Ohne Neustart', action: 'Übernehmen' })],
      ['ControlCard options', h(ControlCard, { label: 'Header', title: 'Farbschema', options: [{ label: 'Hell', colour: '#FFFFFF' }, { label: 'Wald', colour: '#0B6E4F' }, { label: 'Nacht', colour: '#001B41' }, { label: 'Holz', colour: '#7A4B2A' }], selected: 1 })],
      ['DomainCard', h(DomainCard, { domain: 'holzwerk-maier.de', tag: 'Verfügbar', price: 'Inklusive', note: 'im Paket Plus', action: 'In den Warenkorb' })],
      // long German words
      ['AiSuggestion long', h(AiSuggestion, { label: LONG, title: `${LONG} ${LONG2}`, text: `${LONG} ${LONG2} ${LONG}`, action: LONG })],
      ['IncomingCall long', h(IncomingCall, { who: LONG, number: LONG2, take: LONG, result: LONG2, subtitle: LONG })],
      ['StatusCard long', h(StatusCard, { title: LONG, line: LONG2, rows: [{ glyph: 'calendar', text: LONG, value: LONG2 }], pill: LONG })],
      ['StatusCard check long', h(StatusCard, { check: true, title: LONG, rows: [{ text: `${LONG} ${LONG2}` }], pill: LONG2 })],
      ['ControlCard long', h(ControlCard, { label: LONG, title: LONG, steps: [LONG, LONG2, LONG], from: 0, to: 2, note: LONG, action: LONG2 })],
      ['ControlCard options long', h(ControlCard, { title: LONG, options: [{ label: LONG }, { label: LONG2 }, { label: LONG }], selected: 1 })],
      ['DomainCard long', h(DomainCard, { domain: `${LONG}-${LONG2}.de`, tag: LONG, price: LONG2, note: LONG, action: LONG })],
    ];
    expect(problems(page(cards), 4 * cards.length)).toEqual([]);
  }, 60_000);

  it('very long German words at the compact windows: still no text overflows or is sliced', () => {
    clock.frame = 119;
    const sizes = [compactFrame(1280, 720, 'M').frame, compactFrame(1280, 549, 'M').frame, compactFrame(1280, 549, 'S').frame];
    const scenes: [string, ReactElement][] = sizes.flatMap(({ w, h: hh }) => [
      [`Conversation ${w}x${hh}`, h(Conversation, { ...CONV_3CFEE1FE, width: w, height: hh, title: LONG, subtitle: LONG2, status: LONG, messages: [{ from: 'them', text: `${LONG} ${LONG2}` }, { from: 'ai', text: `${LONG2} ${LONG}` }], input: LONG, result: { title: LONG, subtitle: LONG2 } })],
      [`MasterDetail ${w}x${hh}`, h(MasterDetail, { ...MD_5A815001, width: w, height: hh, rows: MD_5A815001.rows.map((r) => ({ ...r, title: LONG, line: LONG2, meta: LONG2 })), detail: { title: LONG, subtitle: LONG2, status: LONG }, facts: [[LONG, LONG2], [LONG2, LONG]], activity: [{ glyph: 'mail', text: LONG, time: LONG2 }] })],
      [`Setup ${w}x${hh}`, h(Setup, { ...SETUP_B92D2301, width: w, height: hh, steps: [LONG, LONG2, LONG], title: LONG, text: `${LONG} ${LONG2} ${LONG}`, options: [{ label: LONG, meta: LONG2 }, { label: LONG2, meta: LONG }], action: LONG })],
      [`Setup fields ${w}x${hh}`, h(Setup, { ...SETUP_B92D2301, options: undefined, width: w, height: hh, title: LONG, fields: [[LONG, LONG2], [LONG2, LONG]], action: LONG2 })],
      [`Editor ${w}x${hh}`, h(Editor, { ...EDITOR_4E85927E, width: w, height: hh, sections: [LONG, LONG2, LONG, LONG2], publish: LONG, site: { name: LONG, headline: `${LONG} ${LONG2}`, text: `${LONG2} ${LONG}`, cta: LONG }, services: [{ label: LONG }, { label: LONG2 }, { label: LONG }] })],
      [`Editor shell ${w}x${hh}`, h(Editor, { ...EDITOR_4E85927E, frame: 'shell', width: w, height: hh, sections: [LONG, LONG2, LONG, LONG2], publish: LONG, site: { name: LONG, headline: `${LONG} ${LONG2}`, text: `${LONG2} ${LONG}`, cta: LONG }, services: [{ label: LONG }, { label: LONG2 }, { label: LONG }] })],
      [`Editor code ${w}x${hh}`, h(Editor, { ...EDITOR_4E85927E, width: w, height: hh, sections: [LONG, LONG2], site: { name: LONG, headline: '' }, code: [`const x = '${LONG}${LONG2}${LONG}';`] })],
      [`Calendar ${w}x${hh}`, h(Calendar, { ...CAL_851E0F5F, width: w, height: hh, title: LONG, days: CAL_851E0F5F.days.map(() => LONG2), events: CAL_851E0F5F.events.map((e) => ({ ...e, title: LONG, meta: LONG2 })) })],
      [`Console ${w}x${hh}`, h(Console, { ...CONSOLE, width: w, height: hh, title: LONG, line: LONG2, status: LONG, metrics: [[LONG, LONG2], [LONG2, LONG], [LONG, LONG2]], chart: { ...CONSOLE.chart, label: LONG, note: LONG2 }, nodes: [{ name: LONG, meta: LONG2, status: LONG }] })],
      [`Dashboard ${w}x${hh}`, h(Dashboard, { ...DASH, width: w, height: hh, title: LONG, period: LONG2, kpis: DASH.kpis.map((k) => ({ label: LONG, value: `${LONG2}`, delta: LONG })), chart: { ...DASH.chart, label: LONG, labels: DASH.chart.labels!.map(() => LONG2) }, list: { title: LONG, rows: [[LONG, LONG2]] } })],
      [`DomainSearch ${w}x${hh}`, h(DomainSearch, { ...DOMAIN, width: w, height: hh, query: `${LONG}${LONG2}`, action: LONG, pick: LONG2, results: [{ domain: `${LONG}-${LONG2}.de`, price: LONG2, note: LONG }, { domain: `${LONG}.com`, price: LONG, note: LONG2 }, { domain: `${LONG2}.eu`, taken: true }], tags: [LONG, LONG2] })],
      [`DomainSearch ai ${w}x${hh}`, h(DomainSearch, { ...DOMAIN, width: w, height: hh, query: `${LONG} ${LONG2}`, pick: LONG2, results: [{ domain: `${LONG}-${LONG2}.de`, price: LONG2, note: LONG }], tags: [LONG, LONG2], ai: { product: LONG, label: LONG2 } })],
    ]);
    expect(problems(page(scenes), 10 * scenes.length)).toEqual([]);
  }, 120_000);

  // Fix round 1 (review of Task 6c): contract-legal counts the gallery's words never reached. A layout shows the whole rows
  // that fit, never a sliced one: the Dashboard's list (3–4 rows), the Editor's code lines and sections, the mobile
  // page's section under a long headline (R33).
  it('more rows than fit: a 4-row Dashboard list, 12 code lines, 8 sections, a long mobile headline: no word is sliced', () => {
    clock.frame = 119;
    const lines = Array.from({ length: 12 }, (_, i) => `  line${i + 1}: 'holzwerk-maier-${i + 1}',`);
    const sections = ['Header', 'Leistungen', 'Projekte', 'Team', 'Preise', 'Referenzen', 'Kontakt', 'Impressum'];
    const leads: [string, string][] = [['Lena Vogt', 'Website-Anfrage'], ['Ömer Kaya', 'Badsanierung'], ['Clara Neumann', 'Rückruf erbeten'], ['Jonas Weber', 'Angebot Küche']];
    const sizes = [compactFrame(1280, 720, 'M').frame, compactFrame(1280, 549, 'M').frame, compactFrame(1280, 549, 'S').frame];
    const scenes: [string, ReactElement][] = sizes.flatMap(({ w, h: hh }) => [
      [`Dashboard 4 rows ${w}x${hh}`, h(Dashboard, { ...DASH, width: w, height: hh, list: { title: 'Neue Leads', rows: leads } })],
      [`Dashboard shell ${w}x${hh}`, h(Dashboard, { ...DASH, frame: 'shell', width: w, height: hh, list: { title: 'Neue Leads', rows: leads } })],
      [`Editor code 12 lines ${w}x${hh}`, h(Editor, { ...EDITOR_4E85927E, width: w, height: hh, sections, site: { name: 'holzwerk-maier.de', headline: '' }, code: lines })],
      [`Editor 8 sections ${w}x${hh}`, h(Editor, { ...EDITOR_4E85927E, width: w, height: hh, sections })],
    ]);
    const LONG_HEAD = 'Maßgefertigte Einbauküchen und Wohnmöbel aus Freiburg';
    for (const width of [200, 178]) {
      scenes.push([`MobilePage ${width}`, h('div', { style: { padding: 90 } }, h(MobilePage, { width, pill: 'Automatisch mobiloptimiert',
        children: h(MobileSite, { name: 'Holzwerk Maier', headline: LONG_HEAD, text: 'Möbel nach Maß aus Freiburg – seit 1987, mit eigener Werkstatt.', cta: 'Termin anfragen', section: { title: 'Leistungen', items: ['Küchen', 'Möbelbau', 'Treppen'] } }) }))]);
      scenes.push([`MobilePage long ${width}`, h('div', { style: { padding: 90 } }, h(MobilePage, { width,
        children: h(MobileSite, { name: LONG, headline: `${LONG} ${LONG2} ${LONG}`, text: `${LONG2} ${LONG} ${LONG2}`, cta: LONG, section: { title: LONG2, items: [LONG, LONG2] } }) }))]);
    }
    expect(problems(page(scenes), 8 * scenes.length)).toEqual([]);
  }, 120_000);
});
