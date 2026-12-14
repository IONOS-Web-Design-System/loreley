import { describe, it, expect } from 'vitest';
import { svgData as circleCheck } from '@ionos-web-design-system/icon/system/filled-circle-checkmark';
import { ChatBubble } from '../../ionos/ChatBubble';
import { ResultCard, resultCardHeight, resultTitleWraps } from '../../ionos/ResultCard';
import { StatusPill } from '../../ionos/StatusPill';
import { SkeletonBar } from '../../ionos/parts';
import { FlatIcon } from '../../promptWindow.icons';
import { hyphenate, SHY } from '../../ionos/hyphenate';
import { lineCount, textWidth } from '../../ionos/textFit';
import {
  AI_END, AI_START, BORDER_BASE, FONT_FAMILY, INK, IONOS_MD_SHADOW, SUCCESS_FILL, SUCCESS_INK, SURFACE_BASE,
  SURFACE_SUBTLE, SURFACE_SUBTLEST, TEXT_DISABLED, TEXT_INVERT, TEXT_SUBTLE,
} from '../../ionos/tokens';
import { visible, walk, type StyledEl } from './helpers';

// R8 (user 2026-11-30): three in-code pieces from the Figma file "Assets for AI" (StkUOHcGRMDXOZWT0E2nft), measured in
// docs/superpowers/specs/2026-11-26-ionos-figma-measurements.md § "R8": chat bubble 834:19622 (self 770:9552, AI
// 770:9550), status pill 834:19620 (success / neutral, sm / lg) and result card 834:19621 (single / duo).

const style = (el: StyledEl) => (el.props.style ?? {}) as Record<string, unknown>;
const ofType = (root: unknown, type: unknown) => walk(root).filter((n) => n.type === type);
const holding = (root: unknown, text: string) =>
  walk(root).find((n) => typeof n.props.children === 'string' && visible(n.props.children) === text) as StyledEl;
const LONG_DE = 'Ihre Rechnungsstellung und Datenschutzgrundverordnung sind vollständig dokumentiert';

