/**
 * Task 6g: every text slot of the app-frame layouts and highlight cards, as a scene that puts a given text into that
 * slot (the rest of the scene keeps the gallery's words), and German sample texts of a given length. The budgets
 * (`BUDGETS`, quoted in the README's contracts block) were measured with these: the longest length at which every sample
 * shows whole in Chromium, in the layout's S window on 1280×549 and its M window on 1280×720 (a card at its default
 * width). `appFramesBudget.test.ts` holds each slot to its budget.
 */
import type { ReactElement } from 'react';
import { Conversation } from '../../ionos/Conversation';
import { MasterDetail } from '../../ionos/MasterDetail';
import { Setup } from '../../ionos/Setup';
import { Editor } from '../../ionos/Editor';
import { Calendar } from '../../ionos/Calendar';
import { Console } from '../../ionos/Console';
import { Dashboard } from '../../ionos/Dashboard';
import { DomainSearch } from '../../ionos/DomainSearch';
import { MobilePage, MobileSite } from '../../ionos/MobileSite';
import { ContainerShell, ShellPage } from '../../ionos/ContainerShell';
import { CompactFrame } from '../../ionos/compactFrame';
import { AiSuggestion, ControlCard, DomainCard, IncomingCall, StatusCard } from '../../ionos/highlightCards';
import {
  CAL_851E0F5F, CONSOLE, CONV_3CFEE1FE, DASH, DOMAIN, DOMAIN_AI, EDITOR_4E85927E, EDITOR_CODE, MD_5A815001, MOBILE, SETUP_A1E15E07,
  SETUP_B92D2301, SITE,
} from './appFrameCases';

export type Pool = 'name' | 'phrase' | 'word' | 'short' | 'value' | 'domain' | 'code';
/** A slot: a layout (drawn in a window `w` × `h`) or a card (`w`, `h` ignored) with `text` in the slot. */
/** Task 7: the customer site's slots also take the hero `photo` (both pages), for the photo variant's check. */
export type Slot = { id: string; pool: Pool; scene: (text: string, w: number, h: number, photo?: string) => ReactElement };

const set = <T,>(a: T[], i: number, v: T) => a.map((x, k) => (k === i ? v : x));

/** The customer's site as it ships: ShellPage in the shell, MobilePage (with its pill) as the highlight at the frame's
 *  bottom-right corner, its width the layouts rule's (178 under 600 px high, else 200). `w` is the window's width: the S
 *  window (486) on 1280×549, the M window (602) on 1280×720. */
function site(w: number, page: Partial<typeof SITE> & { text?: string }, mobile: Partial<typeof MOBILE> = {}, photo?: string): ReactElement {
  const small = w < 540;
  const width = small ? 178 : 200;
  return (
    <CompactFrame size={small ? 'S' : 'M'} corner="bottom-right" highlight={{ width: 0, height: 0, inside: small ? 0.7 : 0.62, node: (
      <MobilePage width={width} pill="Automatisch mobiloptimiert"><MobileSite {...MOBILE} {...mobile} {...(photo ? { photo } : {})} /></MobilePage>) }}>
      {(ww, hh) => <ContainerShell width={ww} height={hh} railIcons={['layout', 'pen', 'image', 'color-palette']} areas={[<ShellPage {...SITE} {...page} {...(photo ? { photo } : {})} />]} />}
    </CompactFrame>
  );
}

