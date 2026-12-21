import { describe, it, expect, vi } from 'vitest';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Task 6c (2026-12-18): the approved app-frame layouts (template gallery, rounds 1–4) as templates. Each draws its own
// frame and animates itself on fixed shares of the clip; the words are props. The remotion hooks are stubbed so the
// layouts run outside a composition; `clock` is what they see. <Img> becomes a plain <img>.
const clock = vi.hoisted(() => ({ frame: 119, durationInFrames: 120, fps: 30, width: 1280, height: 720 }));
vi.mock('remotion', async (importOriginal) => {
  const { createElement } = await import('react');
  return {
    ...(await importOriginal<typeof import('remotion')>()),
    Img: (p: Record<string, unknown>) => createElement('img', p),
    useCurrentFrame: () => clock.frame,
    useVideoConfig: () => ({
      width: clock.width, height: clock.height, fps: clock.fps, durationInFrames: clock.durationInFrames, id: 'test',
      defaultProps: {}, props: {}, defaultCodec: null, defaultOutName: null, defaultVideoImageFormat: null,
      defaultPixelFormat: null, defaultProResProfile: null,
    }),
  };
});

import { appFrameScenes, CONV_3CFEE1FE, DOMAIN, EDITOR_4E85927E, EDITOR_CODE, MD_5A815001, SETUP_B92D2301 } from './appFrameCases';
import { compactFrame, CompactFrame } from '../../ionos/compactFrame';
import { ContainerShell, ShellPage, ShellSite } from '../../ionos/ContainerShell';
import { SiteHero } from '../../ionos/siteLayouts';
import { MobilePage, MobileSite } from '../../ionos/MobileSite';
import { Conversation } from '../../ionos/Conversation';
import { MasterDetail } from '../../ionos/MasterDetail';
import { Setup } from '../../ionos/Setup';
import { Editor } from '../../ionos/Editor';
import { DomainSearch } from '../../ionos/DomainSearch';
import { AiSuggestion, ControlCard, DomainCard, IncomingCall, StatusCard } from '../../ionos/highlightCards';
import { AREA_FILL, AREA_SHADOW, SHELL_GRADIENT, SHELL_RAIL } from '../../ionos/tokens';

const at = (frame: number, durationInFrames = 120) => { clock.frame = frame; clock.durationInFrames = durationInFrames; };
/** A site page's words (R34: required). */
const WORDS = { links: ['Leistungen', 'Über uns', 'Kontakt'], services: ['Küchen', 'Möbel nach Maß', 'Innenausbau'] };
const html = (el: ReactElement) => renderToStaticMarkup(el);
/** The visible text: every text run between tags, soft hyphens removed, entities decoded. */
const text = (markup: string) => [...markup.matchAll(/>([^<>]+)</g)].map((m) => m[1]!)
  .join('\n').replaceAll('­', '').replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#x27;', "'");
/**
 * A skeleton bar: a pill (radius 999) in a skeleton grey with no text in it, the shape `SkeletonBar` and the site
 * layouts' `Line` draw (#D7D7D7 grey, #718095 dark, the hero's white bar on a photo).
 */
const BAR_FILLS = ['#D7D7D7', '#718095', '#E4E9EF', '#D7DCE3', 'rgba(255,255,255,0.7)'];
const skeletonBars = (markup: string) => [...markup.matchAll(/<div style="([^"]*)"><\/div>/g)]
  .map((m) => m[1]!).filter((s) => /border-radius:999px/.test(s) && BAR_FILLS.some((c) => s.includes(`background-color:${c}`)));

describe('the layouts at the compact window on both board shapes, with the gallery\'s words', () => {
  for (const scene of appFrameScenes()) {
    const [W, H] = scene.canvas;
    const g = compactFrame(W, H, scene.size);
    it(`${scene.id} (${scene.size} ${g.frame.w}×${g.frame.h} on ${W}×${H}): every given word shows; no skeleton bar`, () => {
      at(119);
      const m = html(scene.frame(g.frame.w, g.frame.h));
      const shown = text(m);
      for (const w of scene.words) expect(shown, `"${w}"`).toContain(w);
      expect(skeletonBars(m).length, skeletonBars(m).join('\n')).toBeLessThanOrEqual(1);
    });
    it(`${scene.id}: animates itself (the moment, 30–55 % of the clip, differs from the rest) and survives a 1-frame still`, () => {
      // the frame with its highlight: the customer's site page is still, its mobile highlight moves
      const both = () => html(h('div', null, scene.frame(g.frame.w, g.frame.h), scene.highlight?.node ?? null));
      at(119);
      const rest = both();
      const moments = [0.3, 0.4, 0.5].map((t) => { at(Math.round(t * 119)); return both(); });
      expect(moments.some((m) => m !== rest)).toBe(true);
      at(0, 1);
      const still = html(scene.frame(g.frame.w, g.frame.h));
      for (const w of scene.words) expect(text(still)).toContain(w);
      at(119);
    });
  }
});

