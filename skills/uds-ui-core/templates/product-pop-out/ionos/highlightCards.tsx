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
 */
import type { ReactNode } from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { StatusPill } from './StatusPill';
import { BadgeSlot } from './parts';
import { AiIcon, AI_SVG, type AiIconName } from '../promptWindow.icons';
import { AI_GLOW, Avatar, Button, C, FLOAT_SHADOW, Glyph, MOVE, POP, Tag, Txt, useBeat, usePress } from './layoutKit';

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

function Head({ disc, title, line, end }: { disc: ReactNode; title: string; line?: string; end?: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
      {disc}
      <div style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minWidth: 0 }}>
        <Txt t="title">{title}</Txt>
        {line ? <Txt t="meta">{line}</Txt> : null}
      </div>
      {end}
    </div>
  );
}

const rise = (t: number, px = 8) => ({ opacity: t, transform: `translateY(${(1 - t) * px}px)` });
const pop = (t: number) => ({ opacity: Math.min(1, t * 1.5), transform: `scale(${0.85 + 0.15 * t})`, transformOrigin: 'left center' });

// ------------------------------------------------------------------------------------------------------- AiSuggestion

export type AiSuggestionProps = { label: string; title: string; text: string; action: string; width?: number; badgeSrc?: string };

export function AiSuggestion({ label, title, text, action, width = 340, badgeSrc }: AiSuggestionProps) {
  const beat = useBeat();
  const press = usePress(0.62);
  return (
    <HlCard ai width={width} {...(badgeSrc ? { badgeSrc } : {})}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
        <AiIcon svg={AI_SVG['filled-sparkles']} size={18} />
        <Txt t="label" style={{ color: C.aiText }}>{label}</Txt>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: -4, ...rise(beat(0.4, 0.52)) }}>
        <Txt t="headline" lines={2} room={width - 40}>{title}</Txt>
        <Txt t="body" lines={3} room={width - 40}>{text}</Txt>
      </div>
      <div style={{ display: 'flex', minWidth: 0 }}><Button label={action} kind="ai" glyph={AI_SVG['filled-sparkles']} press={press} /></div>
    </HlCard>
  );
}

// ------------------------------------------------------------------------------------------------------- IncomingCall

export type IncomingCallProps = { who: string; number: string; take: string; result: string; subtitle: string; width?: number; badgeSrc?: string };

export function IncomingCall({ who, number, take, result, subtitle, width = 330, badgeSrc }: IncomingCallProps) {
  const beat = useBeat();
  const press = usePress(0.4);
  const done = beat(0.5, 0.62);
  return (
    <HlCard ai width={width} {...(badgeSrc ? { badgeSrc } : {})}>
      <Head disc={<Avatar name={who} size={44} />} title={who} line={number}
        end={<div style={{ width: 36, height: 36, borderRadius: 999, backgroundColor: C.successFill, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Glyph name="phone" size={18} colour={C.success} /></div>} />
      <div style={{ position: 'relative', height: 54 }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', opacity: 1 - done, minWidth: 0 }}>
          <Button label={take} kind="ai" glyph={AI_SVG['filled-ai-phone']} press={press} />
        </div>
        <div style={{
          position: 'absolute', left: 0, right: 0, top: 0, height: 54, boxSizing: 'border-box', borderRadius: 12,
          backgroundColor: C.successFill, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', ...rise(done),
        }}>
          <Glyph name="task" size={22} colour={C.success} />
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <Txt t="strong" style={{ fontSize: 15 }}>{result}</Txt>
            <Txt t="meta" style={{ color: C.sub }}>{subtitle}</Txt>
          </div>
        </div>
      </div>
    </HlCard>
  );
}

// ------------------------------------------------------------------------------------------------------- StatusCard

export type StatusCardProps = {
  title: string; line?: string; glyph?: string; ai?: boolean;
  rows?: { glyph?: string; text: string; value?: string }[];
  check?: boolean;
  pill: string;
  width?: number; badgeSrc?: string;
};

export function StatusCard({ title, line, glyph, ai = false, rows = [], check = false, pill, width = 330, badgeSrc }: StatusCardProps) {
  const beat = useBeat();
  const land = beat(0.62, 0.72, POP);
  const disc = ai ? <AiDisc glyph={glyph} /> : glyph ? <Avatar glyph={glyph} size={40} /> : <Avatar name={title} size={44} />;
  const shown = rows.slice(0, 4);
  return (
    <HlCard ai={ai} width={width} {...(badgeSrc ? { badgeSrc } : {})}>
      <Head disc={disc} title={title} line={line} />
      {shown.length && check ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {shown.map((r, i) => {
            const t = beat(0.42 + i * 0.07, 0.48 + i * 0.07, POP);
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <div style={{ width: 24, height: 24, borderRadius: 999, backgroundColor: t > 0 ? C.success : C.subtle, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.8 + 0.2 * t})` }}>
                  {t > 0 ? <Glyph name="check" size={13} colour={C.base} /> : null}
                </div>
                <Txt t="body" style={{ color: C.ink, flex: '1 1 auto' }}>{r.text}</Txt>
                {r.value ? <Txt t="strong" style={{ flexShrink: 0, maxWidth: '45%' }}>{r.value}</Txt> : null}
              </div>
            );
          })}
        </div>
      ) : shown.length ? (
        <div style={{ borderRadius: 12, backgroundColor: C.subtle, padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {shown.map((r, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, ...rise(beat(0.42 + i * 0.06, 0.54 + i * 0.06)) }}>
              {r.glyph ? <Glyph name={r.glyph} size={16} colour={C.accent} /> : null}
              <Txt t={i === 0 ? 'strong' : 'body'} style={{ flex: '1 1 auto', color: i === 0 ? C.ink : C.sub }}>{r.text}</Txt>
              {r.value ? <Txt t="strong" style={{ flexShrink: 0, maxWidth: '45%' }}>{r.value}</Txt> : null}
            </div>
          ))}
        </div>
      ) : null}
      <div style={{ display: 'flex', minWidth: 0, ...pop(land) }}><StatusPill tone="success" size="l" label={pill} /></div>
    </HlCard>
  );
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
          <Txt t="label">{label}</Txt>
        </div>
      ) : null}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0, marginTop: label ? -6 : 0 }}>
        <Txt t="title" style={{ flex: '1 1 auto' }}>{title}</Txt>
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
          {action ? <Button label={action} small press={press} /> : null}
        </div>
      ) : null}
    </HlCard>
  );
}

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
          <Txt t="title" style={{ fontSize: 18, lineHeight: '23px' }}>{domain}</Txt>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
            <Txt t="strong" style={{ flexShrink: 0, maxWidth: '50%' }}>{price}</Txt>
            {note ? <Txt t="meta" style={{ fontSize: 12 }}>{note}</Txt> : null}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, minWidth: 0 }}>
        <div style={{ display: 'flex', flexShrink: 1, minWidth: 0, ...pop(t) }}><Tag label={tag} tone="success" dot size="m" /></div>
        <Button label={action} glyph="cart" small press={press} />
      </div>
    </HlCard>
  );
}