export const SLOTS: Slot[] = [
  // Conversation
  { id: 'Conversation.title', pool: 'name', scene: (t, w, h) => <Conversation {...CONV_3CFEE1FE} width={w} height={h} title={t} /> },
  { id: 'Conversation.subtitle', pool: 'phrase', scene: (t, w, h) => <Conversation {...CONV_3CFEE1FE} width={w} height={h} subtitle={t} /> },
  { id: 'Conversation.status', pool: 'phrase', scene: (t, w, h) => <Conversation {...CONV_3CFEE1FE} width={w} height={h} status={t} /> },
  { id: 'Conversation.messages[].text', pool: 'phrase', scene: (t, w, h) => <Conversation {...CONV_3CFEE1FE} width={w} height={h} messages={[{ from: 'them', text: 'Kann ich es am Montag abholen?' }, { from: 'ai', text: t }]} /> },
  { id: 'Conversation.input', pool: 'phrase', scene: (t, w, h) => <Conversation {...CONV_3CFEE1FE} width={w} height={h} input={t} messages={CONV_3CFEE1FE.messages.slice(2)} /> },
  // MasterDetail
  { id: 'MasterDetail.rows[].title', pool: 'name', scene: (t, w, h) => <MasterDetail {...MD_5A815001} width={w} height={h} rows={set(MD_5A815001.rows, 1, { ...MD_5A815001.rows[1]!, title: t })} /> },
  { id: 'MasterDetail.rows[].line', pool: 'phrase', scene: (t, w, h) => <MasterDetail {...MD_5A815001} width={w} height={h} rows={set(MD_5A815001.rows, 1, { ...MD_5A815001.rows[1]!, line: t })} /> },
  { id: 'MasterDetail.rows[].meta', pool: 'short', scene: (t, w, h) => <MasterDetail {...MD_5A815001} width={w} height={h} rows={set(MD_5A815001.rows, 1, { ...MD_5A815001.rows[1]!, meta: t })} /> },
  { id: 'MasterDetail.detail.title', pool: 'name', scene: (t, w, h) => <MasterDetail {...MD_5A815001} width={w} height={h} detail={{ ...MD_5A815001.detail, title: t }} /> },
  { id: 'MasterDetail.detail.subtitle', pool: 'phrase', scene: (t, w, h) => <MasterDetail {...MD_5A815001} width={w} height={h} detail={{ ...MD_5A815001.detail, subtitle: t }} /> },
  { id: 'MasterDetail.detail.status', pool: 'phrase', scene: (t, w, h) => <MasterDetail {...MD_5A815001} width={w} height={h} detail={{ ...MD_5A815001.detail, status: t }} /> },
  { id: 'MasterDetail.facts[][0]', pool: 'phrase', scene: (t, w, h) => <MasterDetail {...MD_5A815001} width={w} height={h} facts={set(MD_5A815001.facts!, 0, [t, '4.800 €'])} /> },
  { id: 'MasterDetail.facts[][1]', pool: 'value', scene: (t, w, h) => <MasterDetail {...MD_5A815001} width={w} height={h} facts={set(MD_5A815001.facts!, 0, ['Wert', t])} /> },
  { id: 'MasterDetail.activity[].text', pool: 'phrase', scene: (t, w, h) => <MasterDetail {...MD_5A815001} width={w} height={h} activity={set(MD_5A815001.activity!, 0, { glyph: 'mail', text: t, time: '9. Dez.' })} /> },
  { id: 'MasterDetail.activity[].time', pool: 'short', scene: (t, w, h) => <MasterDetail {...MD_5A815001} width={w} height={h} activity={set(MD_5A815001.activity!, 0, { glyph: 'mail', text: 'Angebot gesendet', time: t })} /> },
  // Setup
  { id: 'Setup.steps[]', pool: 'word', scene: (t, w, h) => <Setup {...SETUP_B92D2301} width={w} height={h} steps={['Branche', t, 'Fertig']} /> },
  { id: 'Setup.title', pool: 'phrase', scene: (t, w, h) => <Setup {...SETUP_B92D2301} width={w} height={h} title={t} /> },
  { id: 'Setup.text', pool: 'phrase', scene: (t, w, h) => <Setup {...SETUP_B92D2301} width={w} height={h} text={t} /> },
  { id: 'Setup.options[].label', pool: 'phrase', scene: (t, w, h) => <Setup {...SETUP_B92D2301} width={w} height={h} options={set(SETUP_B92D2301.options!, 1, { label: t, glyph: 'chat' })} /> },
  { id: 'Setup.options[].meta', pool: 'phrase', scene: (t, w, h) => <Setup {...SETUP_B92D2301} width={w} height={h} options={set(SETUP_B92D2301.options!, 1, { label: 'Beratung', meta: t, glyph: 'chat' })} /> },
  { id: 'Setup.fields[][0]', pool: 'phrase', scene: (t, w, h) => <Setup {...SETUP_A1E15E07} width={w} height={h} fields={[[t, 'Holzwerk Maier'], ['Branche', 'Handwerk']]} /> },
  { id: 'Setup.fields[][1]', pool: 'phrase', scene: (t, w, h) => <Setup {...SETUP_A1E15E07} width={w} height={h} fields={[['Firmenname', t], ['Branche', 'Handwerk']]} /> },
  { id: 'Setup.action', pool: 'phrase', scene: (t, w, h) => <Setup {...SETUP_B92D2301} width={w} height={h} action={t} /> },
  // Editor
  { id: 'Editor.sections[]', pool: 'word', scene: (t, w, h) => <Editor {...EDITOR_4E85927E} width={w} height={h} sections={['Header', t, 'Projekte', 'Kontakt']} /> },
  { id: 'Editor.publish', pool: 'word', scene: (t, w, h) => <Editor {...EDITOR_4E85927E} width={w} height={h} publish={t} /> },
  { id: 'Editor.site.name', pool: 'name', scene: (t, w, h) => <Editor {...EDITOR_4E85927E} width={w} height={h} site={{ ...EDITOR_4E85927E.site, name: t }} /> },
  { id: 'Editor.site.headline', pool: 'phrase', scene: (t, w, h) => <Editor {...EDITOR_4E85927E} width={w} height={h} site={{ ...EDITOR_4E85927E.site, headline: t }} /> },
  { id: 'Editor.site.text', pool: 'phrase', scene: (t, w, h) => <Editor {...EDITOR_4E85927E} width={w} height={h} site={{ ...EDITOR_4E85927E.site, text: t }} /> },
  { id: 'Editor.site.cta', pool: 'phrase', scene: (t, w, h) => <Editor {...EDITOR_4E85927E} width={w} height={h} site={{ ...EDITOR_4E85927E.site, cta: t }} /> },
  { id: 'Editor.services[].label', pool: 'word', scene: (t, w, h) => <Editor {...EDITOR_4E85927E} width={w} height={h} services={set(EDITOR_4E85927E.services!, 1, { label: t, glyph: 'layout' })} /> },
  { id: 'Editor.code[]', pool: 'code', scene: (t, w, h) => <Editor {...EDITOR_CODE} width={w} height={h} code={set(EDITOR_CODE.code!, 2, t)} /> },
  // Calendar
  { id: 'Calendar.title', pool: 'phrase', scene: (t, w, h) => <Calendar {...CAL_851E0F5F} width={w} height={h} title={t} /> },
  { id: 'Calendar.days[]', pool: 'short', scene: (t, w, h) => <Calendar {...CAL_851E0F5F} width={w} height={h} days={set(CAL_851E0F5F.days, 2, t)} /> },
  { id: 'Calendar.events[].title', pool: 'name', scene: (t, w, h) => <Calendar {...CAL_851E0F5F} width={w} height={h} events={set(CAL_851E0F5F.events, 2, { ...CAL_851E0F5F.events[2]!, title: t })} /> },
  { id: 'Calendar.events[].meta', pool: 'phrase', scene: (t, w, h) => <Calendar {...CAL_851E0F5F} width={w} height={h} events={set(CAL_851E0F5F.events, 2, { ...CAL_851E0F5F.events[2]!, meta: t })} /> },
  // Console
  { id: 'Console.title', pool: 'phrase', scene: (t, w, h) => <Console {...CONSOLE} width={w} height={h} title={t} /> },
  { id: 'Console.line', pool: 'phrase', scene: (t, w, h) => <Console {...CONSOLE} width={w} height={h} line={t} /> },
  { id: 'Console.status', pool: 'phrase', scene: (t, w, h) => <Console {...CONSOLE} width={w} height={h} status={t} /> },
  { id: 'Console.metrics[][0]', pool: 'phrase', scene: (t, w, h) => <Console {...CONSOLE} width={w} height={h} metrics={set(CONSOLE.metrics, 1, [t, '8 GB'])} /> },
  { id: 'Console.metrics[][1]', pool: 'value', scene: (t, w, h) => <Console {...CONSOLE} width={w} height={h} metrics={set(CONSOLE.metrics, 1, ['RAM', t])} /> },
  { id: 'Console.chart.label', pool: 'phrase', scene: (t, w, h) => <Console {...CONSOLE} width={w} height={h} chart={{ ...CONSOLE.chart, label: t }} /> },
  { id: 'Console.chart.note', pool: 'short', scene: (t, w, h) => <Console {...CONSOLE} width={w} height={h} chart={{ ...CONSOLE.chart, note: t }} /> },
  { id: 'Console.nodes[].name', pool: 'domain', scene: (t, w, h) => <Console {...CONSOLE} width={w} height={h} nodes={[{ name: t, meta: '10.0.0.4', status: 'Läuft' }]} /> },
  { id: 'Console.nodes[].meta', pool: 'phrase', scene: (t, w, h) => <Console {...CONSOLE} width={w} height={h} nodes={[{ name: 'web-01', meta: t, status: 'Läuft' }]} /> },
  { id: 'Console.nodes[].status', pool: 'word', scene: (t, w, h) => <Console {...CONSOLE} width={w} height={h} nodes={[{ name: 'web-01', meta: '10.0.0.4', status: t }]} /> },
  // Dashboard
  { id: 'Dashboard.title', pool: 'phrase', scene: (t, w, h) => <Dashboard {...DASH} width={w} height={h} title={t} /> },
  { id: 'Dashboard.period', pool: 'phrase', scene: (t, w, h) => <Dashboard {...DASH} width={w} height={h} period={t} /> },
  { id: 'Dashboard.kpis[].label', pool: 'phrase', scene: (t, w, h) => <Dashboard {...DASH} width={w} height={h} kpis={set(DASH.kpis, 1, { ...DASH.kpis[1]!, label: t })} /> },
  { id: 'Dashboard.kpis[].value', pool: 'value', scene: (t, w, h) => <Dashboard {...DASH} width={w} height={h} kpis={set(DASH.kpis, 1, { ...DASH.kpis[1]!, value: t })} /> },
  { id: 'Dashboard.kpis[].delta', pool: 'value', scene: (t, w, h) => <Dashboard {...DASH} width={w} height={h} kpis={set(DASH.kpis, 1, { ...DASH.kpis[1]!, delta: t })} /> },
  { id: 'Dashboard.chart.label', pool: 'phrase', scene: (t, w, h) => <Dashboard {...DASH} width={w} height={h} chart={{ ...DASH.chart, label: t }} /> },
  { id: 'Dashboard.chart.labels[]', pool: 'short', scene: (t, w, h) => <Dashboard {...DASH} width={w} height={h} chart={{ ...DASH.chart, labels: set(DASH.chart.labels!, 3, t) }} /> },
  { id: 'Dashboard.list.rows[][0]', pool: 'name', scene: (t, w, h) => <Dashboard {...DASH} width={w} height={h} list={{ ...DASH.list!, rows: set(DASH.list!.rows, 0, [t, 'Website-Anfrage']) }} /> },
  { id: 'Dashboard.list.rows[][1]', pool: 'phrase', scene: (t, w, h) => <Dashboard {...DASH} width={w} height={h} list={{ ...DASH.list!, rows: set(DASH.list!.rows, 0, ['Lena Vogt', t]) }} /> },
  // DomainSearch
  { id: 'DomainSearch.query', pool: 'domain', scene: (t, w, h) => <DomainSearch {...DOMAIN} width={w} height={h} query={t} /> },
  { id: 'DomainSearch.pick', pool: 'phrase', scene: (t, w, h) => <DomainSearch {...DOMAIN} width={w} height={h} pick={t} /> },
  { id: 'DomainSearch.results[].domain', pool: 'domain', scene: (t, w, h) => <DomainSearch {...DOMAIN} width={w} height={h} results={set(DOMAIN.results, 1, { ...DOMAIN.results[1]!, domain: t })} /> },
  { id: 'DomainSearch.results[0].domain', pool: 'domain', scene: (t, w, h) => <DomainSearch {...DOMAIN} width={w} height={h} results={set(DOMAIN.results, 0, { ...DOMAIN.results[0]!, domain: t })} /> },
  { id: 'DomainSearch.results[].price', pool: 'value', scene: (t, w, h) => <DomainSearch {...DOMAIN} width={w} height={h} results={set(DOMAIN.results, 1, { ...DOMAIN.results[1]!, price: t })} /> },
  { id: 'DomainSearch.results[].note', pool: 'phrase', scene: (t, w, h) => <DomainSearch {...DOMAIN} width={w} height={h} results={set(DOMAIN.results, 1, { ...DOMAIN.results[1]!, note: t })} /> },
  { id: 'DomainSearch.results[0].note', pool: 'phrase', scene: (t, w, h) => <DomainSearch {...DOMAIN} width={w} height={h} results={set(DOMAIN.results, 0, { ...DOMAIN.results[0]!, note: t })} /> },
  { id: 'DomainSearch.tags[]', pool: 'word', scene: (t, w, h) => <DomainSearch {...DOMAIN} width={w} height={h} tags={[t, t]} /> },
  { id: 'DomainSearch.ai.query', pool: 'phrase', scene: (t, w, h) => <DomainSearch {...DOMAIN_AI} width={w} height={h} query={t} /> },
  { id: 'DomainSearch.ai.label', pool: 'phrase', scene: (t, w, h) => <DomainSearch {...DOMAIN_AI} width={w} height={h} ai={{ ...DOMAIN_AI.ai!, label: t }} /> },
  // the customer's site, as it ships (fix round 1): the desktop page in CompactFrame with the mobile page and its pill at
  // the bottom-right corner (the canvas the test sets: 1280×549 for the S window, 1280×720 for M)
  { id: 'ShellPage.name', pool: 'name', scene: (t, w, _h, photo) => site(w, { name: t }, {}, photo) },
  { id: 'ShellPage.headline', pool: 'phrase', scene: (t, w, _h, photo) => site(w, { headline: t }, {}, photo) },
  { id: 'ShellPage.text', pool: 'phrase', scene: (t, w, _h, photo) => site(w, { text: t }, {}, photo) },
  { id: 'ShellPage.cta', pool: 'phrase', scene: (t, w, _h, photo) => site(w, { cta: t }, {}, photo) },
  { id: 'ShellPage.services[]', pool: 'word', scene: (t, w, _h, photo) => site(w, { services: set(SITE.services, 1, t) }, {}, photo) },
  { id: 'MobileSite.name', pool: 'name', scene: (t, w, _h, photo) => site(w, {}, { name: t }, photo) },
  { id: 'MobileSite.headline', pool: 'phrase', scene: (t, w, _h, photo) => site(w, {}, { headline: t }, photo) },
  { id: 'MobileSite.text', pool: 'phrase', scene: (t, w, _h, photo) => site(w, {}, { text: t }, photo) },
  { id: 'MobileSite.cta', pool: 'phrase', scene: (t, w, _h, photo) => site(w, {}, { cta: t }, photo) },
  { id: 'MobileSite.section.items[]', pool: 'word', scene: (t, w, _h, photo) => site(w, {}, { headline: 'Handwerk', section: { title: 'Leistungen', items: [t, 'Möbelbau'] } }, photo) },
  // the cards (their default widths)
  { id: 'AiSuggestion.label', pool: 'phrase', scene: (t) => <AiSuggestion label={t} title="Angebot nachfassen" text="Hannah Schmitt hat seit 9 Tagen nicht geantwortet." action="E-Mail-Entwurf öffnen" /> },
  { id: 'AiSuggestion.title', pool: 'phrase', scene: (t) => <AiSuggestion label="KI-Vorschlag" title={t} text="Hannah Schmitt hat seit 9 Tagen nicht geantwortet." action="E-Mail-Entwurf öffnen" /> },
  { id: 'AiSuggestion.text', pool: 'phrase', scene: (t) => <AiSuggestion label="KI-Vorschlag" title="Angebot nachfassen" text={t} action="E-Mail-Entwurf öffnen" /> },
  { id: 'AiSuggestion.action', pool: 'phrase', scene: (t) => <AiSuggestion label="KI-Vorschlag" title="Angebot nachfassen" text="Kurz." action={t} /> },
  { id: 'IncomingCall.who', pool: 'name', scene: (t) => <IncomingCall who={t} number="Eingehender Anruf · 11:05" take="KI nimmt an" result="Terminanfrage Rezept" subtitle="Notiert für Dr. Weber" /> },
  { id: 'IncomingCall.number', pool: 'phrase', scene: (t) => <IncomingCall who="Laura Fischer" number={t} take="KI nimmt an" result="Terminanfrage Rezept" subtitle="Notiert für Dr. Weber" /> },
  { id: 'IncomingCall.take', pool: 'phrase', scene: (t) => <IncomingCall who="Laura Fischer" number="Anruf · 11:05" take={t} result="Terminanfrage Rezept" subtitle="Notiert für Dr. Weber" /> },
  { id: 'IncomingCall.result', pool: 'phrase', scene: (t) => <IncomingCall who="Laura Fischer" number="Anruf · 11:05" take="KI nimmt an" result={t} subtitle="Notiert für Dr. Weber" /> },
  { id: 'IncomingCall.subtitle', pool: 'phrase', scene: (t) => <IncomingCall who="Laura Fischer" number="Anruf · 11:05" take="KI nimmt an" result="Terminanfrage Rezept" subtitle={t} /> },
  { id: 'StatusCard.title', pool: 'phrase', scene: (t) => <StatusCard title={t} line="Online gebucht" rows={[{ glyph: 'calendar', text: 'Di., 15. Dez. · 10:00' }]} pill="Bestätigt" /> },
  { id: 'StatusCard.line', pool: 'phrase', scene: (t) => <StatusCard title="Tobias Richter" line={t} rows={[{ glyph: 'calendar', text: 'Di., 15. Dez. · 10:00' }]} pill="Bestätigt" /> },
  { id: 'StatusCard.rows[].text', pool: 'phrase', scene: (t) => <StatusCard title="Tobias Richter" rows={[{ glyph: 'calendar', text: t }, { text: t, value: '45 €' }]} pill="Bestätigt" /> },
  { id: 'StatusCard.rows[].value', pool: 'value', scene: (t) => <StatusCard title="Tobias Richter" rows={[{ text: 'Termin', value: t }]} pill="Bestätigt" /> },
  { id: 'StatusCard.pill', pool: 'phrase', scene: (t) => <StatusCard title="Tobias Richter" pill={t} /> },
  { id: 'ControlCard.title', pool: 'phrase', scene: (t) => <ControlCard title={t} steps={['4 GB', '8 GB', '16 GB', '32 GB']} from={1} to={2} note="Ohne Neustart" action="Übernehmen" /> },
  { id: 'ControlCard.label', pool: 'phrase', scene: (t) => <ControlCard label={t} title="Arbeitsspeicher" steps={['4 GB', '8 GB']} /> },
  { id: 'ControlCard.steps[]', pool: 'value', scene: (t) => <ControlCard title="Arbeitsspeicher" steps={['4 GB', t, '16 GB', '32 GB']} from={0} to={1} /> },
  { id: 'ControlCard.options[].label', pool: 'word', scene: (t) => <ControlCard title="Farbschema" options={[{ label: 'Hell' }, { label: t }, { label: 'Nacht' }, { label: 'Holz' }]} selected={1} /> },
  { id: 'ControlCard.note', pool: 'phrase', scene: (t) => <ControlCard title="Arbeitsspeicher" steps={['4 GB', '8 GB']} note={t} action="Übernehmen" /> },
  { id: 'ControlCard.action', pool: 'phrase', scene: (t) => <ControlCard title="Arbeitsspeicher" steps={['4 GB', '8 GB']} note="Ohne Neustart" action={t} /> },
  { id: 'DomainCard.domain', pool: 'domain', scene: (t) => <DomainCard domain={t} tag="Verfügbar" price="Inklusive" note="im Paket Plus" action="In den Warenkorb" /> },
  { id: 'DomainCard.price', pool: 'value', scene: (t) => <DomainCard domain="holzwerk-maier.de" tag="Verfügbar" price={t} action="In den Warenkorb" /> },
  { id: 'DomainCard.note', pool: 'phrase', scene: (t) => <DomainCard domain="holzwerk-maier.de" tag="Verfügbar" price="1 €" note={t} action="In den Warenkorb" /> },
  { id: 'DomainCard.tag', pool: 'word', scene: (t) => <DomainCard domain="holzwerk-maier.de" tag={t} price="1 €" action="In den Warenkorb" /> },
  { id: 'DomainCard.action', pool: 'phrase', scene: (t) => <DomainCard domain="holzwerk-maier.de" tag="Verfügbar" price="1 €" action={t} /> },
];

