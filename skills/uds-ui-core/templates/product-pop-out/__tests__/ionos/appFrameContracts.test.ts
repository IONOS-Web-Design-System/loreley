import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import type { ReactNode } from 'react';
import type { ConversationProps } from '../../ionos/Conversation';
import type { MasterDetailProps } from '../../ionos/MasterDetail';
import type { SetupProps } from '../../ionos/Setup';
import type { EditorProps } from '../../ionos/Editor';
import type { CalendarProps } from '../../ionos/Calendar';
import type { ConsoleProps } from '../../ionos/Console';
import type { DashboardProps } from '../../ionos/Dashboard';
import type { DomainSearchProps } from '../../ionos/DomainSearch';
import type { MobilePageProps, MobileSiteProps } from '../../ionos/MobileSite';
import type { ShellPageProps } from '../../ionos/ContainerShell';
import type { SiteHeroProps } from '../../ionos/siteLayouts';
import type {
  AiSuggestionProps, ControlCardProps, DomainCardProps, IncomingCallProps, StatusCardProps,
} from '../../ionos/highlightCards';
import type { CompactFrameProps } from '../../ionos/compactFrame';

// Task 6c: the README's props contracts are what task 6d quotes into the rule, so they must say exactly what the
// components take. Two halves: `spec<P>()` is checked by tsc (`npm run typecheck`) against each component's exported
// props type, every key and whether it is optional; the test below parses the README's contracts block and compares it
// with the specs. A prop added, removed or made optional on one side and not the other fails one of the two.

type OptionalKeys<T> = { [K in keyof T]-?: {} extends Pick<T, K> ? K : never }[keyof T];
type Spec<P> = { [K in keyof Required<P>]: K extends OptionalKeys<P> ? 'optional' : 'required' };
const spec = <P,>(s: Spec<P>): Record<string, 'optional' | 'required'> => s as Record<string, 'optional' | 'required'>;
// a compile-time guard that `Spec` really demands every key (a typo'd or missing key is a TS error)
const _check: Spec<{ a: string; b?: number; c: ReactNode }> = { a: 'required', b: 'optional', c: 'required' };
void _check;

export const SPECS: Record<string, Record<string, 'optional' | 'required'>> = {
  Conversation: spec<ConversationProps>({
    product: 'required', width: 'required', height: 'required', title: 'required', subtitle: 'optional', glyph: 'optional',
    status: 'optional', messages: 'required', input: 'optional', result: 'optional',
  }),
  MasterDetail: spec<MasterDetailProps>({
    product: 'required', width: 'required', height: 'required', rows: 'required', selected: 'optional', detail: 'required',
    facts: 'optional', activity: 'optional',
  }),
  Setup: spec<SetupProps>({
    product: 'required', width: 'required', height: 'required', steps: 'required', step: 'optional', title: 'required',
    text: 'optional', options: 'optional', selected: 'optional', fields: 'optional', action: 'optional',
  }),
  Editor: spec<EditorProps>({
    product: 'required', width: 'required', height: 'required', sections: 'required', selected: 'optional', publish: 'optional',
    site: 'required', services: 'optional', theme: 'optional', code: 'optional',
  }),
  Calendar: spec<CalendarProps>({
    product: 'required', width: 'required', height: 'required', title: 'required', days: 'required', today: 'optional',
    hours: 'required', events: 'required', booked: 'optional',
  }),
  Console: spec<ConsoleProps>({
    width: 'required', height: 'required', title: 'required', line: 'optional', status: 'optional', metrics: 'required',
    chart: 'required', nodes: 'optional', rail: 'optional',
  }),
  Dashboard: spec<DashboardProps>({
    product: 'required', width: 'required', height: 'required', frame: 'optional', title: 'required', period: 'optional',
    kpis: 'required', chart: 'required', list: 'optional',
  }),
  DomainSearch: spec<DomainSearchProps>({
    width: 'required', height: 'required', query: 'required', action: 'optional', pick: 'required', results: 'required',
    tags: 'required', ai: 'optional',
  }),
  ShellPage: spec<ShellPageProps>({ children: 'required' }),
  SiteHero: spec<SiteHeroProps>({
    name: 'required', headline: 'required', cta: 'optional', photo: 'optional', links: 'optional', text: 'optional',
    services: 'optional',
  }),
  MobilePage: spec<MobilePageProps>({ width: 'required', pill: 'optional', children: 'required' }),
  MobileSite: spec<MobileSiteProps>({
    name: 'required', headline: 'required', text: 'optional', cta: 'required', section: 'optional', photo: 'optional',
  }),
  AiSuggestion: spec<AiSuggestionProps>({
    label: 'required', title: 'required', text: 'required', action: 'required', width: 'optional', badgeSrc: 'optional',
  }),
  IncomingCall: spec<IncomingCallProps>({
    who: 'required', number: 'required', take: 'required', result: 'required', subtitle: 'required', width: 'optional',
    badgeSrc: 'optional',
  }),
  StatusCard: spec<StatusCardProps>({
    title: 'required', line: 'optional', glyph: 'optional', ai: 'optional', rows: 'optional', check: 'optional',
    pill: 'required', width: 'optional', badgeSrc: 'optional',
  }),
  ControlCard: spec<ControlCardProps>({
    title: 'required', label: 'optional', steps: 'optional', from: 'optional', to: 'optional', options: 'optional',
    selected: 'optional', note: 'optional', action: 'optional', width: 'optional',
  }),
  DomainCard: spec<DomainCardProps>({
    domain: 'required', tag: 'required', price: 'required', note: 'optional', action: 'required', width: 'optional',
  }),
  CompactFrame: spec<CompactFrameProps>({
    size: 'optional', corner: 'optional', highlight: 'optional', children: 'required',
  }),
};

