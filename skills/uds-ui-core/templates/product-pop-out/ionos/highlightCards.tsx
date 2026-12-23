/**
 * Task 6c (user 2026-12-18: the fixed highlight cards the gallery proposed): the floating highlight a layout's compact
 * window carries at its corner (`CompactFrame`), as fixed cards whose words are props. A white card, radius 16, the float
 * shadow, or the AI glow and the KI badge (`badgeSrc`, the catalog's `ai-badge-m-aus`) for an AI card. Each moves on its
 * own clock, timed to the layouts' moment (30 → 55 %), and rests from about 75 %.
 * - `AiSuggestion`: the AI's next step (a label, a title, a line, the AI action, pressed at 62 %).
 * - `IncomingCall`: a call the AI takes (the AI button pressed at 40 %, the result lands 50 → 62 %).
 * - `StatusCard`: a status with its pill (a head, 1–4 rows in a box, or a checklist that ticks itself, the pill at 62 %).
 * - `ControlCard`: one control operated (a slider dragged 38 → 56 %, or a row of choices, one picked at 42 %).
 * - `DomainCard`: one available domain (its tag lands at 38 %, the action is pressed at 62 %).
 * Task 6g: every word shows whole (the slots shrink to 85 %, a title wraps onto a second line, the ellipsis only beyond
 * the budget; `layoutKit.tsx` `Fit` / `FitLine`), and each card states its box as drawn (`Card.box(props)`, the same
 * arithmetic as its render), which `CompactFrame` places it by.
 * Task 7 (UDS-286 part 2, ruling R51): `AiSuggestion` and `StatusCard` take an illustration's `photo` (a `highlight`
 * image: what the AI made or edited; a booked person, product or property) as a media block above their words, contained
 * and cover-fitted at the inner radius, half the inner width high (fix round 1: less where the words take the room, so a
 * photo card is never taller than the S window on 1280×549). Without it they are byte for byte as before.
 * Task 7b (UDS-286 Part 2 live test: a photo card 331 px tall on 1280×549 covered the shell's rail and the page): on a
 * canvas under 600 px high the media block is a short strip, at most 3 : 1 and no higher than keeps the card at 45 % of
 * the canvas height (247 px on 549); `Card.box(props, canvas)` states it. A taller canvas keeps Task 7's block.
 */
import type { CSSProperties, ReactNode } from 'react';
import { Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { StatusPill } from './StatusPill';
import { BadgeSlot } from './parts';
import { AiIcon, AI_SVG, type AiIconName } from '../promptWindow.icons';
import { AI_GLOW, Avatar, Button, C, FLOAT_SHADOW, Fit, FitLine, Glyph, MOVE, POP, T, Tag, Txt, fitText, useBeat, usePress } from './layoutKit';

function HlCard({ ai = false, width, badgeSrc, children, gap = 14 }: {
  ai?: boolean; width: number; badgeSrc?: string; children: ReactNode; gap?: number;
}) {
  return (
    <div data-highlight-card="" style={{
      position: 'relative', width, boxSizing: 'border-box', padding: 20, borderRadius: 16, backgroundColor: C.base,
      boxShadow: ai ? AI_GLOW : FLOAT_SHADOW, display: 'flex', flexDirection: 'column', gap,
    }}>
      {children}
      {ai ? <BadgeSlot src={badgeSrc} size={40} /> : null}
    </div>
  );
}

/** The AI glyph for a layout glyph name (the six AI icons UDS ships). */
const AI_GLYPH: Record<string, AiIconName> = {
  phone: 'filled-ai-phone', mail: 'filled-envelope-ai', envelope: 'filled-envelope-ai', chat: 'filled-chat-ai',
  note: 'filled-generative-write', write: 'filled-generative-write', wand: 'filled-generative-wand',
};
const aiGlyph = (name?: string): string => AI_SVG[(name && AI_GLYPH[name]) || 'filled-sparkles'];

/** An AI glyph on the pale AI fill. */
function AiDisc({ glyph, size = 40 }: { glyph?: string; size?: number }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: 999, backgroundColor: C.aiPale, flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}><AiIcon svg={aiGlyph(glyph)} size={Math.round(size * 0.5)} /></div>
  );
}