/** The words the samples are built from: real German UI copy, long compounds among them. */
const POOLS: Record<Pool, string[]> = {
  name: ['Hannah', 'Schmitt', 'Maximilian', 'Weber', 'Ömer', 'Kaya', 'Katharina', 'Hoffmann', 'Wolfgang', 'Müller', 'Friederike', 'Wagner', 'Lena', 'Braun', 'Mehmet', 'Özdemir', 'Jürgen', 'Schäfer', 'Dr.', 'Holzwerk', 'Maier', 'GmbH'],
  phrase: ['Angebot', 'Beratung', 'Rückruf', 'Termin', 'Erstgespräch', 'zu', 'Projektumfang', 'Website-Relaunch', 'Rechnung', 'bezahlt', 'Wartungsvertrag',
    'online', 'gebucht', 'für', 'Ihren', 'Server', 'in', 'Frankfurt', 'Verfügbarkeit', 'Rechenzentrumsstandort', 'Datenschutzgrundverordnung', 'geprüft',
    'Kundenzufriedenheit', 'Lieferadresse', 'geändert', 'bestätigt', 'am', 'Montag', 'und', 'mit', 'Anfrage', 'Kontaktformular', 'Öffnungszeiten', 'Ihre', 'Website'],
  word: ['Leistungen', 'Referenzen', 'Kontakt', 'Verfügbar', 'Vergeben', 'Wartung', 'Veröffentlichen', 'Öffnungszeiten', 'Innenausbau', 'Rechenzentrumsstandort'],
  short: ['Gestern', 'Vor', '7', 'T.', '9.', 'Dez.', 'Mo', '14', '10:24', 'KW', '45', 'Ø', '34', '%'],
  value: ['4.800', '€', '99,98', '%', '12', 'vCPU', '1,50', '€/Monat', '+12', '24', '/', 'GB', '16'],
  domain: ['holzwerk', 'maier', 'zahnarzt', 'freiburg', 'praxis', 'weber', 'cafe', 'aroma', 'rechenzentrum', 'frankfurt'],
  code: ['const', 'deploy', '=', "await", "build('holzwerk-maier',", "{", "region:", "'eu-central',", "cache:", 'true', "});", '//', 'Endpunkte', 'deployen'],
};

