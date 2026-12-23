import { describe, it, expect, vi } from 'vitest';
import { createElement as h, cloneElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createHash } from 'node:crypto';

// Task 7 (UDS-286 part 2, ruling R51/R53, 2026-12-22): the image slots an illustration's photos fill on IONOS large. A
// `frame-hero` image is the customer site's hero (`ShellPage` / `MobileSite` `photo`, shipped in Task 6c) or a website
// builder's page hero (the `Editor`'s `site.photo`); a `highlight` image is the media block of an `AiSuggestion` (an image
// the AI made or edited is the result) or a `StatusCard` (a booked person, product or property). The cards and the
// Editor look exactly as before without a photo (pinned below, byte for byte); with one, the photo is contained,
// cover-fitted, at its container's radius, and the words keep their budgets (no ellipsis, Task 6l's strict check).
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

import { AiSuggestion, StatusCard, type AiSuggestionProps, type StatusCardProps } from '../../ionos/highlightCards';
import { Editor } from '../../ionos/Editor';
import { CompactFrame, compactFrame } from '../../ionos/compactFrame';
import { ContainerShell, ShellPage } from '../../ionos/ContainerShell';
import { MobilePage, MobileSite } from '../../ionos/MobileSite';
import { EDITOR_4E85927E, EDITOR_CODE } from './appFrameCases';
import { BUDGETS, SLOTS, samples } from './appFrameSlots';
import { appFrameFontsAvailable, layoutInChromium } from './chromium';
import { WHOLE } from './appFrameMeasure';

const PHOTO = 'photo.jpg';
const html = (el: ReactElement) => renderToStaticMarkup(el);
const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 16);
/** The frames a no-photo render is pinned at: a still (1-frame clip), the entrance, the moment, the press, the rest. */
const FRAMES: Array<[number, number]> = [[0, 1], [10, 120], [37, 120], [48, 120], [62, 120], [74, 120], [119, 120]];
const at = (frame: number, d: number) => { clock.frame = frame; clock.durationInFrames = d; };

const AI: AiSuggestionProps = { label: 'KI-Vorschlag', title: 'Angebot nachfassen', text: 'Hannah Schmitt hat seit 9 Tagen nicht geantwortet.', action: 'E-Mail-Entwurf öffnen', badgeSrc: 'ai-badge-m-aus.png' };
const BOOKED: StatusCardProps = { title: 'Tobias Richter', line: 'Online gebucht', rows: [{ glyph: 'calendar', text: 'Di., 15. Dez. · 10:00', value: '45 €' }], pill: 'Bestätigt' };
const CHECKED: StatusCardProps = { ai: true, check: true, glyph: 'sparkles', title: 'KI-Einrichtung', rows: [{ text: 'Branche wählen' }, { text: 'Kontakte importieren' }], pill: 'Fertig', width: 300, badgeSrc: 'ai-badge-m-aus.png' };
/** The renders whose markup must not change when no photo is given: the two cards in their variants, the Editor in both
 *  frames and its code variant, at the compact windows. */