/**
 * Every JSX opening tag in `src` with its attribute names (`name?` = optional), comments stripped; an attribute value
 * (a string, or a `{…}` expression with nested tags) is skipped whole. A tag that is not self-closing has `children`.
 */
export function contractTags(src: string): { name: string; props: string[] }[] {
  const out: { name: string; props: string[] }[] = [];
  const code = src.split('\n').map((l) => l.replace(/(^|\s)\/\/.*$/, '$1')).join('\n');
  for (let i = code.indexOf('<'); i >= 0; i = code.indexOf('<', i + 1)) {
    const m = /^<([A-Z]\w*)/.exec(code.slice(i));
    if (!m) continue;
    const props: string[] = [];
    let j = i + m[0].length;
    let depth = 0;
    let quote = '';
    let word = '';
    let selfClosing = false;
    const flush = () => { if (word) props.push(word); word = ''; };
    for (; j < code.length; j += 1) {
      const c = code[j]!;
      if (quote) { if (c === quote) quote = ''; continue; }
      if (c === '"' || c === "'") { if (depth === 0) flush(); quote = c; continue; }
      if (c === '{') { if (depth === 0) flush(); depth += 1; continue; }
      if (c === '}') { depth -= 1; continue; }
      if (depth > 0) continue;
      if (c === '>') { flush(); selfClosing = code[j - 1] === '/'; break; }
      if (/[\w?]/.test(c)) word += c;
      else flush();
    }
    const names = props.filter((p) => /^[a-zA-Z]\w*\??$/.test(p));
    out.push({ name: m[1]!, props: selfClosing ? names : [...names, 'children'] });
  }
  return out;
}

const README = readFileSync(new URL('../../ionos/README.md', import.meta.url), 'utf8');

describe('the README states each app-frame component\'s props contract exactly (Task 6c)', () => {
  const start = README.indexOf('<!-- app-frame contracts -->');
  const block = start < 0 ? '' : README.slice(start, README.indexOf('```\n', README.indexOf('```tsx', start) + 6));
  const tags = contractTags(block);

  it('has the contracts block', () => {
    expect(start).toBeGreaterThan(0);
    expect(tags.length).toBeGreaterThanOrEqual(Object.keys(SPECS).length);
  });

  for (const [name, s] of Object.entries(SPECS)) {
    it(`${name}: the README names every prop, marks the optional ones with ?, and names nothing else`, () => {
      const defs = tags.filter((t) => t.name === name);
      expect(defs, `${name} is defined once`).toHaveLength(1);
      const want = Object.entries(s).map(([k, v]) => (k === 'children' ? k : v === 'optional' ? `${k}?` : k)).sort();
      expect([...defs[0]!.props].sort()).toEqual(want);
    });
  }

  it('the parser reads a gallery contract the way it is written', () => {
    expect(contractTags(`<Dashboard product width height frame?="app" | "shell" title="Übersicht"
      kpis={[{ label: 'Neue Anfragen', value: '128', delta?: '+12 %' }]}   // 2–4 tiles
    />`)).toEqual([{ name: 'Dashboard', props: ['product', 'width', 'height', 'frame?', 'title', 'kpis'] }]);
    expect(contractTags('<MobilePage width={200} pill?="x">\n  <MobileSite name cta />\n</MobilePage>')).toEqual([
      { name: 'MobilePage', props: ['width', 'pill?', 'children'] }, { name: 'MobileSite', props: ['name', 'cta'] }]);
  });
});