/** A seeded shuffle (mulberry32), so a sample is the same on every run. */
function shuffled<T>(a: T[], seed: number): T[] {
  let s = seed >>> 0;
  const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j]!, out[i]!]; }
  return out;
}

/**
 * `count` German texts of exactly `n` characters from the slot's pool: its words in a seeded order joined by spaces (a
 * domain's by hyphens, with `.de`), the last one cut at `n`.
 */
export function samples(pool: Pool, n: number, count = 3): string[] {
  const out: string[] = [];
  for (let k = 0; k < count; k++) {
    const words = shuffled(POOLS[pool], 7 + 31 * k + n);
    const sep = pool === 'domain' ? '-' : ' ';
    const tail = pool === 'domain' ? '.de' : '';
    let s = '';
    for (let i = 0; s.length < n - tail.length; i++) s = s ? `${s}${sep}${words[i % words.length]}` : words[i % words.length]!;
    out.push((s.slice(0, n - tail.length).replace(/[ -]$/, 'e') + tail).slice(0, n));
  }
  return out;
}

/**
 * Each slot's budget in characters, measured 2026-12-21 (chrome-headless-shell 149, the render workspace's fonts) with
 * `samples()`: the longest length at which every sample shows whole at S on 1280×549 and at M on 1280×720 (a card at its
 * default width; the customer's site in its shipped composition, the mobile page and its pill beside it; re-measured in
 * fix round 1), lengths tried 4–24 one by one, then 26–68 in steps of 2; 60 where nothing failed up to 68. Two hugging
 * one-line slots (a status tag, a status pill: they do not shrink) are set to 24, under "Datenschutzgrundverordnung"
 * (26), which they cannot hold. The README's contracts block states them, `appFramesBudget.test.ts` holds both.
 *
 * Task 6l (R50): WHOLE now takes any drawn ellipsis (the text's exact width against its box, not the rounded pixel
 * plus one), and 16 slots drew "…" at their budget on macOS or Linux by up to 1.5 px. Each is at its 85 % floor or does
 * not shrink (a tag, a status, a button without room), so no fit margin moves it; re-measured the same way, each is one
 * or two characters lower. The Console's title keeps 30 (the planner's "titles ≤ 30") by an 80 % floor instead.
 *
 * Task 7b: the Editor's slots are measured in its default `frame="app"`; a website builder ships in `frame="shell"` (R42),
 * whose work area is narrower (280 px against 394 at M). `editorShellTiles.test.ts` holds every Editor page slot there too,
 * in the shipped composition with its card (a wrapped service row drops its glyph discs, R72). Fix round 1, ruling R71:
 * the shell's strict lengths set four of them: `publish` 32 → 24, `site.headline` 44 → 38, `site.text` 60 → 54,
 * `site.cta` 34 → 32.
 */