describe('ChatBubble (834:19622)', () => {
  // R19: the AI bubble animates itself on the template clock (chat.test.ts); `shimmer={0}` is its rest, the sheet.
  const self = ChatBubble({ from: 'self', text: 'Haben Sie samstags geöffnet?' }) as StyledEl;
  const ai = ChatBubble({ from: 'ai', text: 'Ja, samstags 9–14 Uhr.', shimmer: 0 }) as StyledEl;

  it('self (770:9552): surface/subtle, padding 12/16, radius 16 with the bottom-left tail corner 4, no effect', () => {
    expect(style(self)).toMatchObject({
      backgroundColor: SURFACE_SUBTLE, padding: '12px 16px', borderRadius: '16px 16px 16px 4px', boxSizing: 'border-box',
    });
    expect(SURFACE_SUBTLE).toBe('#F4F7FA');
    expect(style(self).background).toBeUndefined();
    expect(style(self).boxShadow).toBeUndefined();
  });

  it('ai (770:9550): the AI gradient at the sheet angle, the bottom-right tail corner 4, no effect', () => {
    const s = style(ai);
    // The shared Figma transform on the sheet's 190 × 43 bubble: atan2(0.629 / 190, 0.371 / 43) = 20.99°.
    expect(s.background).toBe(`linear-gradient(20.99deg, ${AI_START} 0%, ${AI_END} 100%)`);
    expect(s.backgroundColor).toBeUndefined();
    expect(s).toMatchObject({ padding: '12px 16px', borderRadius: '16px 16px 4px 16px' });
    expect(s.boxShadow).toBeUndefined();
  });

  it('type: self Overpass 400 15 / 19 px text/base, ai Overpass 600 15 / 19 px white; the text is the prop, verbatim', () => {
    const st = style(holding(self, 'Haben Sie samstags geöffnet?'));
    expect(st).toMatchObject({ fontFamily: FONT_FAMILY, fontWeight: 400, fontSize: 15, lineHeight: '19px', color: INK });
    const at = style(holding(ai, 'Ja, samstags 9–14 Uhr.'));
    expect(at).toMatchObject({ fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 15, lineHeight: '19px', color: TEXT_INVERT });
  });

  it('hugs its text up to maxWidth (default 260); a one-line bubble is 12 + 19 + 12 = 43 high (the sheet\'s)', () => {
    expect(style(self)).toMatchObject({ width: 'fit-content', maxWidth: 260 });
    expect(style(ChatBubble({ from: 'ai', text: 'x', maxWidth: 200, shimmer: 0 }) as StyledEl).maxWidth).toBe(200);
    const t = holding(self, 'Haben Sie samstags geöffnet?');
    const clip = walk(self).find((n) => n.props.children === t)!;
    const c = style(clip), ts = style(t);
    const flow = (c.marginTop as number) + (c.paddingTop as number) + 19 + (ts.marginBottom as number) + (c.marginBottom as number);
    expect(12 + flow + 12).toBe(43);
  });

  it('long German copy wraps with soft hyphens and clamps to 3 lines inside a clip box with accent headroom', () => {
    const el = ChatBubble({ from: 'self', text: LONG_DE }) as StyledEl;
    const t = holding(el, LONG_DE);
    expect(String(t.props.children)).toContain(SHY);
    expect(t.props.lang).toBe('de');
    const ts = style(t);
    expect(ts).toMatchObject({
      display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 3, textOverflow: 'ellipsis',
      hyphens: 'manual', overflowWrap: 'anywhere',
    });
    expect(ts.overflow).toBeUndefined();
    const clip = walk(el).find((n) => n.props.children === t)!;
    expect(style(clip).overflow).toBe('hidden');
    // Overpass 15 in Chromium: ascent 13 + descent 6 = 19; É rises 1842/2000 em = 13.8 px over the baseline (0.8 above
    // the line), so the clip reaches above line 1, and ends above line 4's accents.
    const accentOver = 1842 / 2000 * 15 - 13;
    expect(style(clip).paddingTop as number).toBeGreaterThan(accentOver);
    expect(-(ts.marginBottom as number)).toBeGreaterThan(accentOver);
    expect(-(ts.marginBottom as number)).toBeLessThan(19 - 13 - 426 / 2000 * 15); // line 3's descenders stay inside
  });

  it('no text: the body is skeleton (rule §7: words the body does not give are skeleton bars), within maxWidth', () => {
    const s = ChatBubble({ from: 'self' }) as StyledEl;
    const bars = ofType(s, SkeletonBar);
    expect(bars.map((b) => b.props.width)).toEqual([160, 110]);
    for (const b of bars) expect(b.props.tone).toBe('grey');
    const a = ChatBubble({ from: 'ai', shimmer: 0 }) as StyledEl;
    const aiBars = walk(a).filter((n) => style(n).backgroundColor === 'rgba(255,255,255,0.6)');
    expect(aiBars.map((b) => style(b).width)).toEqual([160, 110]);
    const narrow = ChatBubble({ from: 'self', maxWidth: 20 }) as StyledEl;
    for (const b of ofType(narrow, SkeletonBar)) expect(b.props.width as number).toBeGreaterThanOrEqual(0);
    for (const b of ofType(ChatBubble({ from: 'self', maxWidth: 100 }) as StyledEl, SkeletonBar)) {
      expect(b.props.width as number).toBeLessThanOrEqual(100 - 32);
    }
  });

  // R9 (R8 review): an empty or whitespace-only `text` is no message either. It drew an empty text box (a bubble with
  // nothing in it); it now draws the skeleton, exactly as `text` omitted does.
  it('an empty or whitespace-only text is the skeleton too, the same tree as no text', () => {
    for (const from of ['self', 'ai'] as const) {
      const none = ChatBubble({ from, maxWidth: 200 });
      for (const blank of ['', ' ', '  \n\t ', ' ']) {
        const el = ChatBubble({ from, text: blank, maxWidth: 200 }) as StyledEl;
        expect(el, `${from} ${JSON.stringify(blank)}`).toEqual(none);
        expect(walk(el).some((n) => n.props.lang !== undefined)).toBe(false);
      }
    }
    // a real message keeps its text box, its copy untouched
    const kept = ChatBubble({ from: 'self', text: ' Hallo ' }) as StyledEl;
    expect(ofType(kept, SkeletonBar)).toHaveLength(0);
    expect(walk(kept).some((n) => n.props.lang !== undefined)).toBe(true);
    expect(walk(kept).some((n) => typeof n.props.children === 'string' && visible(n.props.children) === ' Hallo ')).toBe(true);
  });
});