describe('the highlight cards', () => {
  const cards: [string, ReactElement, string[]][] = [
    ['AiSuggestion', h(AiSuggestion, { label: 'KI-Vorschlag', title: 'Angebot nachfassen', text: 'Hannah Schmitt hat seit 9 Tagen nicht geantwortet.', action: 'E-Mail-Entwurf öffnen', badgeSrc: 'ai-badge-m-aus.png' }), ['KI-Vorschlag', 'Angebot nachfassen', 'E-Mail-Entwurf öffnen']],
    ['IncomingCall', h(IncomingCall, { who: 'Laura Fischer', number: 'Eingehender Anruf · 11:05', take: 'KI nimmt an', result: 'Terminanfrage Rezept', subtitle: 'Notiert für Dr. Weber' }), ['Laura Fischer', 'Terminanfrage Rezept', 'Notiert für Dr. Weber']],
    ['StatusCard', h(StatusCard, { title: 'Tobias Richter', line: 'Online gebucht', rows: [{ glyph: 'calendar', text: 'Di., 15. Dez.' }, { text: 'Rechnung', value: '45 €' }], pill: 'Bestätigt' }), ['Tobias Richter', 'Online gebucht', 'Di., 15. Dez.', 'Rechnung', '45 €', 'Bestätigt']],
    ['StatusCard check', h(StatusCard, { check: true, glyph: 'gear', title: 'Sofort einsatzbereit', rows: [{ text: 'Profil erstellt' }], pill: 'Bereit' }), ['Sofort einsatzbereit', 'Profil erstellt', 'Bereit']],
    ['ControlCard slider', h(ControlCard, { title: 'Arbeitsspeicher', steps: ['4 GB', '8 GB', '16 GB', '32 GB'], from: 1, to: 2, note: 'Ohne Neustart', action: 'Übernehmen' }), ['Arbeitsspeicher', '16 GB', '32 GB', 'Ohne Neustart', 'Übernehmen']],
    ['ControlCard options', h(ControlCard, { label: 'Header', title: 'Farbschema', options: [{ label: 'Hell', colour: '#FFFFFF' }, { label: 'Wald', colour: '#0B6E4F' }], selected: 1 }), ['Header', 'Farbschema', 'Hell', 'Wald']],
    ['DomainCard', h(DomainCard, { domain: 'holzwerk-maier.de', tag: 'Verfügbar', price: 'Inklusive', note: 'im Paket Plus', action: 'In den Warenkorb' }), ['holzwerk-maier.de', 'Verfügbar', 'Inklusive', 'im Paket Plus', 'In den Warenkorb']],
  ];
  for (const [name, el, words] of cards) {
    it(`${name}: shows its words, no skeleton bar, and moves on its own clock`, () => {
      at(119);
      const rest = html(el);
      for (const w of words) expect(text(rest)).toContain(w);
      expect(skeletonBars(rest)).toEqual([]);
      at(Math.round(0.4 * 119));
      expect(html(el)).not.toBe(rest);
      at(0, 1);
      expect(() => html(el)).not.toThrow();
      at(119);
    });
  }
  it('an AI card carries the KI badge only when it is given', () => {
    at(119);
    expect(html(h(AiSuggestion, { label: 'L', title: 'T', text: 'x', action: 'A', badgeSrc: 'ai-badge-m-aus.png' }))).toContain('ai-badge-m-aus.png');
    expect(html(h(AiSuggestion, { label: 'L', title: 'T', text: 'x', action: 'A' }))).not.toContain('<img');
  });
  it('an unknown glyph name falls back instead of drawing nothing', () => {
    at(119);
    expect(html(h(StatusCard, { glyph: 'no-such-glyph', title: 'T', pill: 'P' }))).toContain('data:image/svg+xml');
  });
});

