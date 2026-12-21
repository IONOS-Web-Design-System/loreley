import { describe, it, expect, vi } from 'vitest';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Task 6g (6e c1405037: the mobile page straddled the frame's bottom-right corner but reached up into the hero and covered
// the headline; its image slot was a grey placeholder in 3 of 3): the customer's site, `ShellPage` in the container shell
// with `MobilePage` + `MobileSite` as the highlight, at the six compactFrame shapes. The mobile page (and its pill) never
// covers the page's headline or its call to action, and without a photo neither page draws an image block or a grey
// placeholder: a text-first hero in the site's own colour. The words are three businesses', so the page is not one
// carpentry's.
const clock = vi.hoisted(() => ({ frame: 119, durationInFrames: 120, width: 1280, height: 720 }));
vi.mock('remotion', async (importOriginal) => {
  const { createElement } = await import('react');
  return {
    ...(await importOriginal<typeof import('remotion')>()),
    Img: (p: Record<string, unknown>) => createElement('img', p),
    useCurrentFrame: () => clock.frame,
    useVideoConfig: () => ({
      width: clock.width, height: clock.height, fps: 30, durationInFrames: clock.durationInFrames, id: 'test',
      defaultProps: {}, props: {}, defaultCodec: null, defaultOutName: null, defaultVideoImageFormat: null,
      defaultPixelFormat: null, defaultProResProfile: null,
    }),
  };
});

import { CompactFrame } from '../../ionos/compactFrame';
import { ContainerShell, ShellPage } from '../../ionos/ContainerShell';
import { MobilePage, MobileSite } from '../../ionos/MobileSite';
import { siteColour } from '../../ionos/siteLayouts';
import { SKELETON } from '../../ionos/tokens';
import { appFrameFontsAvailable, layoutInChromium } from './chromium';

const SHAPES = [[1280, 720], [1280, 549], [1080, 1080], [1280, 960], [1600, 600], [720, 1280]] as const;
type Site = { name: string; headline: string; text?: string; cta: string; links: string[]; services: string[]; section: { title: string; items: string[] } };
const SITES: Site[] = [
  { name: 'Holzwerk Maier', headline: 'Handwerk mit Leidenschaft', cta: 'Termin anfragen', links: ['Leistungen', 'Über uns', 'Kontakt'],
    services: ['Küchen', 'Möbel nach Maß', 'Innenausbau'], section: { title: 'Leistungen', items: ['Küchen', 'Möbelbau'] } },
  { name: 'Zahnarztpraxis Dr. Weber', headline: 'Ihr Lächeln in besten Händen – seit über zwanzig Jahren', text: 'Prophylaxe, Implantate und Kinderzahnheilkunde in Freiburg.',
    cta: 'Online-Termin buchen', links: ['Behandlungen', 'Team', 'Kontakt'], services: ['Prophylaxe', 'Implantate', 'Kinder'], section: { title: 'Behandlungen', items: ['Prophylaxe', 'Implantate'] } },
  { name: 'Café Aroma', headline: 'Frühstück, Kuchen und Kaffee am Marktplatz', text: 'Täglich frisch gebacken.', cta: 'Tisch reservieren',
    links: ['Karte', 'Öffnungszeiten'], services: ['Frühstück', 'Kuchen', 'Catering'], section: { title: 'Karte', items: ['Frühstück', 'Kuchen'] } },
  { name: 'Kanzlei Brandt & Partner', headline: 'Steuerberatung und Lohnbuchhaltung für Handwerksbetriebe, Arztpraxen und Freiberufler', text: 'Persönlich, digital und termingerecht – in Stuttgart und online.',
    cta: 'Erstgespräch vereinbaren', links: ['Leistungen', 'Kanzlei', 'Kontakt'], services: ['Steuern', 'Lohn', 'Beratung'], section: { title: 'Leistungen', items: ['Steuern', 'Lohn'] } },
];

function scene(W: number, H: number, s: Site, photo?: string, inside?: number): string {
  clock.width = W; clock.height = H;
  const width = H < 600 ? 178 : 200;
  const mobile = h(MobilePage, { width, pill: 'Automatisch mobiloptimiert',
    children: h(MobileSite, { name: s.name, headline: s.headline, cta: s.cta, section: s.section, ...(s.text ? { text: s.text } : {}), ...(photo ? { photo } : {}) }) });
  const page = (w: number, hh: number) => h(ContainerShell, { width: w, height: hh, railIcons: ['layout', 'pen', 'image', 'color-palette'], areas: [
    h(ShellPage, { name: s.name, headline: s.headline, cta: s.cta, links: s.links, services: s.services, ...(s.text ? { text: s.text } : {}), ...(photo ? { photo } : {}) })] });
  const el: ReactElement = h(CompactFrame, { corner: 'bottom-right', highlight: { node: mobile, width, height: 0, inside: inside ?? (H < 600 ? 0.7 : 0.62) }, children: page });
  return renderToStaticMarkup(el);
}

const MEASURE = `
const out = [];
const rects = (e) => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()].filter((x) => x.width > 0.5 && x.height > 0.5); };
const hit = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
let checked = 0;
for (const sc of document.querySelectorAll('[data-scene]')) {
  const win = sc.querySelector('[data-compact-window]');
  const hl = sc.querySelector('[data-compact-highlight]');
  // the mobile page's box and everything it draws (the pill), in canvas px
  const covers = [hl.querySelector('[data-mobile-page]').getBoundingClientRect(), ...[...hl.querySelectorAll('*')].filter((e) => getComputedStyle(e).position === 'absolute').map((e) => e.getBoundingClientRect())];
  const keys = [...win.querySelectorAll('[data-site-headline], [data-site-cta]')];
  if (keys.length < 2) out.push({ scene: sc.getAttribute('data-scene'), why: 'the page draws ' + keys.length + ' key parts' });
  for (const k of keys) for (const r of rects(k)) {
    checked += 1;
    for (const c of covers) if (hit(r, c)) out.push({ scene: sc.getAttribute('data-scene'), why: 'covered: ' + k.textContent.replaceAll('\\u00AD', '').slice(0, 40) });
  }
  // fix round 1: the pill (MobilePage's own absolute piece) covers neither the mobile page's own headline nor its CTA
  const pill = [...hl.querySelectorAll('[data-mobile-pill]')].map((e) => e.getBoundingClientRect());
  const own = [...hl.querySelectorAll('[data-site-headline], [data-site-cta]')];
  if (own.length < 2) out.push({ scene: sc.getAttribute('data-scene'), why: 'the mobile page draws ' + own.length + ' key parts' });
  if (!pill.length) out.push({ scene: sc.getAttribute('data-scene'), why: 'no pill' });
  for (const k of own) for (const r of rects(k)) {
    checked += 1;
    for (const c of pill) if (hit(r, c)) out.push({ scene: sc.getAttribute('data-scene'), why: 'pill covers the mobile page: ' + k.textContent.replaceAll('\\u00AD', '').slice(0, 40) });
  }
}
return { out, checked };`;

describe('the customer\'s site: the mobile page beside the desktop page (Task 6g)', () => {
  it('without a photo neither page draws an image block or a grey placeholder; the hero is the site\'s own colour', () => {
    for (const s of SITES) {
      const m = scene(1280, 720, s);
      expect(m, s.name).not.toContain('data-site-photo');
      expect(m.toLowerCase(), s.name).not.toContain(`background-color:${SKELETON.toLowerCase()}`);
      expect(m.toLowerCase(), s.name).not.toContain(`background:${SKELETON.toLowerCase()}`);
      const heroes = [...m.matchAll(/data-site-hero="" style="([^"]*)"/g)].map((x) => x[1]!);
      expect(heroes, s.name).toHaveLength(2); // the desktop page's and the mobile page's
      for (const st of heroes) expect(st).toContain(`background-color:${siteColour(s.name)}`);
    }
    // another business, another colour (the first three here differ)
    expect(new Set(SITES.slice(0, 3).map((s) => siteColour(s.name))).size).toBe(3);
  });

  it('every page shows its own business\'s words and none of another\'s', () => {
    for (const s of SITES) {
      const m = scene(1280, 720, s).replaceAll('\u00AD', '').replaceAll('&amp;', '&');
      for (const w of [s.name, s.cta, ...s.services]) expect(m, `${s.name}: ${w}`).toContain(w);
      for (const other of SITES.filter((o) => o !== s)) for (const w of other.services) if (!s.services.includes(w)) expect(m, `${s.name} shows ${w}`).not.toContain(`>${w}<`);
    }
  });

  it.skipIf(!appFrameFontsAvailable())('at the six shapes, with and without a photo, the mobile page covers neither headline nor call to action, and its pill covers neither of its own', () => {
    const scenes: string[] = [];
    for (const [W, H] of SHAPES) for (const s of SITES) for (const photo of [undefined, 'hero.jpg']) {
      scenes.push(`<div data-scene="${W}x${H} ${s.name}${photo ? ' photo' : ''}" style="position:relative;width:${W}px;height:${H}px;overflow:hidden;margin:10px">${scene(W, H, s, photo)}</div>`);
    }
    // and the mobile page pushed almost wholly inside the window (`inside` 0.95): its top then sits level with the hero
    for (const [W, H] of [[1280, 720], [1280, 549]] as const) for (const s of SITES) {
      scenes.push(`<div data-scene="${W}x${H} ${s.name} inside 0.95" style="position:relative;width:${W}px;height:${H}px;overflow:hidden;margin:10px">${scene(W, H, s, undefined, 0.95)}</div>`);
    }
    const got = layoutInChromium<{ out: { scene: string; why: string }[]; checked: number }>(scenes.join(''), MEASURE);
    expect(got.checked).toBeGreaterThanOrEqual(SHAPES.length * SITES.length * 2 * 2);
    expect(got.out).toEqual([]);
  }, 120_000);

  it.skipIf(!appFrameFontsAvailable())('the measure can fail: a headline under the mobile page is reported', () => {
    const covered = `<div data-scene="x" style="position:relative;width:600px;height:400px">
      <div data-compact-window="" style="position:absolute;left:0;top:0;width:400px;height:300px">
        <div data-site-headline="" style="position:absolute;left:250px;top:100px;font-size:20px">Ihr Lächeln</div><div data-site-cta="">Termin</div></div>
      <div data-compact-highlight="" style="position:absolute;left:300px;top:60px;width:200px"><div data-mobile-page="" style="width:200px;height:300px"></div></div></div>`;
    const got = layoutInChromium<{ out: { scene: string; why: string }[] }>(covered, MEASURE);
    expect(got.out.map((o) => o.why)).toContain('covered: Ihr Lächeln');
  }, 60_000);
});