describe('StatusPill (834:19620)', () => {
  const SPEC = { s: { h: 24, l: 8, r: 10, gap: 4, icon: 14, font: 12 }, l: { h: 32, l: 10, r: 14, gap: 6, icon: 18, font: 14 } } as const;

  it.each(['s', 'l'] as const)('size %s: the sheet\'s height, padding, gap, icon and type; a pill (radius 999), no effect', (size) => {
    const el = StatusPill({ tone: 'success', size, label: 'Geprüft' }) as StyledEl;
    const s = style(el), x = SPEC[size];
    expect(s).toMatchObject({
      height: x.h, paddingLeft: x.l, paddingRight: x.r, gap: x.gap, borderRadius: 999, display: 'inline-flex', alignItems: 'center',
      boxSizing: 'border-box',
    });
    expect(s.boxShadow).toBeUndefined();
    const [icon] = ofType(el, FlatIcon);
    expect(icon.props).toMatchObject({ size: x.icon, svg: circleCheck });
    const l = style(holding(el, 'Geprüft'));
    expect(l).toMatchObject({ fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: x.font, textBoxTrim: 'trim-both', textBoxEdge: 'cap alphabetic' });
  });

  it('success: surface/semantic/success fill, text/semantic/success glyph and label', () => {
    const el = StatusPill({ tone: 'success', size: 's', label: 'Erledigt' }) as StyledEl;
    expect(style(el).backgroundColor).toBe(SUCCESS_FILL);
    expect([SUCCESS_FILL, SUCCESS_INK]).toEqual(['#C7FAE2', '#0FA954']);
    expect(ofType(el, FlatIcon)[0].props.colour).toBe(SUCCESS_INK);
    expect(style(holding(el, 'Erledigt')).color).toBe(SUCCESS_INK);
  });

  it('neutral: surface/subtlest fill, a text/disabled glyph, a text/base label', () => {
    const el = StatusPill({ tone: 'neutral', size: 'l', label: 'Geprüft' }) as StyledEl;
    expect(style(el).backgroundColor).toBe(SURFACE_SUBTLEST);
    expect([SURFACE_SUBTLEST, TEXT_DISABLED]).toEqual(['#DBEDF8', '#8896AA']);
    expect(ofType(el, FlatIcon)[0].props.colour).toBe(TEXT_DISABLED);
    expect(style(holding(el, 'Geprüft')).color).toBe(INK);
  });

  it('the icon is an svgData string (default filled-circle-checkmark); the label is verbatim, never hyphenated', () => {
    const el = StatusPill({ tone: 'neutral', size: 's', label: 'In Bearbeitung', icon: 'data:image/svg+xml,clock' }) as StyledEl;
    expect(ofType(el, FlatIcon)[0].props.svg).toBe('data:image/svg+xml,clock');
    expect(String(holding(el, 'In Bearbeitung').props.children)).not.toContain(SHY);
  });

  it('a long label stays on one line and ellipsises inside the pill\'s max width; the glyph never shrinks', () => {
    for (const size of ['s', 'l'] as const) {
      const el = StatusPill({ tone: 'success', size, label: LONG_DE }) as StyledEl;
      expect(style(el).maxWidth).toBe(size === 's' ? 200 : 240);
      const l = style(holding(el, LONG_DE));
      expect(l).toMatchObject({ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 });
      // the ellipsis clip is the padding box: 0.4em past cap height and baseline keeps umlauts and descenders
      expect(l.paddingBlock).toBe('0.4em');
      expect(l.marginBlock).toBe('-0.4em');
      const icon = ofType(el, FlatIcon)[0];
      expect(style(FlatIcon(icon.props as never) as StyledEl).flexShrink).toBe(0);
    }
  });
});