const UNCHANGED: Array<[string, () => ReactElement]> = [
  ['AiSuggestion', () => h(AiSuggestion, AI)],
  ['AiSuggestion 310', () => h(AiSuggestion, { ...AI, width: 310, badgeSrc: undefined })],
  ['StatusCard', () => h(StatusCard, BOOKED)],
  ['StatusCard checked ai', () => h(StatusCard, CHECKED)],
  ['StatusCard bare', () => h(StatusCard, { title: 'Holzwerk', pill: 'Live' })],
  ['Editor app 602x440', () => h(Editor, { ...EDITOR_4E85927E, width: 602, height: 440 })],
  ['Editor shell 602x440', () => h(Editor, { ...EDITOR_4E85927E, frame: 'shell', width: 602, height: 440 })],
  ['Editor shell 486x340', () => h(Editor, { ...EDITOR_4E85927E, frame: 'shell', width: 486, height: 340 })],
  ['Editor code 602x380', () => h(Editor, { ...EDITOR_CODE, width: 602, height: 380 })],
];
/** sha256 (16 hex) of each render's markup at each of FRAMES, taken before Task 7 changed the templates (loreley 05db36c). */
const PINNED: Record<string, string[]> = {
  'AiSuggestion': ['3be11e090c7da415', '5183607ea769f648', '5183607ea769f648', '609acf97a13019f5', '3be11e090c7da415', '272191c1ad579b7a', '3be11e090c7da415'],
  'AiSuggestion 310': ['dfd8cf674273ab69', '3ce64585bd7a21b3', '3ce64585bd7a21b3', 'e31bd5824902b212', 'dfd8cf674273ab69', 'e0668bf48701803a', 'dfd8cf674273ab69'],
  'StatusCard': ['d67082a0645e1625', '67740ec5f08c2c28', '67740ec5f08c2c28', '67740ec5f08c2c28', '8399434986a12392', 'f0ec760507cc78f6', 'd67082a0645e1625'],
  'StatusCard checked ai': ['2adf3274741e192b', '22f7719cd96aed2d', '22f7719cd96aed2d', '22f7719cd96aed2d', '6459a0540a0a8cdc', '80d2d250d94bbf6d', '2adf3274741e192b'],
  'StatusCard bare': ['c77dfe64fb647144', 'abdb9301d5bc29b0', 'abdb9301d5bc29b0', 'abdb9301d5bc29b0', 'abdb9301d5bc29b0', '1ccfc884adb02cd7', 'c77dfe64fb647144'],
  'Editor app 602x440': ['6ce6d390eb505377', '3490836eb23fe081', '8505b11a63e41c35', '804f7bbb55019788', '39a352416b7ee383', '6ce6d390eb505377', '6ce6d390eb505377'],
  'Editor shell 602x440': ['320ec1b54c440b52', 'fd8865dcc215b207', '0e82ed695c1041bd', '67b308682f5132b9', '856105a7498d9dd8', '320ec1b54c440b52', '320ec1b54c440b52'],
  'Editor shell 486x340': ['5052dc719e85394d', '175a3f8291f44e59', 'fc77a46587685b00', '66ddb17ef8ba63df', '16cb91c108377e21', '5052dc719e85394d', '5052dc719e85394d'],
  'Editor code 602x380': ['bd170943a3e15534', 'b86f11da4263aeca', 'd9fa2d5e6c64e70c', 'df0c93b5ff77d6e3', '0fdd5daab340bc7c', '6b99aeaa7bd0ce85', 'bd170943a3e15534'],
};

describe('without a photo the cards and the Editor are byte for byte as before (Task 7, R51: "their look without it stays unchanged")', () => {
  it.each(UNCHANGED)('%s: the markup at every pinned frame', (name, el) => {
    const got = FRAMES.map(([f, d]) => { at(f, d); return sha(html(el())); });
    at(119, 120);
    if (process.env.PRINT_PINS) console.log(`  '${name}': ${JSON.stringify(got)},`);
    expect(got).toEqual(PINNED[name]);
  });

  it('the boxes CompactFrame places them by are as before', () => {
    expect(AiSuggestion.box(AI)).toEqual({ width: 340, height: 167 });
    expect(StatusCard.box(BOOKED)).toEqual({ width: 330, height: 184 });
    expect(StatusCard.box(CHECKED)).toEqual({ width: 300, height: 198 });
  });
});

/** The S window's height on 1280×549, the tightest a highlight card floats beside. */
const S_WINDOW_549 = compactFrame(1280, 549, 'S').frame.h;
const LONG_TITLE = 'Datenschutzgrundverordnung geprüft und vollständig dokumentiert';
const LONG_TEXT = 'Rechenzentrumsstandort Frankfurt, Datenschutzgrundverordnung, Verschlüsselung';
/** The photo cards at their fullest: a two-line title, three lines of text, four rows (a box or a checklist), each width. */
const FULLEST: Array<[string, ReactElement]> = [300, 320, 340].flatMap((width) => [
  [`AiSuggestion ${width}`, h(AiSuggestion, { label: 'KI-Bildbearbeitung', title: LONG_TITLE.slice(0, 54), text: LONG_TEXT.slice(0, 60), action: 'Bild übernehmen', width, photo: PHOTO })],
  [`StatusCard box ${width}`, h(StatusCard, { title: LONG_TITLE.slice(0, 50), line: 'Online gebucht · 2 Nächte · Seeblick', rows: [1, 2, 3, 4].map((i) => ({ glyph: 'calendar', text: `Zeile ${i}: Fr., 18. Dez. – So., 20. Dez.`.slice(0, 36), value: '240 €' })), pill: 'Bestätigt', width, photo: PHOTO })],
  [`StatusCard checked ai ${width}`, h(StatusCard, { ai: true, check: true, glyph: 'sparkles', title: LONG_TITLE.slice(0, 50), line: 'Automatisch eingerichtet', rows: [1, 2, 3, 4].map((i) => ({ text: `Schritt ${i}: Datenschutzgrundverordnung` })), pill: 'Fertig', width, photo: PHOTO })],
] as Array<[string, ReactElement]>);