export const BUDGETS: Record<string, number> = {
  'Conversation.title': 32,
  'Conversation.subtitle': 38,
  'Conversation.status': 19,
  'Conversation.messages[].text': 60,
  'Conversation.input': 60,
  'MasterDetail.rows[].title': 18,
  'MasterDetail.rows[].line': 22,
  'MasterDetail.rows[].meta': 22,
  'MasterDetail.detail.title': 21,
  'MasterDetail.detail.subtitle': 21,
  'MasterDetail.detail.status': 24,
  'MasterDetail.facts[][0]': 12,
  'MasterDetail.facts[][1]': 9,
  'MasterDetail.activity[].text': 24,
  'MasterDetail.activity[].time': 15,
  'Setup.steps[]': 24,
  'Setup.title': 60,
  'Setup.text': 60,
  'Setup.options[].label': 22,
  'Setup.options[].meta': 34,
  'Setup.fields[][0]': 60,
  'Setup.fields[][1]': 60,
  'Setup.action': 38,
  'Editor.sections[]': 13,
  'Editor.publish': 24,
  'Editor.site.name': 24,
  'Editor.site.headline': 38,
  'Editor.site.text': 54,
  'Editor.site.cta': 32,
  'Editor.services[].label': 24,
  'Editor.code[]': 36,
  'Calendar.title': 36,
  'Calendar.days[]': 15,
  'Calendar.events[].title': 18,
  'Calendar.events[].meta': 16,
  'Console.title': 30,
  'Console.line': 36,
  'Console.status': 14,
  'Console.metrics[][0]': 15,
  'Console.metrics[][1]': 9,
  'Console.chart.label': 42,
  'Console.chart.note': 20,
  'Console.nodes[].name': 24,
  'Console.nodes[].meta': 42,
  'Console.nodes[].status': 20,
  'Dashboard.title': 38,
  'Dashboard.period': 24,
  'Dashboard.kpis[].label': 21,
  'Dashboard.kpis[].value': 9,
  'Dashboard.kpis[].delta': 18,
  'Dashboard.chart.label': 54,
  'Dashboard.chart.labels[]': 5,
  'Dashboard.list.rows[][0]': 21,
  'Dashboard.list.rows[][1]': 23,
  'DomainSearch.query': 18,
  'DomainSearch.pick': 19,
  'DomainSearch.results[].domain': 30,
  'DomainSearch.results[0].domain': 24,
  'DomainSearch.results[].price': 10,
  'DomainSearch.results[].note': 23,
  'DomainSearch.results[0].note': 21,
  'DomainSearch.tags[]': 16,
  'DomainSearch.ai.query': 50,
  'DomainSearch.ai.label': 58,
  'ShellPage.name': 28,
  'ShellPage.headline': 58,
  'ShellPage.text': 60,
  'ShellPage.cta': 46,
  'ShellPage.services[]': 24,
  'MobileSite.name': 17,
  'MobileSite.headline': 32,
  'MobileSite.text': 48,
  'MobileSite.cta': 15,
  'MobileSite.section.items[]': 10,
  'AiSuggestion.label': 50,
  'AiSuggestion.title': 54,
  'AiSuggestion.text': 60,
  'AiSuggestion.action': 34,
  'IncomingCall.who': 48,
  'IncomingCall.number': 32,
  'IncomingCall.take': 34,
  'IncomingCall.result': 34,
  'IncomingCall.subtitle': 40,
  'StatusCard.title': 50,
  'StatusCard.line': 40,
  'StatusCard.rows[].text': 36,
  'StatusCard.rows[].value': 16,
  'StatusCard.pill': 24,
  'ControlCard.title': 34,
  'ControlCard.label': 46,
  'ControlCard.steps[]': 11,
  'ControlCard.options[].label': 7,
  'ControlCard.note': 19,
  'ControlCard.action': 16,
  'DomainCard.domain': 30,
  'DomainCard.price': 15,
  'DomainCard.note': 32,
  'DomainCard.tag': 9,
  'DomainCard.action': 19,
};