describe('long German words never break a layout\'s markup', () => {
  const LONG = 'Datenschutzgrundverordnungskonformitätsprüfung';
  it('every layout renders with very long labels (the Chromium test checks they stay inside)', () => {
    at(119);
    const els = [
      h(Conversation, { ...CONV_3CFEE1FE, width: 602, height: 440, title: LONG, status: LONG, messages: [{ from: 'them', text: `${LONG} ${LONG}` }, { from: 'ai', text: LONG }] }),
      h(MasterDetail, { ...MD_5A815001, width: 602, height: 380, rows: [{ title: LONG, line: LONG, meta: LONG }], detail: { title: LONG, subtitle: LONG, status: LONG } }),
      h(Setup, { ...SETUP_B92D2301, width: 486, height: 340, title: LONG, options: [{ label: LONG, meta: LONG }, { label: LONG }] }),
      h(Editor, { ...EDITOR_4E85927E, width: 602, height: 440, site: { name: LONG, headline: `${LONG} ${LONG}`, cta: LONG } }),
      h(DomainSearch, { ...DOMAIN, width: 602, height: 440, query: LONG, results: [{ domain: `${LONG}.de`, price: '1 €', note: LONG }] }),
    ];
    for (const el of els) expect(text(html(el))).toContain(LONG.slice(0, 12));
  });
});