/** The card's padding (each side) and the head's title: wraps onto a second line when one line at 85 % cannot hold it. */
const PAD = 20;
const headTitle = (title: string, room: number) => fitText(title, { size: 16, weight: 600, face: 'overpass', room, lines: 2 });
const lh = (base: number, f: { size: number }, size: number) => Math.round(base * (f.size / size));

function Head({ disc, discSize, title, line, end, endSize = 0, room }: {
  disc: ReactNode; discSize: number; title: string; line?: string; end?: ReactNode; endSize?: number; room: number;
}) {
  const textRoom = room - discSize - 12 - (end ? endSize + 12 : 0);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
      {disc}
      <div style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minWidth: 0 }}>
        <Fit t="title" room={textRoom} lines={2}>{title}</Fit>
        {line ? <FitLine t="meta" box={{ flex: 'none' }}>{line}</FitLine> : null}
      </div>
      {end}
    </div>
  );
}
/** The head's height: the disc, or the title's lines and the line under it. */
const headH = (title: string, line: string | undefined, discSize: number, room: number, endSize = 0) => {
  const f = headTitle(title, room - discSize - 12 - (endSize ? endSize + 12 : 0));
  return Math.max(discSize, endSize, f.lines * lh(21, f, 16) + (line ? 18 : 0));
};

const rise = (t: number, px = 8) => ({ opacity: t, transform: `translateY(${(1 - t) * px}px)` });

/** Task 7 fix round 1: the tallest a photo card is drawn, the S window's height on 1280×549 (`compactFrame`), the tightest
 *  window a highlight floats beside; and the least a media block keeps. At the cards' fullest (a two-line title, three
 *  lines of text or four rows) the block still keeps 40 px. */
const CARD_MAX_H = 340;
const MEDIA_MIN = 40;
/** Task 7b: a canvas under this height is short, and there the card with its photo takes at most this share of it. */
const SHORT_CANVAS = 600;
const SHORT_SHARE = 0.45;
/** Task 7: the media block's height for a card `width` wide whose box without the photo is `base` high: half its inner
 *  width (2 : 1, the photo cover-cropped), less where the card would pass CARD_MAX_H. Task 7b: on a short canvas
 *  (`canvasH` under SHORT_CANVAS) a strip a third of the inner width high (3 : 1), less where the card would pass
 *  SHORT_SHARE of the canvas height; at least MEDIA_MIN either way. Without `canvasH`, the taller canvas's block. */
const mediaH = (width: number, base: number, canvasH?: number) => (canvasH !== undefined && canvasH < SHORT_CANVAS
  ? Math.max(MEDIA_MIN, Math.min(Math.round((width - 2 * PAD) / 3), Math.round(SHORT_SHARE * canvasH) - base - 14))
  : Math.max(MEDIA_MIN, Math.min(Math.round((width - 2 * PAD) / 2), CARD_MAX_H - base - 14)));
/** Task 7: a card's photo, contained in its block at the inner radius (12, the card's 16 less a step), cover-fitted with
 *  its upper part kept (a face, a product's top: fix round 1); `style` its entrance (the AI card's result lands with its
 *  words). The card's 14 px gap follows it. */
function Media({ src, height, style }: { src: string; height: number; style?: CSSProperties }) {
  return (
    <div data-card-photo="" style={{
      position: 'relative', height, flexShrink: 0, borderRadius: 12, overflow: 'hidden', backgroundColor: C.subtle, ...style,
    }}>
      <Img src={src} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%' }} />
    </div>
  );
}
/** Task 7: what a photo adds to a card's box `base` high: the block and the card's gap under it (Task 7b: on the canvas
 *  `canvasH` high). */