/** The media block: the element holding the photo's `<img>`, and the img. */
function mediaOf(markup: string): { block: string; img: string } | null {
  const m = /<div data-card-photo=""[^>]*>(<img[^>]*>)/.exec(markup);
  return m ? { block: m[0].slice(0, m[0].indexOf('>') + 1), img: m[1]! } : null;
}

describe('a highlight card with a photo draws it as its media block above its words (Task 7, R51)', () => {
  for (const [name, card, props] of [['AiSuggestion', AiSuggestion, AI], ['StatusCard', StatusCard, BOOKED]] as const) {
    it(`${name}: one contained, cover-fitted photo at the card's top, its words after it`, () => {
      at(119, 120);
      const m = html(h(card as never, { ...props, photo: PHOTO } as never));
      const media = mediaOf(m);
      expect(media, 'a [data-card-photo] block holding the img').not.toBeNull();
      expect(media!.img).toContain(`src="${PHOTO}"`);
      expect(media!.img).toMatch(/object-fit:cover/);
      // fix round 1 (minor 6): a person or a product keeps its upper part in a wide crop
      expect(media!.img).toMatch(/object-position:center 30%/);
      expect(media!.block).toMatch(/border-radius:12px/);
      expect(media!.block).toMatch(/overflow:hidden/);
      // the block is the card's first child: the words follow it
      const card0 = m.indexOf('data-highlight-card');
      expect(m.indexOf('data-card-photo')).toBeGreaterThan(card0);
      const firstWord = Math.min(...[props.title, 'label' in props ? props.label : props.title].map((w) => m.indexOf(w!)));
      expect(m.indexOf('data-card-photo')).toBeLessThan(firstWord);
      expect(m.match(/<img/g)!.length).toBe(1 + (props.badgeSrc ? 1 : 0));
    });

    it(`${name}: its box grows by the media block (half the card's inner width, capped so the card fits the S window) and the card's 14 px gap`, () => {
      for (const width of [300, 320, 330, 340]) {
        const base = (card.box as (p: unknown) => { width: number; height: number })({ ...props, width });
        const withPhoto = (card.box as (p: unknown) => { width: number; height: number })({ ...props, width, photo: PHOTO });
        const media = Math.max(40, Math.min(Math.round((width - 40) / 2), S_WINDOW_549 - base.height - 14));
        expect(withPhoto).toEqual({ width, height: base.height + media + 14 });
      }
    });
  }

  // fix round 1 (minor 11): a photo card is never taller than the S window on 1280×549 (340), the tightest window a card
  // floats beside: the media block gives way (to 40 px at the least) where the words take the room
  it('a photo card at its contract\'s fullest is never taller than the S window on 1280×549', () => {
    expect(S_WINDOW_549).toBe(340);
    for (const [label, el] of FULLEST) {
      const box = (el.type as unknown as { box: (p: unknown) => { height: number } }).box(el.props);
      expect(box.height, label).toBeLessThanOrEqual(S_WINDOW_549);
    }
  });

  it('the AI card\'s photo is its result: it lands with the title and the line (40–52 %), the box drawn from the first frame', () => {
    const op = (f: number) => { at(f, 120); const b = mediaOf(html(h(AiSuggestion, { ...AI, photo: PHOTO })))!.block; return Number(/opacity:([\d.]+)/.exec(b)?.[1] ?? 1); };
    expect(op(10)).toBe(0);
    expect(op(119)).toBe(1);
    at(0, 1);
    expect(mediaOf(html(h(AiSuggestion, { ...AI, photo: PHOTO })))!.block).not.toMatch(/opacity:0[;"]/);
    at(119, 120);
  });
});

describe('the Editor\'s page hero takes the site\'s photo (Task 7, R51: a website builder\'s frame-hero)', () => {
  for (const frame of ['app', 'shell'] as const) {
    it(`frame="${frame}": the photo fills the hero behind its words, cover-fitted, under a scrim; the words show`, () => {
      at(119, 120);
      const m = html(h(Editor, { ...EDITOR_4E85927E, frame, width: 602, height: 440, site: { ...EDITOR_4E85927E.site, photo: PHOTO } }));
      const at0 = m.indexOf('data-site-photo');
      expect(at0, 'a [data-site-photo] layer').toBeGreaterThan(0);
      const layer = m.slice(at0, m.indexOf('</div>', at0));
      expect(layer).toContain(`src="${PHOTO}"`);
      expect(layer).toMatch(/object-fit:cover/);
      expect(layer).toMatch(/border-radius:10px/);
      expect(layer).toMatch(/overflow:hidden/);
      expect(layer).toMatch(/rgba\(0,\s*0,\s*0,\s*0\.2\)/);
      // the words follow the layer and sit in a positioned box, so they paint over it
      for (const w of [EDITOR_4E85927E.site.headline, EDITOR_4E85927E.site.cta!]) expect(m.indexOf(w)).toBeGreaterThan(at0);
      expect(m.match(/<img/g)!.length).toBe(1);
    });
  }

  it('the code variant draws no page, so no photo', () => {
    at(119, 120);
    expect(html(h(Editor, { ...EDITOR_CODE, width: 602, height: 380, site: { ...EDITOR_CODE.site, photo: PHOTO } }))).not.toContain('<img');
  });
});

// The 6g budgets and 6l's strict ellipsis check, with a photo in the slot: each AiSuggestion, StatusCard and Editor page
// slot's three German samples at its budget show whole, and so do the customer site's (`ShellPage`, `MobileSite`: the
// frame-hero path the planner now asks for), at S on 1280×549 and M on 1280×720.
const withPhoto = (el: ReactElement, id: string): ReactElement => {
  if (id.startsWith('Editor.site.')) return cloneElement(el as ReactElement<{ site: object }>, { site: { ...(el.props as { site: object }).site, photo: PHOTO } });
  if (id.startsWith('ShellPage.') || id.startsWith('MobileSite.')) return el; // the scene passes the photo itself, below
  return cloneElement(el as ReactElement<{ photo?: string }>, { photo: PHOTO });
};
const PHOTO_SLOTS = SLOTS.filter((s) => /^(AiSuggestion|StatusCard|Editor\.site|ShellPage|MobileSite)\./.test(s.id));

describe.skipIf(!appFrameFontsAvailable())('with a photo, a text at its slot\'s budget still shows whole (Task 7)', () => {
  it('the photo slots are the cards\', the Editor page\'s and the customer site\'s', () => {
    expect(PHOTO_SLOTS.map((s) => s.id.split('.')[0]).filter((v, i, a) => a.indexOf(v) === i).sort())
      .toEqual(['AiSuggestion', 'Editor', 'MobileSite', 'ShellPage', 'StatusCard']);
  });

  const sizes = [['S 1280×549', compactFrame(1280, 549, 'S').frame], ['M 1280×720', compactFrame(1280, 720, 'M').frame]] as const;
  for (const [label, f] of sizes) {
    it(`${label}: every photo slot, three samples at its budget`, () => {
      clock.frame = 119; clock.durationInFrames = 120;
      clock.height = f.h < 360 ? 549 : 720;
      const texts: Record<string, string> = {};
      const scenes: string[] = [];
      for (const sl of PHOTO_SLOTS) {
        samples(sl.pool, BUDGETS[sl.id]!).forEach((t, i) => {
          const id = `${sl.id}|${i}`;
          texts[id] = t;
          const scene = sl.id.startsWith('ShellPage.') || sl.id.startsWith('MobileSite.')
            ? sl.scene(t, f.w, f.h, PHOTO) : withPhoto(sl.scene(t, f.w, f.h), sl.id);
          scenes.push(renderToStaticMarkup(h('div', { 'data-scene': id, style: { position: 'relative', margin: 20, width: 'fit-content' } }, scene)));
        });
      }
      expect(scenes.join('')).toContain(`src="${PHOTO}"`);
      const got = layoutInChromium<{ problems: { scene: string; text: string; why: string }[]; checked: number }>(scenes.join(''), WHOLE);
      expect(got.checked).toBeGreaterThan(scenes.length * 3);
      const mine = got.problems.filter((p) => {
        const t = texts[p.scene]!;
        const bare = p.text.replace(/\s+/g, ' ').replace(/^\d+\s+/, '').replace(/^„/, '').replace(/“$/, '');
        return bare === t || (p.text.length >= 58 && t.startsWith(bare.slice(0, 50)));
      }).map((p) => `${p.scene}: "${p.text}" ${p.why}`);
      expect(mine).toEqual([]);
    }, 180_000);
  }
});

// The other half of the photo page's services fix: under a photo hero the row keeps left of the floating mobile page, as
// the list does without a photo (it ran the page's full width, its third service under the phone).
describe.skipIf(!appFrameFontsAvailable())('with a photo, the customer page\'s services keep left of the mobile page (Task 7)', () => {
  it('at S 1280×549 and M 1280×720, every service word ends left of the mobile page', () => {
    clock.frame = 119; clock.durationInFrames = 120;
    const slot = SLOTS.find((s) => s.id === 'ShellPage.services[]')!;
    const scenes = ([['S', compactFrame(1280, 549, 'S').frame, 549], ['M', compactFrame(1280, 720, 'M').frame, 720]] as const).map(([k, f, H]) => {
      clock.height = H;
      return `<div data-scene="${k}" style="position:relative;width:1280px;height:${H}px;margin:10px">${renderToStaticMarkup(slot.scene('Innenausbau und Treppen', f.w, f.h, PHOTO))}</div>`;
    });
    const got = layoutInChromium<Record<string, { words: number; over: string[] }>>(scenes.join(''), `const out = {};
      for (const sc of document.querySelectorAll('[data-scene]')) {
        const phone = sc.querySelector('[data-mobile-page]').getBoundingClientRect();
        const spans = [...sc.querySelectorAll('[data-site-services] span')];
        out[sc.getAttribute('data-scene')] = { words: spans.length, over: spans.filter((s) => {
          const r = s.getBoundingClientRect();
          return r.right > phone.left && r.bottom > phone.top && r.width > 0;
        }).map((s) => s.textContent) };
      }
      return out;`);
    for (const k of ['S', 'M']) {
      expect(got[k]!.words, `${k}: the services are drawn`).toBe(3);
      expect(got[k]!.over, `${k}: a service under the mobile page`).toEqual([]);
    }
  }, 60_000);
});

// Task 7 fix round 1, ruling R56: the services fix (the row left of the highlight, the words wrapping) applies only where
// the services do not fit. A photo page whose services fit their thirds of the row whole and clear of the mobile page
// draws exactly what 05db36c drew (a stored run since the 12-21 deploy re-renders unchanged): its markup is pinned at
// the six compactFrame shapes, with the mobile page at its corner as the composition ships it.
const SITE_SHAPES = [[1280, 720], [1280, 549], [1080, 1080], [1280, 960], [1600, 600], [720, 1280]] as const;
/** Services that fit at every shape (short words; the third tile's clear of the phone at the narrowest page). */
const FITTING = { name: 'Café Aroma', headline: 'Frühstück am Marktplatz', cta: 'Tisch reservieren', links: ['Karte', 'Kontakt'],
  services: ['Kaffee', 'Kuchen'] };
const sitePhotoScene = (W: number, H: number, services: string[]): ReactElement => {
  clock.width = W; clock.height = H;
  const width = H < 600 ? 178 : 200;
  const mobile = h(MobilePage, { width, pill: 'Automatisch mobiloptimiert',
    children: h(MobileSite, { name: FITTING.name, headline: FITTING.headline, cta: 'Reservieren', photo: PHOTO }) });
  return h(CompactFrame, { corner: 'bottom-right', highlight: { node: mobile, width, height: 0, inside: H < 600 ? 0.7 : 0.62 },
    children: (w: number, hh: number) => h(ContainerShell, { width: w, height: hh, railIcons: ['layout', 'pen', 'image', 'color-palette'], areas: [
      h(ShellPage, { ...FITTING, services, photo: PHOTO })] }) });
};
/** sha256 (16 hex) of each shape's markup with FITTING's services, taken on 05db36c's siteLayouts.tsx. */
const PINNED_SITE: Record<string, string> = {
  '1280x720': 'c48a7e5b1eaa5446', '1280x549': '26c08d45bb8390e9', '1080x1080': 'fdf81a8cc907a343',
  '1280x960': '4bdd21267734d3f7', '1600x600': '24ed4c1201eff850', '720x1280': '490e4a39403d28e6',
};

describe('a photo page whose services fit is byte for byte 05db36c\'s (Task 7 fix round 1, R56)', () => {
  it.each(SITE_SHAPES)('%i×%i', (W, H) => {
    at(119, 120);
    const got = sha(html(sitePhotoScene(W, H, FITTING.services)));
    if (process.env.PRINT_PINS) console.log(`  '${W}x${H}': '${got}',`);
    expect(got).toBe(PINNED_SITE[`${W}x${H}`]);
    clock.width = 1280; clock.height = 720;
  });

  it.skipIf(!appFrameFontsAvailable())('in Chromium, the fitting services kept as before show whole and clear of the mobile page at every shape', () => {
    at(119, 120);
    const scenes = SITE_SHAPES.map(([W, H]) => `<div data-scene="${W}x${H}" style="position:relative;width:${W}px;height:${H}px;margin:10px">${html(sitePhotoScene(W, H, FITTING.services))}</div>`);
    clock.width = 1280; clock.height = 720;
    const got = layoutInChromium<Record<string, { words: string[]; bad: string[] }>>(scenes.join(''), `const out = {};
      for (const sc of document.querySelectorAll('[data-scene]')) {
        const phone = sc.querySelector('[data-mobile-page]').getBoundingClientRect();
        const spans = [...sc.querySelectorAll('[data-site-service] + span')];
        out[sc.getAttribute('data-scene')] = { words: spans.map((s) => s.textContent), bad: spans.filter((s) => {
          const r = s.getBoundingClientRect();
          const range = document.createRange(); range.selectNodeContents(s);
          return (r.right > phone.left && r.bottom > phone.top) || range.getBoundingClientRect().width > r.width + 0.01;
        }).map((s) => s.textContent) };
      }
      return out;`);
    for (const [W, H] of SITE_SHAPES) {
      expect(got[`${W}x${H}`]!.words, `${W}x${H}`).toEqual(FITTING.services);
      expect(got[`${W}x${H}`]!.bad, `${W}x${H}: cut or under the phone`).toEqual([]);
    }
  }, 60_000);

  it('services that do not fit take the fixed row: left of the highlight, the words wrapping', () => {
    at(119, 120);
    const m = html(sitePhotoScene(1280, 549, ['Küchen', 'Innenausbau und Treppen', 'Innenausbau']));
    expect(m).toContain('data-site-services');
    expect(m).not.toMatch(/text-overflow:ellipsis[^"]*">Innenausbau und Treppen/);
    clock.width = 1280; clock.height = 720;
  });
});

// Task 7b (UDS-286 Part 2 live test, ia-f3052969: an AiSuggestion with a photo 331 px tall on 1280×549, +167 px, over
// the shell's rail and the page): on a canvas under 600 px high the media block is a short strip, at most 3 : 1 (a third
// of the inner width high) and no higher than keeps the card at 45 % of the canvas height (247 px on 549; at least 40 px
// still). `Card.box(props, canvas)` states it, so CompactFrame places the card by the height drawn. On a taller canvas the
// block is Task 7's (pinned below, byte for byte).
const SHORT = { width: 1280, height: 549 };
const TALL = { width: 1280, height: 720 };
type Boxed = (p: unknown, canvas?: { width: number; height: number }) => { width: number; height: number };
/** sha256 (16 hex) of the photo cards' markup at 1280×720, at each of FRAMES, taken before Task 7b (loreley 95cdb3a). */
const PINNED_TALL_PHOTO: Record<string, string[]> = {
  'AiSuggestion photo': ['afca778f914a636c', 'f535b5af0865964c', 'f535b5af0865964c', '2852fa094e589210', 'afca778f914a636c', 'b58f9621ded6bfcf', 'afca778f914a636c'],
  'StatusCard photo': ['4ffaf6155ae1e8fa', 'dee98d06c81c64ac', 'dee98d06c81c64ac', 'dee98d06c81c64ac', '00d53c09c4ebdf35', 'e3933752f74e5993', '4ffaf6155ae1e8fa'],
};

describe('on a canvas under 600 px high a photo card\'s media block is a short strip (Task 7b)', () => {
  for (const [name, card, props] of [['AiSuggestion', AiSuggestion, AI], ['StatusCard', StatusCard, BOOKED]] as const) {
    it(`${name}: at 1280×549 the block is at most 3 : 1 and the card at most 45 % of the canvas; at 1280×720 Task 7's block`, () => {
      for (const width of [320, 330, 340]) {
        const box = card.box as unknown as Boxed;
        const base = box({ ...props, width }).height;
        const inner = width - 40;
        const short = box({ ...props, width, photo: PHOTO }, SHORT).height;
        const media = short - base - 14;
        expect(media, `${name} ${width}: the strip`).toBe(Math.max(40, Math.min(Math.round(inner / 3), Math.round(0.45 * 549) - base - 14)));
        expect(media, `${name} ${width}: at most 3 : 1`).toBeLessThanOrEqual(Math.round(inner / 3));
        expect(short, `${name} ${width}: at most 45 % of 549`).toBeLessThanOrEqual(247);
        // a taller canvas keeps Task 7's block, as `box` without a canvas states it
        expect(box({ ...props, width, photo: PHOTO }, TALL)).toEqual(box({ ...props, width, photo: PHOTO }));
        expect(box({ ...props, width, photo: PHOTO }, { width: 1280, height: 600 })).toEqual(box({ ...props, width, photo: PHOTO }));
        // without a photo the box ignores the canvas
        expect(box({ ...props, width }, SHORT)).toEqual(box({ ...props, width }));
      }
    });
  }

  it('the live test\'s card (ia-f3052969: AiSuggestion 340 with the catalog photo) is 247 px on 1280×549, not 331', () => {
    const p = { label: 'AI Image Generator', title: 'Bakery storefront', text: 'Generated photo ready for the hero section.', action: 'Apply to hero', width: 340, photo: PHOTO };
    expect((AiSuggestion.box as unknown as Boxed)(p, SHORT).height).toBe(247);
  });

  it('the card draws the block its box states: the media block\'s height follows the canvas', () => {
    for (const [H, canvas] of [[549, SHORT], [720, TALL]] as const) {
      clock.height = H; at(119, 120);
      for (const [card, props] of [[AiSuggestion, AI], [StatusCard, BOOKED]] as const) {
        const box = card.box as unknown as Boxed;
        const media = box({ ...props, photo: PHOTO }, canvas).height - box(props).height - 14;
        const block = mediaOf(html(h(card as never, { ...props, photo: PHOTO } as never)))!.block;
        expect(block, `${H}`).toContain(`height:${media}px`);
      }
    }
    clock.height = 720;
  });

  it('at 1280×720 the photo cards\' markup is byte for byte as before (Task 7\'s block)', () => {
    clock.height = 720;
    for (const [name, el] of [['AiSuggestion photo', () => h(AiSuggestion, { ...AI, photo: PHOTO })], ['StatusCard photo', () => h(StatusCard, { ...BOOKED, photo: PHOTO })]] as const) {
      const got = FRAMES.map(([f, d]) => { at(f, d); return sha(html(el())); });
      if (process.env.PRINT_PINS) console.log(`  '${name}': ${JSON.stringify(got)},`);
      expect(got, name).toEqual(PINNED_TALL_PHOTO[name]);
    }
    at(119, 120);
  });

  it('CompactFrame places the card by the box drawn on the canvas', () => {
    for (const [H, canvas] of [[549, SHORT], [720, TALL]] as const) {
      clock.width = 1280; clock.height = H; at(119, 120);
      const card = h(AiSuggestion, { ...AI, width: 340, photo: PHOTO });
      const m = html(h(CompactFrame, { corner: 'bottom-left', highlight: { node: card, width: 0, height: 0 }, children: (w: number, hh: number) => h(Editor, { ...EDITOR_4E85927E, frame: 'shell', width: w, height: hh }) }));
      const own = (AiSuggestion.box as unknown as Boxed)({ ...AI, width: 340, photo: PHOTO }, canvas);
      const g = compactFrame(1280, H, 'M', { width: own.width, height: own.height, corner: 'bottom-left' });
      expect(m, `${H}`).toContain(`data-compact-highlight="" style="position:absolute;left:${g.highlight!.x}px;top:${g.highlight!.y}px;width:340px`);
    }
    clock.height = 720;
  });
});

describe.skipIf(!appFrameFontsAvailable())('on 1280×549 the photo card stays clear of the shell\'s rail at its corner (Task 7b)', () => {
  // the live test's composition (ia-f3052969): the website builder's Editor in the shell, CompactFrame M, the card at the
  // bottom-left corner, over the rail's lower end. Before: the card's top sat at the rail's first icon (only it showed).
  it('at 1280×549 the card\'s top is below the rail\'s third icon (the logo and three of its four icons show); at 1280×720 below all four', () => {
    at(119, 120);
    const cards = [320, 330, 340].flatMap((width) => [
      [`AiSuggestion ${width}`, h(AiSuggestion, { label: 'AI Image Generator', title: 'Bakery storefront', text: 'Generated photo ready for the hero section.', action: 'Apply to hero', width, photo: PHOTO })],
      [`StatusCard ${width}`, h(StatusCard, { ...BOOKED, width, photo: PHOTO })],
    ] as Array<[string, ReactElement]>);
    const scenes: string[] = [];
    for (const H of [549, 720]) {
      clock.height = H;
      for (const [id, card] of cards) {
        scenes.push(`<div data-scene="${id} ${H}" style="position:relative;width:1280px;height:${H}px;overflow:hidden">${html(h(CompactFrame, {
          corner: 'bottom-left', highlight: { node: card, width: 0, height: 0 },
          children: (w: number, hh: number) => h(Editor, { ...EDITOR_4E85927E, frame: 'shell', width: w, height: hh }) }))}</div>`);
      }
    }
    clock.height = 720;
    const got = layoutInChromium<Record<string, { top: number; h: number; icons: number[] }>>(scenes.join(''), `const o = {};
      for (const sc of document.querySelectorAll('[data-scene]')) {
        const c = sc.querySelector('[data-highlight-card]').getBoundingClientRect();
        // each rail icon's glyph (a masked box inside its button)
        o[sc.getAttribute('data-scene')] = { top: c.top, h: c.height, icons: [...sc.querySelectorAll('[data-rail-icon] > div')].map((s) => s.getBoundingClientRect().bottom) };
      }
      return o;`);
    for (const [id] of cards) {
      const s = got[`${id} 549`]!;
      expect(s.icons.length, id).toBe(4);
      expect(s.h, `${id} 549: the card's height`).toBeLessThanOrEqual(247 + 1);
      expect(s.top, `${id} 549: the card's top against the third rail icon`).toBeGreaterThanOrEqual(s.icons[2]!);
      const t = got[`${id} 720`]!;
      expect(t.top, `${id} 720: the card's top against the fourth rail icon`).toBeGreaterThanOrEqual(t.icons[3]!);
    }
  }, 60_000);
});

describe.skipIf(!appFrameFontsAvailable())('the photo cards\' drawn boxes are their `box` (fix round 1, minor 11)', () => {
  // Task 7b: and on 1280×549, where the block is the short strip
  it('on 1280×549 the photo cards (the fullest and the live test\'s) measure their box on that canvas within 1 px', () => {
    at(119, 120);
    clock.height = 549;
    const live = [320, 330, 340].map((width) => [`AiSuggestion live ${width}`, h(AiSuggestion, { label: 'AI Image Generator', title: 'Bakery storefront', text: 'Generated photo ready for the hero section.', action: 'Apply to hero', width, photo: PHOTO })] as [string, ReactElement]);
    const all = [...FULLEST, ...live];
    const markup = renderToStaticMarkup(h('div', null, ...all.map(([id, el], i) => h('div', { key: i, 'data-card': id, style: { position: 'relative', margin: 40, width: 'fit-content' } }, el))));
    clock.height = 720;
    const got = layoutInChromium<Record<string, number>>(markup, `const out = {};
      for (const c of document.querySelectorAll('[data-card]')) out[c.getAttribute('data-card')] = c.querySelector('[data-highlight-card]').offsetHeight;
      return out;`);
    for (const [id, el] of all) {
      const box = (el.type as unknown as { box: Boxed }).box(el.props, SHORT);
      expect(Math.abs(got[id]! - box.height), `${id}: drawn ${got[id]}, box ${box.height}`).toBeLessThanOrEqual(1);
    }
  }, 60_000);

  it('the fullest photo cards measure their box height within 1 px, at most the S window', () => {
    at(119, 120);
    const markup = renderToStaticMarkup(h('div', null, ...FULLEST.map(([id, el], i) => h('div', { key: i, 'data-card': id, style: { position: 'relative', margin: 40, width: 'fit-content' } }, el))));
    const got = layoutInChromium<Record<string, number>>(markup, `const out = {};
      for (const c of document.querySelectorAll('[data-card]')) out[c.getAttribute('data-card')] = c.querySelector('[data-highlight-card]').offsetHeight;
      return out;`);
    for (const [id, el] of FULLEST) {
      const box = (el.type as unknown as { box: (p: unknown) => { height: number } }).box(el.props);
      expect(Math.abs(got[id]! - box.height), `${id}: drawn ${got[id]}, box ${box.height}`).toBeLessThanOrEqual(1);
      expect(got[id]!, id).toBeLessThanOrEqual(S_WINDOW_549 + 1);
    }
  }, 60_000);
});