describe('ResultCard (834:19621)', () => {
  const single = ResultCard({ title: 'Abmahnsicher' }) as StyledEl;
  const duo = ResultCard({ title: 'Abmahnsicher', subtitle: 'Rechtstexte aktuell · heute' }) as StyledEl;

  it('white, a 1 px border/base stroke inside, radius 8, elevation/md; the check icon 24 in text/semantic/success', () => {
    for (const el of [single, duo]) {
      const s = style(el);
      expect(s).toMatchObject({
        backgroundColor: SURFACE_BASE, border: `1px solid ${BORDER_BASE}`, borderRadius: 8, boxShadow: IONOS_MD_SHADOW,
        boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 10, width: 'fit-content',
      });
      const [icon] = ofType(el, FlatIcon);
      expect(icon.props).toMatchObject({ size: 24, svg: circleCheck, colour: SUCCESS_INK });
    }
    expect(BORDER_BASE).toBe('#D7D7D7');
    expect(IONOS_MD_SHADOW).toBe('0px 4px 6px -1px rgba(0,0,0,0.1), 0px 2px 4px -2px rgba(0,0,0,0.1)');
  });

  it('single (824:19609): padding 10/16/10/12, 46 high; duo (824:19613): padding 12/16/12/12, 54 high', () => {
    expect(style(single).padding).toBe('10px 16px 10px 12px');
    expect(style(duo).padding).toBe('12px 16px 12px 12px');
    // border + padding + the tallest child + padding + border: the single's 24 px icon; the duo's text column, the
    // title's cap box (Overpass cap height 1400/2000 em at 15 px: 10.5, Figma's box 11) + gap + the subtitle's line.
    const border = parseFloat(String(style(single).border));
    const padY = (el: StyledEl) => String(style(el).padding).split(' ').map(parseFloat);
    const [st, , sb] = padY(single);
    const icon = ofType(single, FlatIcon)[0].props.size as number;
    expect(2 * border + st + sb + icon).toBe(46);
    const col = walk(duo).find((n) => style(n).flexDirection === 'column')!;
    expect(style(col).gap).toBe(2);
    const sub = style(holding(duo, 'Rechtstexte aktuell · heute'));
    const [dt, , db] = padY(duo);
    const column = 11 + (style(col).gap as number) + parseFloat(String(sub.lineHeight));
    expect(column).toBeGreaterThan(icon);
    expect(2 * border + dt + db + column).toBe(54);
  });

  it('title: Overpass 600 (Figma Bold, user ruling: never above 600) 15 trimmed to cap height, text/base; subtitle: Overpass 400 12 / 15 px, text/subtle', () => {
    const t = style(holding(duo, 'Abmahnsicher'));
    expect(t).toMatchObject({ fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 15, color: INK, textBoxTrim: 'trim-both', textBoxEdge: 'cap alphabetic' });
    const s = style(holding(duo, 'Rechtstexte aktuell · heute'));
    expect(s).toMatchObject({ fontFamily: FONT_FAMILY, fontWeight: 400, fontSize: 12, lineHeight: '15px', color: TEXT_SUBTLE });
    expect(TEXT_SUBTLE).toBe('#2E4360');
    expect(holding(single, 'Rechtstexte aktuell · heute')).toBeUndefined();
  });

  it('a title that fits keeps its one cap-trimmed line (ellipsis only a backstop); maxWidth defaults to 280', () => {
    const el = ResultCard({ title: 'Abmahnsicher', subtitle: 'x' }) as StyledEl;
    expect(style(el).maxWidth).toBe(280);
    expect(style(ResultCard({ title: 'x', maxWidth: 200 }) as StyledEl).maxWidth).toBe(200);
    const l = style(holding(el, 'Abmahnsicher'));
    expect(l).toMatchObject({ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0, textBoxTrim: 'trim-both' });
    expect(String(holding(el, 'Abmahnsicher').props.children)).not.toContain(SHY);
    const col = walk(el).find((n) => style(n).flexDirection === 'column')!;
    expect(style(col).minWidth).toBe(0);
    expect(style(col).overflow).toBeUndefined(); // each line clips itself; a clipping column would cut their room
  });

  // Task 14 fix round 1 (F4, presets/text-fit/result-long-1280x549.png: "Routineaufkommen eigenstän…"): the title is whole
  // too: one wider than the text column wraps to at most two hyphenated lines; the card's height follows (resultCardHeight)
  it('a title wider than the text column wraps to at most two lines, hyphenated; the e2e title takes two at the default width', () => {
    const t = 'Routineaufkommen eigenständig';
    expect(resultTitleWraps(t)).toBe(true);
    expect(resultTitleWraps('Abmahnsicher')).toBe(false);
    const el = ResultCard({ title: t, subtitle: 'Patientinnen und Patienten vor Ort' }) as StyledEl;
    const title = holding(el, t);
    expect(style(title)).toMatchObject({ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden', hyphens: 'manual', overflowWrap: 'anywhere', lineHeight: '19px', fontSize: 15, fontWeight: 600 });
    expect(style(title).whiteSpace).toBeUndefined();
    // each of its words fits a line: it breaks between them, never "eigenstän-/dig"
    expect(String(title.props.children)).not.toContain(SHY);
    // a word wider than the column is hyphenated
    const compound = ResultCard({ title: 'Datenschutzgrundverordnung geprüft', maxWidth: 200 }) as StyledEl;
    expect(String(holding(compound, 'Datenschutzgrundverordnung geprüft').props.children)).toContain(SHY);
    // two lines are enough for the e2e title in the 216 px column
    expect(lineCount(hyphenate(t, 'de'), 15, 600, 280 - 64)).toBe(2);
    // and a whole German sentence would need more: the clamp is the backstop the planner's few words keep idle
    expect(lineCount(hyphenate(LONG_DE, 'de'), 15, 600, 280 - 64)).toBeGreaterThan(2);
  });

  it('resultCardHeight: the sheet\'s 46 / 54, a two-line subtitle 69, two-line title and subtitle 96', () => {
    expect(resultCardHeight({ title: 'Abmahnsicher' })).toBe(46);
    expect(resultCardHeight({ title: 'Abmahnsicher', subtitle: 'Rechtstexte aktuell · heute' })).toBe(54);
    expect(resultCardHeight({ title: 'Abmahnsicher', subtitle: LONG_DE })).toBe(69);
    expect(resultCardHeight({ title: 'Routineaufkommen eigenständig', subtitle: LONG_DE })).toBe(96);
    expect(resultCardHeight({ title: 'Routineaufkommen eigenständig' })).toBe(60);
  });

  // Task 14 (spec Addendum B 2026-12-14, the user's item 4): on mv-p14b-ionos-b0eb13e3 the subtitle was a whole copy
  // sentence, cut to "…Patientir" in the SVG. The planner now keeps it short (≤ ~5 words); the card wraps a long one to at
  // most two lines (hugging up to maxWidth), German-hyphenated like the other wrapping labels, so it needs no ellipsis.
  it('a long subtitle wraps to at most two lines (hyphenated, no ellipsis of its own); a short one stays one line, 54 high', () => {
    const el = ResultCard({ title: 'Routineaufkommen eigenständig', subtitle: LONG_DE }) as StyledEl;
    const sub = holding(el, LONG_DE);
    const s = style(sub);
    expect(s).toMatchObject({ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden', hyphens: 'manual', overflowWrap: 'anywhere' });
    expect(s.whiteSpace).toBeUndefined();
    expect(s.textOverflow).toBeUndefined();
    expect(String(sub.props.children)).toContain(SHY);
    expect(sub.props.lang).toBe('de');
    // room for umlauts above the first line and the descenders below the second, none for a third line's tops
    expect(s.paddingTop).toBe('0.4em');
    expect(s.marginTop).toBe('-0.4em');
    expect(s.paddingBottom).toBe(1);
    expect(s.marginBottom).toBe(-1);
    // the duo keeps its 54 px with a one-line subtitle (the line box is the same 15 px)
    expect(s.lineHeight).toBe('15px');
  });

  it('the e2e subtitle needs two lines at the default width, so it shows whole; ≤ 5 words of it take one', () => {
    // the text column: maxWidth less the border (2), the padding (12 + 16), the icon (24) and the gap (10)
    const column = 280 - 2 - 12 - 16 - 24 - 10;
    const lines = (text: string) => {
      let n = 1, at = 0;
      for (const word of text.split(' ')) {
        const w = textWidth(word, 12, 400), space = at > 0 ? textWidth(' ', 12, 400) : 0;
        if (at > 0 && at + space + w > column) { n += 1; at = w; } else at += space + w;
      }
      return n;
    };
    expect(lines('Ihr Team konzentriert sich auf die Patientinnen und Patienten vor Ort')).toBe(2);
    expect(lines('Patientinnen und Patienten vor Ort')).toBe(1);
  });
});

describe('closed geometry: the R8 pieces take no style', () => {
  it('no style prop', () => {
    // @ts-expect-error style is not a prop
    ChatBubble({ from: 'self', text: 'a', style: { top: 1 } });
    // @ts-expect-error style is not a prop
    StatusPill({ tone: 'success', size: 's', label: 'a', style: { top: 1 } });
    // @ts-expect-error style is not a prop
    ResultCard({ title: 'a', style: { top: 1 } });
    expect(true).toBe(true);
  });
});