const mediaBox = (p: { photo?: string }, width: number, base: number, canvasH?: number) => (p.photo ? mediaH(width, base, canvasH) + 14 : 0);
/** Task 7b: the canvas a card's box is stated for (CompactFrame passes the composition's). */
export type CardCanvas = { width: number; height: number };
const pop = (t: number) => ({ opacity: Math.min(1, t * 1.5), transform: `scale(${0.85 + 0.15 * t})`, transformOrigin: 'left center' });

// ------------------------------------------------------------------------------------------------------- AiSuggestion

export type AiSuggestionProps = {
  label: string; title: string; text: string; action: string; width?: number; badgeSrc?: string;
  /** Task 7: the image the AI made or edited (a `highlight` illustration image), drawn above the words. */
  photo?: string;
};

const aiFit = (p: AiSuggestionProps) => {
  const inner = (p.width ?? 340) - 2 * PAD;
  return {
    inner,
    title: fitText(p.title, { size: 20, weight: 600, face: 'overpass', room: inner, lines: 2 }),
    text: fitText(p.text, { size: 14, weight: 400, face: 'open-sans', room: inner, lines: 3 }),
  };
};

/** The AI card's height without a photo. */
const aiBase = (p: AiSuggestionProps) => {
  const f = aiFit(p);
  return 2 * PAD + 18 + 14 + f.title.lines * lh(26, f.title, 20) + f.text.lines * lh(20, f.text, 14) + 14 + 38;
};

export function AiSuggestion({ label, title, text, action, width = 340, badgeSrc, photo }: AiSuggestionProps) {
  const beat = useBeat();
  const press = usePress(0.62);
  const { height: canvasH } = useVideoConfig();
  const { inner } = aiFit({ label, title, text, action, width });
  return (
    <HlCard ai width={width} {...(badgeSrc ? { badgeSrc } : {})}>
      {/* Task 7: the AI's image is its result: it lands with the title and the line */}
      {photo ? <Media src={photo} height={mediaH(width, aiBase({ label, title, text, action, width }), canvasH)} style={{ opacity: beat(0.4, 0.52), transform: `scale(${0.96 + 0.04 * beat(0.4, 0.52)})` }} /> : null}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
        <AiIcon svg={AI_SVG['filled-sparkles']} size={18} />
        <FitLine t="label" style={{ color: C.aiText }}>{label}</FitLine>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: -4, ...rise(beat(0.4, 0.52)) }}>
        <Fit t="headline" room={inner} lines={2}>{title}</Fit>
        <Fit t="body" room={inner} lines={3}>{text}</Fit>
      </div>
      <div style={{ display: 'flex', minWidth: 0 }}><Button label={action} kind="ai" glyph={AI_SVG['filled-sparkles']} press={press} room={inner} /></div>
    </HlCard>
  );
}
/** Its box as drawn: the label row 18, the title's and the line's lines, the AI action 38, the gaps 14 and padding (Task
 *  7: and a photo's block with its gap; Task 7b: on `canvas`, the composition's, which a short block depends on). */
AiSuggestion.box = (p: AiSuggestionProps, canvas?: CardCanvas) => {
  const width = p.width ?? 340;
  const base = aiBase(p);
  return { width, height: base + mediaBox(p, width, base, canvas?.height) };
};

// ------------------------------------------------------------------------------------------------------- IncomingCall

export type IncomingCallProps = { who: string; number: string; take: string; result: string; subtitle: string; width?: number; badgeSrc?: string };