describe('compactFrame placement as a component (the caller wraps the layout)', () => {
  it('places the window at compactFrame\'s rect and the highlight at its corner, both rising in', () => {
    clock.width = 1280; clock.height = 720;
    const card = h(DomainCard, { domain: 'a.de', tag: 'Frei', price: '1 €', action: 'Kaufen' });
    const el = h(CompactFrame, { size: 'M', corner: 'bottom-left', highlight: { node: card, width: 320, height: 150 },
      children: (w: number, hh: number) => h('div', { id: 'win', 'data-w': w, 'data-h': hh }) });
    // Task 6g: a shipped card is placed by its own box (DomainCard.box), not the declared 320 × 150
    const g = compactFrame(1280, 720, 'M', { ...DomainCard.box(card.props), corner: 'bottom-left' });
    at(119);
    const rest = html(el);
    expect(rest).toContain(`data-w="${g.frame.w}"`);
    expect(rest).toContain(`data-h="${g.frame.h}"`);
    expect(rest).toContain(`left:${g.frame.x}px;top:${g.frame.y}px`);
    expect(rest).toContain(`left:${g.highlight!.x}px;top:${g.highlight!.y}px`);
    expect(rest).toMatch(/data-compact-window="" style="[^"]*opacity:1[;"]/);
    expect(rest).toMatch(/data-compact-highlight="" style="[^"]*opacity:1[;"]/);
    at(0);
    expect(html(el)).toMatch(/data-compact-window="" style="[^"]*opacity:0[;"]/);
    at(0, 1);
    expect(html(el)).toMatch(/data-compact-highlight="" style="[^"]*opacity:1[;"]/);
    expect(html(el)).toMatch(/data-compact-window="" style="[^"]*opacity:1[;"]/);
    at(119);
  });
});

describe('Task 6d (R42): the Editor in the container shell (a website builder or section editor)', () => {
  it('frame="shell": the shell with a builder\'s rail, the work surface and the sections list as two areas, no AppWindow', () => {
    const shellHtml = html(h(Editor, { ...EDITOR_4E85927E, width: 602, height: 440, frame: 'shell' }));
    expect(shellHtml).toContain('data-shell=""');
    expect(shellHtml.split('data-area=""').length - 1).toBe(2);
    expect(shellHtml.split('data-rail-icon=""').length - 1).toBe(4);
    expect(shellHtml).not.toContain(EDITOR_4E85927E.product);
    for (const w of ['Atelier Nord', 'Räume, die zu Ihnen passen', 'Header', 'Leistungen', 'Projekte', 'Veröffentlichen']) expect(text(shellHtml)).toContain(w);
    // the AppWindow variant is the default and unchanged
    expect(html(h(Editor, { ...EDITOR_4E85927E, width: 602, height: 440 }))).toBe(html(h(Editor, { ...EDITOR_4E85927E, width: 602, height: 440, frame: 'app' })));
    expect(html(h(Editor, { ...EDITOR_4E85927E, width: 602, height: 440 }))).not.toContain('data-shell=""');
  });
  it('a narrow shell keeps the work surface alone; the code variant takes a code rail', () => {
    expect(html(h(Editor, { ...EDITOR_4E85927E, width: 300, height: 300, frame: 'shell' })).split('data-area=""').length - 1).toBe(1);
    const code = html(h(Editor, { ...EDITOR_CODE, width: 602, height: 440, frame: 'shell' }));
    expect(code).toContain('data-shell=""');
    expect(text(code)).toContain('deploy.config.js');
  });
});

describe('shell B and the customer\'s site page on the shell (rounds 2–4)', () => {
  it('ContainerShell takes shell B\'s colours and the stronger area shadow', () => {
    expect(SHELL_GRADIENT).toBe('linear-gradient(135deg, #0E2D66 0%, #0A4FAF 100%)');
    expect(SHELL_RAIL).toBe('#173B7A');
    expect(AREA_SHADOW).toBe('0 8px 20px rgba(0,0,0,.40), 0 28px 64px rgba(0,0,0,.52), 0 0 96px 8px rgba(0,0,0,.40)');
    const m = html(h(ContainerShell, { width: 602, height: 440, areas: [h('i')] }));
    expect(m).toContain('#0E2D66');
    expect(m).toContain('background-color:#173B7A');
    expect(m).toContain(`box-shadow:${AREA_SHADOW}`);
  });

  it('an area holding a ShellPage has no light area: the white page sits on the shell with the stronger shadow', () => {
    const m = html(h(ContainerShell, { width: 602, height: 440, areas: [h(ShellPage, { ...WORDS, name: 'Holzwerk Maier', headline: 'Handwerk' })] }));
    const area = /<div data-area="" style="([^"]*)"/.exec(m)![1]!;
    expect(area).not.toContain(`background-color:${AREA_FILL}`);
    expect(area).not.toContain('box-shadow');
    const page = /<div data-shell-page="" style="([^"]*)"/.exec(m)![1]!;
    expect(page).toContain('background-color:#FFFFFF');
    expect(page).toContain(`box-shadow:${AREA_SHADOW}`);
    expect(m).toContain('data-shell-site');
    // another area of the same shell keeps its light container
    const two = html(h(ContainerShell, { width: 900, height: 500, areas: [h(ShellPage, { ...WORDS, name: 'N', headline: 'H' }), h('i', { id: 'panel' })] }));
    const areas = [...two.matchAll(/<div data-area="" style="([^"]*)"/g)].map((x) => x[1]!);
    expect(areas[1]).toContain(`background-color:${AREA_FILL}`);
  });

  it('ShellPage outside a ContainerShell area throws', () => {
    expect(() => html(h(ShellPage, { ...WORDS, name: 'N', headline: 'H' }))).toThrow(/ContainerShell area/);
  });

  it('the site page draws the brief\'s words, never bars or grey placeholders: nav links, the service row with glyphs (R34)', () => {
    const page = (p: Record<string, unknown>) => html(h(ContainerShell, { width: 602, height: 440, areas: [h(ShellPage, { name: 'Holzwerk Maier', headline: 'Handwerk mit Leidenschaft', cta: 'Termin anfragen', ...p } as never)] }));
    const d = page(WORDS);
    for (const w of ['Holzwerk Maier', 'Handwerk mit Leidenschaft', 'Termin anfragen', 'Küchen', 'Möbel nach Maß', 'Innenausbau', 'Leistungen', 'Kontakt']) expect(text(d)).toContain(w);
    expect(skeletonBars(d)).toEqual([]);
    // the service row leads with a glyph (an icon of the set), never the grey placeholder disc
    expect(d).not.toMatch(/border-radius:50%;background-color:#D7D7D7/);
    expect(d.split('data-site-service=""').length - 1).toBe(3);
    const own = page({ services: ['Haarschnitt', 'Farbe', 'Pflege'], links: ['Preise', 'Team'], text: 'Seit 1987 in Freiburg.' });
    for (const w of ['Haarschnitt', 'Farbe', 'Pflege', 'Preise', 'Team', 'Seit 1987 in Freiburg.']) expect(text(own)).toContain(w);
    // no template words: nothing the caller did not pass, in any market
    for (const w of ['Küchen', 'Möbel nach Maß', 'Innenausbau', 'Leistungen', 'Über uns', 'Kontakt']) expect(text(own)).not.toContain(w);
    expect(skeletonBars(own)).toEqual([]);
    const none = page({ services: [], links: [] });
    expect(text(none).split('\n').map((x) => x.trim()).filter(Boolean).sort()).toEqual(['Handwerk mit Leidenschaft', 'Holzwerk Maier', 'Termin anfragen'].sort());
    expect(skeletonBars(none)).toEqual([]);
  });

  it('R34: a site page must name its links and services (tsc)', () => {
    const typed = () => [
      // @ts-expect-error R34: the page's services and links are the brief's words, never a template default
      h(ShellPage, { name: 'N', headline: 'H' }),
      // @ts-expect-error R34: services alone is not enough
      h(ShellPage, { name: 'N', headline: 'H', services: ['A'] }),
      h(ShellPage, { name: 'N', headline: 'H', links: ['A'], services: ['B'] }),
    ];
    expect(typed).toBeTypeOf('function');
  });

  it('a mobile view is MobileSite in the floating MobilePage highlight; the frame keeps the desktop page', () => {
    clock.width = 1280; clock.height = 720;
    at(119);
    const site = (w: number, hh: number) => h(ContainerShell, { width: w, height: hh, railIcons: ['layout', 'pen', 'image', 'color-palette'], areas: [
      h(ShellPage, { ...WORDS, name: 'Holzwerk Maier', headline: 'Handwerk mit Leidenschaft', cta: 'Termin anfragen' })] });
    const mobile = h(MobilePage, { width: 200, pill: 'Automatisch mobiloptimiert',
      children: h(MobileSite, { name: 'Holzwerk Maier', headline: 'Handwerk mit Leidenschaft', cta: 'Termin anfragen', section: { title: 'Leistungen', items: ['Küchen'] } }) });
    const m = html(h(CompactFrame, { corner: 'bottom-right', highlight: { node: mobile, width: 200, height: 433, inside: 0.62 }, children: site }));
    const win = m.slice(m.indexOf('data-compact-window'), m.indexOf('data-compact-highlight'));
    const hl = m.slice(m.indexOf('data-compact-highlight'));
    expect(win).toContain('data-shell-page');
    expect(win).not.toContain('data-mobile-page');
    expect(hl).toContain('data-mobile-page');
    expect(text(hl)).toContain('Leistungen');
    expect(text(hl)).toContain('Automatisch mobiloptimiert');
    // the phone proportion, no device: a white page at 390 × 844, rounded, with the stronger shadow
    const page = /<div data-mobile-page="" style="([^"]*)"/.exec(hl)![1]!;
    expect(page).toContain('width:200px');
    expect(page).toContain(`height:${Math.round((200 * 844) / 390)}px`);
    expect(page).toContain(`box-shadow:${AREA_SHADOW}`);
  });
});