export function IncomingCall({ who, number, take, result, subtitle, width = 330, badgeSrc }: IncomingCallProps) {
  const beat = useBeat();
  const press = usePress(0.4);
  const done = beat(0.5, 0.62);
  const inner = width - 2 * PAD;
  return (
    <HlCard ai width={width} {...(badgeSrc ? { badgeSrc } : {})}>
      <Head disc={<Avatar name={who} size={44} />} discSize={44} title={who} line={number} room={inner} endSize={36}
        end={<div style={{ width: 36, height: 36, borderRadius: 999, backgroundColor: C.successFill, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Glyph name="phone" size={18} colour={C.success} /></div>} />
      <div style={{ position: 'relative', height: 54 }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', opacity: 1 - done, minWidth: 0 }}>
          <Button label={take} kind="ai" glyph={AI_SVG['filled-ai-phone']} press={press} room={inner} />
        </div>
        <div style={{
          position: 'absolute', left: 0, right: 0, top: 0, height: 54, boxSizing: 'border-box', borderRadius: 12,
          backgroundColor: C.successFill, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', ...rise(done),
        }}>
          <Glyph name="task" size={22} colour={C.success} />
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: '1 1 0' }}>
            <FitLine t="strong" box={{ flex: 'none' }} style={{ fontSize: 15 }}>{result}</FitLine>
            <FitLine t="meta" box={{ flex: 'none' }} style={{ color: C.sub }}>{subtitle}</FitLine>
          </div>
        </div>
      </div>
    </HlCard>
  );
}
/** Its box as drawn: the head (the avatar 44, or a wrapped name), the call's row 54, the gap and padding. */
IncomingCall.box = (p: IncomingCallProps) => {
  const width = p.width ?? 330;
  return { width, height: 2 * PAD + headH(p.who, p.number, 44, width - 2 * PAD, 36) + 14 + 54 };
};

// ------------------------------------------------------------------------------------------------------- StatusCard

export type StatusCardProps = {
  title: string; line?: string; glyph?: string; ai?: boolean;
  rows?: { glyph?: string; text: string; value?: string }[];
  check?: boolean;
  pill: string;
  width?: number; badgeSrc?: string;
  /** Task 7: the booked person, product or property (a `highlight` illustration image), drawn above the head. */
  photo?: string;
};

const statusDisc = (p: StatusCardProps) => (p.ai || p.glyph ? 40 : 44);

export function StatusCard({ title, line, glyph, ai = false, rows = [], check = false, pill, width = 330, badgeSrc, photo }: StatusCardProps) {
  const beat = useBeat();
  const land = beat(0.62, 0.72, POP);
  const { height: canvasH } = useVideoConfig();
  const disc = ai ? <AiDisc glyph={glyph} /> : glyph ? <Avatar glyph={glyph} size={40} /> : <Avatar name={title} size={44} />;
  const shown = rows.slice(0, 4);
  return (
    <HlCard ai={ai} width={width} {...(badgeSrc ? { badgeSrc } : {})}>
      {photo ? <Media src={photo} height={mediaH(width, statusBase({ title, pill, width, rows, check, ai, ...(line ? { line } : {}), ...(glyph ? { glyph } : {}) }), canvasH)} /> : null}
      <Head disc={disc} discSize={statusDisc({ title, ai, pill, ...(glyph ? { glyph } : {}) })} title={title} line={line} room={width - 2 * PAD} />
      {shown.length && check ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {shown.map((r, i) => {
            const t = beat(0.42 + i * 0.07, 0.48 + i * 0.07, POP);
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, height: 24 }}>
                <div style={{ width: 24, height: 24, borderRadius: 999, backgroundColor: t > 0 ? C.success : C.subtle, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.8 + 0.2 * t})` }}>
                  {t > 0 ? <Glyph name="check" size={13} colour={C.base} /> : null}
                </div>
                <FitLine t="body" style={{ color: C.ink }}>{r.text}</FitLine>
                {r.value ? <Txt t="strong" style={{ flexShrink: 0, maxWidth: '45%' }}>{r.value}</Txt> : null}
              </div>
            );
          })}
        </div>
      ) : shown.length ? (
        <div style={{ borderRadius: 12, backgroundColor: C.subtle, padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {shown.map((r, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, height: 20, ...rise(beat(0.42 + i * 0.06, 0.54 + i * 0.06)) }}>
              {r.glyph ? <Glyph name={r.glyph} size={16} colour={C.accent} /> : null}
              <FitLine t={i === 0 ? 'strong' : 'body'} style={{ color: i === 0 ? C.ink : C.sub }}>{r.text}</FitLine>
              {r.value ? <Txt t="strong" style={{ flexShrink: 0, maxWidth: '45%' }}>{r.value}</Txt> : null}
            </div>
          ))}
        </div>
      ) : null}
      <div style={{ display: 'flex', minWidth: 0, ...pop(land) }}><StatusPill tone="success" size="l" label={pill} /></div>
    </HlCard>
  );
}
/** Its box as drawn: the head, the rows (a checklist 24 each, 10 apart; a box 20 each, 8 apart, padded 10), the pill 32
 *  (Task 7b: a photo's block on `canvas`, as AiSuggestion's). */
StatusCard.box = (p: StatusCardProps, canvas?: CardCanvas) => {
  const width = p.width ?? 330;
  const base = statusBase(p);
  return { width, height: base + mediaBox(p, width, base, canvas?.height) };
};
/** The status card's height without a photo. */
function statusBase(p: StatusCardProps): number {
  const width = p.width ?? 330;
  const n = Math.min(4, p.rows?.length ?? 0);
  const rows = !n ? 0 : p.check ? 24 * n + 10 * (n - 1) : 20 + 20 * n + 8 * (n - 1);
  return 2 * PAD + headH(p.title, p.line, statusDisc(p), width - 2 * PAD) + 14 + (n ? rows + 14 : 0) + 32;
}

// ------------------------------------------------------------------------------------------------------- ControlCard

export type ControlCardProps = {
  title: string; label?: string;
  steps?: string[]; from?: number; to?: number;
  options?: { label: string; colour?: string }[]; selected?: number;
  note?: string; action?: string; width?: number;
};

export function ControlCard({ title, label, steps, from = 0, to, options, selected = 0, note, action, width = 320 }: ControlCardProps) {
  const frame = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const beat = useBeat();
  const press = usePress(0.68);
  const slider = !!steps && steps.length >= 2;
  const last = slider ? steps!.length - 1 : 1;
  const a = Math.min(Math.max(from, 0), last);
  const b = Math.min(Math.max(to ?? Math.min(a + 1, last), 0), last);
  const v = d <= 1 ? b / last : interpolate(frame, [0.38 * (d - 1), 0.56 * (d - 1)], [a / last, b / last], { easing: MOVE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const value = slider ? steps![Math.abs(v - b / last) <= Math.abs(v - a / last) ? b : a] : undefined;
  const pick = beat(0.42, 0.48);
  const tap = usePress(0.42);
  const n = Math.min(4, options?.length ?? 0);
  return (
    <HlCard width={width} gap={12}>
      {label ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <Glyph name="layout" size={15} colour={C.meta} />
          <FitLine t="label">{label}</FitLine>
        </div>
      ) : null}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0, marginTop: label ? -6 : 0 }}>
        <FitLine t="title">{title}</FitLine>
        {value ? <Txt t="title" style={{ color: C.active, flexShrink: 0, maxWidth: '45%' }}>{value}</Txt> : null}
      </div>
      {slider ? (
        <>
          <div style={{ position: 'relative', height: 22 }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 8, height: 6, borderRadius: 3, backgroundColor: C.subtle }} />
            <div style={{ position: 'absolute', left: 0, width: `${v * 100}%`, top: 8, height: 6, borderRadius: 3, backgroundColor: C.blue }} />
            <div style={{ position: 'absolute', left: `${v * 100}%`, top: 0, width: 22, height: 22, marginLeft: -11, borderRadius: 999, backgroundColor: C.base, boxShadow: `0 0 0 3px ${C.blue}, 0 2px 6px rgba(0,0,0,0.25)` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginTop: -6, minWidth: 0 }}>
            {steps!.map((s, i) => <Txt key={i} t="meta" style={{ fontSize: 12, maxWidth: `${100 / steps!.length}%`, textAlign: i === 0 ? 'left' : i === last ? 'right' : 'center' }}>{s}</Txt>)}
          </div>
        </>
      ) : null}
      {!slider && n ? (
        <div style={{ display: 'flex', gap: 8 }}>
          {options!.slice(0, n).map((o, i) => {
            const on = i === selected ? pick : 0;
            return (
              <div key={i} style={{
                position: 'relative', flex: '1 1 0', minWidth: 0, borderRadius: 10, backgroundColor: on > 0 ? C.selected : C.subtle, padding: 6,
                boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 6,
                boxShadow: on > 0 ? `inset 0 0 0 ${2 * on}px ${C.active}` : undefined,
                transform: i === selected ? `scale(${1 - 0.05 * tap})` : undefined,
              }}>
                <div style={{ height: 34, borderRadius: 6, backgroundColor: o.colour ?? C.subtlest, boxShadow: 'inset 0 0 0 1px rgba(0,27,65,0.12)' }} />
                <Txt t="label" style={{ color: on > 0.5 ? C.active : C.ink, textAlign: 'center' }}>{o.label}</Txt>
                {i === selected ? (
                  <div style={{
                    position: 'absolute', right: -6, top: -6, width: 20, height: 20, borderRadius: 999, backgroundColor: C.active,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on})`,
                  }}><Glyph name="check" size={11} colour={C.base} /></div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
      {note || action ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <div style={{ flex: '1 1 auto', display: 'flex', minWidth: 0, opacity: note ? beat(0.56, 0.62) : 0 }}>{note ? <Tag label={note} tone="success" dot /> : null}</div>
          {action ? <Button label={action} small press={press} room={(width - 2 * PAD) * 0.6} /> : null}
        </div>
      ) : null}
    </HlCard>
  );
}
/** Its box as drawn: the label row 16, the title 21 (6 closer under a label), the slider 22 and its labels 18 (6
 *  closer), or the choices 68, the note / action row (a button 32, a tag 24), 12 apart, padded 20. */
ControlCard.box = (p: ControlCardProps) => {
  const slider = !!p.steps && p.steps.length >= 2;
  const options = !slider && (p.options?.length ?? 0) > 0;
  const height = 2 * PAD + (p.label ? 16 + 12 : 0) + 21 - (p.label ? 6 : 0) + (slider ? 12 + 22 + 12 + 18 - 6 : 0)
    + (options ? 12 + 68 : 0) + (p.note || p.action ? 12 + (p.action ? 32 : 24) : 0);
  return { width: p.width ?? 320, height };
};

// ------------------------------------------------------------------------------------------------------- DomainCard

export type DomainCardProps = { domain: string; tag: string; price: string; note?: string; action: string; width?: number };

export function DomainCard({ domain, tag, price, note, action, width = 320 }: DomainCardProps) {
  const beat = useBeat();
  const press = usePress(0.62);
  const t = beat(0.38, 0.5, POP);
  return (
    <HlCard width={width} gap={12}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <Avatar glyph="globe" size={40} />
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: '1 1 auto' }}>
          <FitLine t="title" box={{ flex: 'none' }} style={{ fontSize: 18, lineHeight: '23px' }}>{domain}</FitLine>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
            <Txt t="strong" style={{ flexShrink: 0, maxWidth: '50%' }}>{price}</Txt>
            {note ? <Txt t="meta" style={{ fontSize: 12 }}>{note}</Txt> : null}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, minWidth: 0 }}>
        <div style={{ display: 'flex', flexShrink: 1, minWidth: 0, ...pop(t) }}><Tag label={tag} tone="success" dot size="m" /></div>
        <Button label={action} glyph="cart" small press={press} room={(width - 2 * PAD) * 0.62} />
      </div>
    </HlCard>
  );
}
/** Its box as drawn: the domain's row 43 (the domain 23 over the price 20), the tag and action row 32, 12 apart. */
DomainCard.box = (p: DomainCardProps) => ({ width: p.width ?? 320, height: 2 * PAD + 43 + 12 + 32 });