describe('the templates kept for stored runs are unchanged (item 5)', () => {
  it('SiteHero outside a ShellPage renders byte for byte as before Task 6c; ShellSite\'s site likewise', async () => {
    const { readFileSync } = await import('node:fs');
    const { SITE_LAYOUT_CASES } = await import('./siteLayoutCases');
    const PRE = JSON.parse(readFileSync(new URL('./fixtures/siteLayouts-pre-6c.json', import.meta.url), 'utf8')) as Record<string, string>;
    for (const [name, el] of SITE_LAYOUT_CASES()) expect(html(el), name).toBe(PRE[name]);
    const site = (m: string) => m.slice(m.indexOf('<div data-shell-site'));
    expect(site(html(h(ContainerShell, { width: 922, height: 576, areas: [h(ShellSite, null, h(SiteHero, { name: 'Café Sonne', headline: 'Frühstück am See', cta: 'Reservieren', photo: 'hero.jpg' }))] }))))
      .toBe(site(PRE['ShellSite SiteHero']!));
    expect(site(html(h(ContainerShell, { width: 776, height: 485, areas: [h(ShellSite, null, h(SiteHero, { name: 'Café Sonne', headline: 'Frühstück am See', links: 5 }))] }))))
      .toBe(site(PRE['ShellSite SiteHero links 5']!));
  });
});

describe('R35: a taken first result is not offered', () => {
  it('the first result taken: the taken tag, no available tag, no buy action, no price', () => {
    at(119);
    for (const ai of [undefined, { product: 'KI Domain-Generator', label: 'KI-Vorschläge für' }]) {
      const m = html(h(DomainSearch, { ...DOMAIN, ...(ai ? { ai } : {}), width: 602, height: 440,
        results: [{ domain: 'holzwerk-maier.de', price: '1 €', note: 'im 1. Jahr', taken: true }, { domain: 'holzwerk-maier.com', price: '15 €', note: '/Jahr' }] }));
      const shown = text(m);
      expect(shown).toContain('holzwerk-maier.de');
      expect(shown).toContain('Vergeben');
      expect(shown).not.toContain('Verfügbar');
      expect(shown).not.toContain('In den Warenkorb');
      expect(shown).not.toContain('im 1. Jahr');
      // the next ending is still offered as a row
      expect(shown).toContain('holzwerk-maier.com');
      expect(shown).toContain('15 €');
    }
  });
  it('an available first result keeps the available tag and the buy action', () => {
    at(119);
    const shown = text(html(h(DomainSearch, { ...DOMAIN, width: 602, height: 440 })));
    expect(shown).toContain('Verfügbar');
    expect(shown).toContain('In den Warenkorb');
  });
});
