/**
 * Task 6c (2026-12-18): the approved app-frame layouts' sample props, the words of the template gallery
 * (`~/pipeline-local/template-gallery/src/app-frames/copy.ts`: the corpus briefs and the planner's `words:`), and the
 * scenes the gallery rendered (each layout at 1280×720 and 1280×549, its highlight at its corner). The tests, the
 * Chromium layout checks and the still renders all read these.
 */
import type { ReactElement } from 'react';
import { Conversation, type ConversationProps, type Message } from '../../ionos/Conversation';
import { MasterDetail, type MasterDetailProps } from '../../ionos/MasterDetail';
import { Setup, type SetupProps } from '../../ionos/Setup';
import { Editor, type EditorProps } from '../../ionos/Editor';
import { Calendar, type CalendarProps } from '../../ionos/Calendar';
import { Console, type ConsoleProps } from '../../ionos/Console';
import { Dashboard, type DashboardProps } from '../../ionos/Dashboard';
import { DomainSearch, type DomainSearchProps } from '../../ionos/DomainSearch';
import { MobilePage, MobileSite, type MobileSiteProps } from '../../ionos/MobileSite';
import { ContainerShell, ShellPage } from '../../ionos/ContainerShell';
import { AiSuggestion, ControlCard, DomainCard, IncomingCall, StatusCard } from '../../ionos/highlightCards';
import type { Corner, FrameSize } from '../../ionos/compactFrame';

type Data<P> = Omit<P, 'width' | 'height'>;

export const CONV_3CFEE1FE: Data<ConversationProps> = {
  product: 'KI-Telefonassistent',
  title: 'Sophie Neumann', subtitle: 'Anruf · Sa., 18:42 · außerhalb der Sprechzeiten', status: 'KI am Telefon',
  messages: [
    { from: 'them', text: 'Guten Abend, ich bräuchte ein neues Rezept für meine Blutdrucktabletten.' },
    { from: 'ai', text: 'Gern, Frau Neumann. Ich gebe Ihre Anfrage an Dr. Weber weiter.' },
    { from: 'them', text: 'Kann ich es am Montag abholen?' },
    { from: 'ai', text: 'Ja, ab Montag um 9 Uhr liegt es für Sie bereit.' },
  ],
};
export const CONV_091B367E: Data<ConversationProps> = {
  product: 'KI-Telefonassistent',
  title: 'Laura Fischer', subtitle: 'Anruf · So., 11:05 · Praxis geschlossen', status: 'KI am Telefon',
  messages: [
    { from: 'ai', text: 'Praxis Dr. Weber, guten Tag! Wie kann ich helfen?' },
    { from: 'them', text: 'Ich hätte gern ein Folgerezept – Ramipril, 5 mg.' },
    { from: 'ai', text: 'Notiert für Dr. Weber. Die Praxis meldet sich morgen früh.' },
  ],
};
export const MD_5A815001: Data<MasterDetailProps> = {
  product: 'AI CRM Manager',
  rows: [
    { title: 'Hannah Schmitt', line: 'Angebot Website-Relaunch', meta: '9. Dez.' },
    { title: 'Markus Brandt', line: 'Rückruf Wartungsvertrag', meta: 'Mo.' },
    { title: 'Elif Yılmaz', line: 'Anfrage über Kontaktformular', meta: 'Fr.' },
    { title: 'Thomas Berger', line: 'Rechnung 2026-118 bezahlt', meta: 'Do.' },
    { title: 'Julia Hoffmann', line: 'Termin bestätigt', meta: 'Mi.' },
    { title: 'Daniel Wolf', line: 'Neuer Kontakt', meta: 'Di.' },
  ],
  selected: 0,
  detail: { title: 'Hannah Schmitt', subtitle: 'Schmitt Gartenbau GmbH · Freiburg', status: 'Angebot offen' },
  facts: [['Angebotswert', '4.800 €'], ['Letzter Kontakt', 'vor 9 Tagen'], ['Phase', 'Verhandlung']],
  activity: [
    { glyph: 'mail', text: 'Angebot Website-Relaunch gesendet', time: '9. Dez.' },
    { glyph: 'phone', text: 'Erstgespräch, 25 Minuten', time: '2. Dez.' },
    { glyph: 'note', text: 'Wünscht Online-Terminbuchung', time: '2. Dez.' },
  ],
};
export const MD_3C68349F: Data<MasterDetailProps> = {
  product: 'AI CRM Manager',
  rows: [
    { title: 'Jan Köhler', line: 'Rückfrage zum Angebot', meta: '10:24' },
    { title: 'Sabine Krüger', line: 'Lieferadresse geändert', meta: '09:51' },
    { title: 'Ali Demir', line: 'Neue Anfrage: Wallbox', meta: '08:17' },
    { title: 'Petra Lang', line: 'Rechnung erhalten', meta: 'Gestern' },
    { title: 'Frank Ziegler', line: 'Termin verschoben', meta: 'Gestern' },
  ],
  selected: 0,
  detail: { title: 'Jan Köhler', subtitle: 'Köhler Elektrotechnik · Kundenakte', status: 'Aktiver Kunde' },
  facts: [['E-Mails', '14'], ['Notizen', '6'], ['Kunde seit', '2021']],
  activity: [
    { glyph: 'mail', text: 'Rückfrage zum Angebot', time: '10:24' },
    { glyph: 'note', text: 'Notiz: Rückruf Do., 10 Uhr', time: '10:31' },
    { glyph: 'user', text: 'Telefonnummer aktualisiert', time: '10:32' },
  ],
};
export const SETUP_B92D2301: Data<SetupProps> = {
  product: 'AI CRM Manager',
  steps: ['Branche', 'Profil', 'Fertig'], step: 0,
  title: 'Wählen Sie Ihre Branche',
  text: 'Der AI CRM Manager richtet sich automatisch für Ihren Alltag ein.',
  options: [
    { label: 'Handwerk', meta: 'Aufträge, Baustellen', glyph: 'home' },
    { label: 'Beratung', meta: 'Mandate, Stunden', glyph: 'chat' },
    { label: 'Gesundheit', meta: 'Patienten, Termine', glyph: 'heart' },
    { label: 'Handel', meta: 'Kunden, Bestellungen', glyph: 'cart' },
  ],
  selected: 0, action: 'Weiter',
};
export const SETUP_A1E15E07: Data<SetupProps> = {
  product: 'AI CRM Manager',
  steps: ['Branche', 'Profil'], step: 1,
  title: 'Ihr Profil',
  text: 'Keine manuelle Konfiguration, keine Schulung, keine Kreditkarte.',
  fields: [['Firmenname', 'Holzwerk Maier'], ['Branche', 'Handwerk']],
  selected: 1, action: 'Loslegen',
};
export const SETUP_HOSTING: Data<SetupProps> = {
  product: 'Webhosting',
  steps: ['Paket', 'Domain', 'Konto'], step: 0,
  title: 'Wählen Sie Ihr Paket',
  text: 'Mit Domain inklusive im ersten Jahr.',
  options: [
    { label: 'Starter', meta: '1 €/Monat · 1 Domain', glyph: 'globe' },
    { label: 'Plus', meta: '4 €/Monat · 2 Domains', glyph: 'server' },
    { label: 'Pro', meta: '8 €/Monat · 5 Domains', glyph: 'bolt' },
  ],
  selected: 1, action: 'Weiter',
};
export const EDITOR_4E85927E: Data<EditorProps> = {
  product: 'MyWebsite Now',
  sections: ['Header', 'Leistungen', 'Projekte', 'Kontakt'], selected: 0, publish: 'Veröffentlichen',
  site: { name: 'Atelier Nord', headline: 'Räume, die zu Ihnen passen', text: 'Innenarchitektur aus Hamburg – persönlich geplant.', cta: 'Projekt anfragen' },
  services: [{ label: 'Wohnen', glyph: 'home' }, { label: 'Gewerbe', glyph: 'layout' }, { label: 'Beratung', glyph: 'chat' }],
  theme: ['#003D8F', '#0B6E4F'],
};
export const EDITOR_CODE: Data<EditorProps> = {
  product: 'Deploy Now',
  sections: ['index.html', 'styles.css', 'deploy.config.js'], selected: 2,
  site: { name: 'holzwerk-maier.de', headline: '' },
  code: [
    '// deploy.config.js',
    'export default {',
    "  project: 'holzwerk-maier',",
    "  branch: 'main',",
    "  build: 'npm run build',",
    "  output: './dist',",
    "  domain: 'holzwerk-maier.de',",
    '};',
  ],
};
export const CAL_851E0F5F: Data<CalendarProps> = {
  product: 'KI CRM-Manager',
  title: 'Dezember 2026', days: ['Mo 14', 'Di 15', 'Mi 16', 'Do 17', 'Fr 18'], today: 1, hours: [9, 14],
  events: [
    { day: 0, from: 9, to: 10, title: 'Anna Weiß', meta: 'Erstgespräch' },
    { day: 0, from: 11.5, to: 12.5, title: 'Team-Meeting', meta: 'Raum 2' },
    { day: 1, from: 10, to: 11, title: 'Tobias Richter', meta: 'Beratungstermin' },
    { day: 1, from: 12.5, to: 13.5, title: 'Lena Vogt', meta: 'Angebot' },
    { day: 2, from: 9.5, to: 10.5, title: 'Mehmet Aydın', meta: 'Angebot' },
    { day: 2, from: 12, to: 13.5, title: 'Sarah König', meta: 'Projektstart' },
    { day: 3, from: 10.5, to: 11.5, title: 'Lukas Brandt', meta: 'Beratung' },
    { day: 4, from: 9, to: 10, title: 'Nina Vogel', meta: 'Rückruf' },
    { day: 4, from: 12, to: 13, title: 'Paul Schäfer', meta: 'Vor-Ort-Termin' },
  ],
  booked: 2,
};
export const CONSOLE: Data<ConsoleProps> = {
  title: 'Cloud Server M', line: 'fra-01 · Ubuntu 24.04 · Frankfurt am Main', status: 'Online',
  metrics: [['vCPU', '4 Kerne'], ['RAM', '8 GB'], ['Uptime', '99,98 %'], ['SSD', '160 GB']],
  chart: { label: 'CPU-Last · 24 h', values: [22, 26, 24, 31, 28, 40, 52, 47, 38, 44, 36, 33, 41, 35, 30, 34], note: 'Ø 34 %' },
  nodes: [
    { name: 'web-01', meta: '10.0.0.4', status: 'Läuft' },
    { name: 'web-02', meta: '10.0.0.5', status: 'Läuft' },
    { name: 'db-01', meta: '10.0.0.9', status: 'Wartung', tone: 'caution' },
  ],
};
export const DASH: Data<DashboardProps> = {
  product: 'AI CRM Manager',
  title: 'Übersicht', period: 'Letzte 30 Tage',
  kpis: [
    { label: 'Neue Anfragen', value: '128', delta: '+12 %' },
    { label: 'Umsatz', value: '24.380 €', delta: '+8 %' },
    { label: 'Termine', value: '46', delta: '+5 %' },
    { label: 'Antwortzeit', value: '2,4 h' },
  ],
  chart: { label: 'Anfragen pro Woche', values: [18, 22, 19, 27, 24, 31, 29, 38], labels: ['KW 44', 'KW 45', 'KW 46', 'KW 47', 'KW 48', 'KW 49', 'KW 50', 'KW 51'] },
  list: { title: 'Neue Leads', rows: [['Lena Vogt', 'Website-Anfrage'], ['Ömer Kaya', 'Badsanierung'], ['Clara Neumann', 'Rückruf erbeten']] },
};
export const DASH_HOSTING: Data<DashboardProps> = {
  product: 'Webhosting', frame: 'shell',
  title: 'holzwerk-maier.de', period: 'Letzte 7 Tage',
  kpis: [
    { label: 'Besucher', value: '3.412', delta: '+18 %' },
    { label: 'Ladezeit', value: '0,8 s' },
    { label: 'Uptime', value: '99,99 %' },
  ],
  chart: { label: 'Besucher pro Tag', values: [380, 420, 455, 410, 520, 610, 617], labels: ['Fr', 'Sa', 'So', 'Mo', 'Di', 'Mi', 'Do'] },
};
export const DOMAIN: Data<DomainSearchProps> = {
  query: 'holzwerk-maier', action: 'Suchen', pick: 'In den Warenkorb',
  results: [
    { domain: 'holzwerk-maier.de', price: '1 €', note: 'im 1. Jahr, danach 12 €/Jahr' },
    { domain: 'holzwerk-maier.com', price: '15 €', note: '/Jahr' },
    { domain: 'holzwerk-maier.online', price: '1 €', note: 'im 1. Jahr' },
    { domain: 'holzwerk-maier.eu', taken: true },
  ],
  tags: ['Verfügbar', 'Vergeben'],
};
export const DOMAIN_AI: Data<DomainSearchProps> = {
  query: 'Tischlerei in Freiburg, Möbel nach Maß und Innenausbau', pick: 'In den Warenkorb',
  results: [
    { domain: 'holzwerk-freiburg.de', price: '1 €', note: 'im 1. Jahr, danach 12 €/Jahr' },
    { domain: 'moebel-nach-mass.de', price: '1 €', note: 'im 1. Jahr' },
    { domain: 'tischlerei-maier.online', price: '1 €', note: 'im 1. Jahr' },
    { domain: 'holzwerk.de', taken: true },
  ],
  tags: ['Verfügbar', 'Vergeben'],
  ai: { product: 'KI Domain-Generator', label: 'KI-Vorschläge für' },
};
/** c1405037 "Automatisch mobiloptimiert": the desktop page on the shell, the mobile page as the highlight. The page's
 *  links and services are the brief's words (R34: required, no defaults). */
export const SITE = {
  name: 'Holzwerk Maier', headline: 'Handwerk mit Leidenschaft', cta: 'Termin anfragen',
  links: ['Leistungen', 'Über uns', 'Kontakt'], services: ['Küchen', 'Möbel nach Maß', 'Innenausbau'],
};
export const MOBILE: Omit<MobileSiteProps, 'photo'> = {
  name: 'Holzwerk Maier', headline: 'Handwerk mit Leidenschaft', text: 'Möbel nach Maß aus Freiburg – seit 1987.',
  cta: 'Termin anfragen', section: { title: 'Leistungen', items: ['Küchen', 'Möbelbau', 'Treppen'] },
};

/** A layout scene: the frame at a window size, the highlight with its size, the canvases' corner. */
export type AppFrameScene = {
  id: string;
  layout: string;
  canvas: readonly [number, number];
  size: FrameSize;
  corner: Corner;
  frame: (w: number, h: number) => ReactElement;
  highlight?: { node: ReactElement; width: number; height: number; inside?: number };
  /** Words the frame must show (at its window size). */
  words: string[];
};

/** The customer's desktop site page on the shell (rounds 3–4). `photo` is a staticFile path in a render, none in a test. */
export const sitePage = (photo?: string) => (w: number, h: number) => (
  <ContainerShell width={w} height={h} railIcons={['layout', 'pen', 'image', 'color-palette']} areas={[
    <ShellPage {...SITE} {...(photo ? { photo } : {})} />,
  ]} />
);
/** The mobile page as the floating highlight (round 4). */
export const mobileHighlight = (width: number, photo?: string) => (
  <MobilePage width={width} pill="Automatisch mobiloptimiert">
    <MobileSite {...MOBILE} {...(photo ? { photo } : {})} />
  </MobilePage>
);

/** Task 7: the stand-in file name an illustration image has in a test (a render passes `staticFile('<slug>.<ext>')`). */
export const SAMPLE_PHOTO = 'photo.jpg';

/** The gallery's scenes (`scenes.tsx` LAYOUTS + EXTRA), with its highlights as the fixed cards. `photo`: the site's hero
 *  (and, Task 7, the image of the scenes that always show one: the Editor's page hero, a card's media block). */
export function appFrameScenes(photo?: string, badgeSrc?: string): AppFrameScene[] {
  const badge = badgeSrc ? { badgeSrc } : {};
  const W = 1280;
  return [
    {
      id: 'conversation-720', layout: 'Conversation', canvas: [W, 720], size: 'M', corner: 'bottom-left',
      frame: (w, h) => <Conversation width={w} height={h} {...CONV_3CFEE1FE} />,
      highlight: { node: <StatusCard ai glyph="phone" title="KI-Telefonassistent" line="Anruf angenommen · 18:42" rows={[{ text: 'Terminanfrage Rezept' }, { text: 'Blutdrucktabletten · Abholung Mo., 9 Uhr' }]} pill="Notiert für Dr. Weber" width={340} {...badge} />, width: 340, height: 208 },
      words: ['KI-Telefonassistent', 'Sophie Neumann', 'KI am Telefon', 'Ja, ab Montag um 9 Uhr liegt es für Sie bereit.'],
    },
    {
      id: 'conversation-549', layout: 'Conversation', canvas: [W, 549], size: 'M', corner: 'bottom-left',
      frame: (w, h) => <Conversation width={w} height={h} {...CONV_091B367E} />,
      highlight: { node: <IncomingCall who="Laura Fischer" number="Eingehender Anruf · 11:05" take="KI nimmt an" result="Terminanfrage Rezept" subtitle="Notiert für Dr. Weber" width={330} {...badge} />, width: 330, height: 196 },
      words: ['Laura Fischer', 'Notiert für Dr. Weber. Die Praxis meldet sich morgen früh.'],
    },
    {
      id: 'master-detail-720', layout: 'MasterDetail', canvas: [W, 720], size: 'M', corner: 'bottom-left',
      frame: (w, h) => <MasterDetail width={w} height={h} {...MD_5A815001} />,
      highlight: { node: <AiSuggestion label="KI-Vorschlag" title="Angebot nachfassen" text="Hannah Schmitt hat seit 9 Tagen nicht auf Ihr Angebot geantwortet." action="E-Mail-Entwurf öffnen" width={330} {...badge} />, width: 330, height: 190 },
      words: ['Hannah Schmitt', 'Angebot offen', 'Angebotswert', '4.800 €', 'Angebot Website-Relaunch gesendet'],
    },
    {
      id: 'master-detail-549', layout: 'MasterDetail', canvas: [W, 549], size: 'M', corner: 'bottom-left',
      frame: (w, h) => <MasterDetail width={w} height={h} {...MD_3C68349F} />,
      highlight: { node: <StatusCard ai glyph="sparkles" title="Automatisch zugeordnet" rows={[{ glyph: 'mail', text: 'E-Mail: Rückfrage zum Angebot' }, { glyph: 'note', text: 'Notiz: Rückruf Do., 10 Uhr' }, { glyph: 'user', text: 'Kontakt aktualisiert' }]} pill="Kundenakte Jan Köhler" width={330} {...badge} />, width: 330, height: 250 },
      words: ['Jan Köhler', 'Aktiver Kunde', 'Rückfrage zum Angebot'],
    },
    {
      id: 'setup-720', layout: 'Setup', canvas: [W, 720], size: 'M', corner: 'bottom-left',
      frame: (w, h) => <Setup width={w} height={h} {...SETUP_B92D2301} />,
      highlight: { node: <StatusCard check glyph="gear" title="Für Handwerk eingerichtet" line="Ohne manuelle Konfiguration" rows={[{ text: 'Pipeline: Anfrage → Auftrag' }, { text: 'Felder für Baustellen' }, { text: '6 E-Mail-Vorlagen' }]} pill="Bereit" width={320} />, width: 320, height: 232 },
      words: ['Wählen Sie Ihre Branche', 'Handwerk', 'Aufträge, Baustellen', 'Weiter'],
    },
    {
      id: 'setup-549', layout: 'Setup', canvas: [W, 549], size: 'M', corner: 'bottom-left',
      frame: (w, h) => <Setup width={w} height={h} {...SETUP_A1E15E07} />,
      highlight: { node: <StatusCard check glyph="gear" title="Sofort einsatzbereit" line="Profil erstellt" rows={[{ text: 'Branche: Handwerk' }, { text: 'Profil erstellt' }, { text: 'Kontakte importiert' }]} pill="Bereit" width={300} />, width: 300, height: 232 },
      words: ['Ihr Profil', 'Firmenname', 'Holzwerk Maier', 'Loslegen'],
    },
    {
      id: 'setup-hosting-720', layout: 'Setup', canvas: [W, 720], size: 'M', corner: 'bottom-left',
      frame: (w, h) => <Setup width={w} height={h} {...SETUP_HOSTING} />,
      highlight: { node: <DomainCard domain="holzwerk-maier.de" tag="Verfügbar" price="Inklusive" note="im Paket Plus" action="In den Warenkorb" />, width: 320, height: 150 },
      words: ['Wählen Sie Ihr Paket', 'Plus', '4 €/Monat · 2 Domains'],
    },
    {
      id: 'editor-720', layout: 'Editor', canvas: [W, 720], size: 'M', corner: 'bottom-left',
      frame: (w, h) => <Editor width={w} height={h} {...EDITOR_4E85927E} />,
      highlight: { node: <ControlCard label="Header" title="Farbschema" options={[{ label: 'Hell', colour: '#FFFFFF' }, { label: 'Wald', colour: '#0B6E4F' }, { label: 'Nacht', colour: '#001B41' }, { label: 'Holz', colour: '#7A4B2A' }]} selected={1} width={330} />, width: 330, height: 170 },
      words: ['Atelier Nord', 'Räume, die zu Ihnen passen', 'Projekt anfragen', 'Wohnen', 'Veröffentlichen'],
    },
    // Task 6d (R42): a website builder or section editor is the Editor in the container shell
    ...([720, 549] as const).map((H) => ({
      id: `editor-shell-${H}`, layout: 'Editor', canvas: [W, H] as const, size: 'M' as const, corner: 'bottom-left' as const,
      frame: (w: number, h: number) => <Editor width={w} height={h} frame="shell" {...EDITOR_4E85927E} />,
      highlight: { node: <ControlCard label="Header" title="Farbschema" options={[{ label: 'Hell', colour: '#FFFFFF' }, { label: 'Wald', colour: '#0B6E4F' }, { label: 'Nacht', colour: '#001B41' }, { label: 'Holz', colour: '#7A4B2A' }]} selected={1} width={330} />, width: 330, height: 170 },
      words: ['Atelier Nord', 'Räume, die zu Ihnen passen', 'Projekt anfragen', 'Header', 'Leistungen', 'Veröffentlichen'],
    })),
    // Task 7 (R51): an illustration's photos in their slots: a website builder's page hero (the Editor's `site.photo`, a
    // frame-hero image) with an image the AI edited as the AiSuggestion's result (a highlight image)
    {
      id: 'editor-shell-photo-720', layout: 'Editor', canvas: [W, 720], size: 'M', corner: 'bottom-left',
      frame: (w, h) => <Editor width={w} height={h} frame="shell" {...EDITOR_4E85927E} site={{ ...EDITOR_4E85927E.site, photo: photo ?? SAMPLE_PHOTO }} />,
      highlight: { node: <AiSuggestion label="KI-Bildbearbeitung" title="Titelbild aufgehellt" text="Das Atelier im Morgenlicht, der Himmel ruhiger." action="Bild übernehmen" width={330} photo={photo ?? SAMPLE_PHOTO} {...badge} />, width: 330, height: 314 },
      words: ['Atelier Nord', 'Räume, die zu Ihnen passen', 'Projekt anfragen', 'Header', 'Leistungen'],
    },
    {
      id: 'editor-code-549', layout: 'Editor', canvas: [W, 549], size: 'M', corner: 'bottom-right',
      frame: (w, h) => <Editor width={w} height={h} {...EDITOR_CODE} />,
      highlight: { node: <StatusCard glyph="globe" title="holzwerk-maier.de" line="Deployment erfolgreich · vor 12 s" pill="Live" width={300} />, width: 300, height: 140 },
      words: ['deploy.config.js', 'holzwerk-maier.de'],
    },
    {
      id: 'calendar-720', layout: 'Calendar', canvas: [W, 720], size: 'M', corner: 'bottom-left',
      frame: (w, h) => <Calendar width={w} height={h} {...CAL_851E0F5F} />,
      highlight: { node: <StatusCard title="Tobias Richter" line="Online gebucht · vor 2 Min." rows={[{ glyph: 'calendar', text: 'Di., 15. Dez. · 10:00–11:00' }, { glyph: 'chat', text: 'Beratungstermin' }]} pill="Bestätigt" width={320} />, width: 320, height: 212 },
      words: ['Dezember 2026', 'Tobias Richter', 'Di 15'],
    },
    {
      id: 'calendar-549', layout: 'Calendar', canvas: [W, 549], size: 'M', corner: 'bottom-left',
      frame: (w, h) => <Calendar width={w} height={h} {...CAL_851E0F5F} />,
      highlight: { node: <StatusCard title="Tobias Richter" line="Online gebucht · vor 2 Min." rows={[{ glyph: 'calendar', text: 'Di., 15. Dez. · 10:00–11:00' }, { glyph: 'chat', text: 'Beratungstermin' }]} pill="Bestätigt" width={320} />, width: 320, height: 212 },
      words: ['Dezember 2026', 'Tobias Richter'],
    },
    // Task 7 (R51): a booked holiday flat's photo as the StatusCard's media block (a highlight image), on the short board
    {
      id: 'calendar-photo-549', layout: 'Calendar', canvas: [W, 549], size: 'M', corner: 'bottom-left',
      frame: (w, h) => <Calendar width={w} height={h} {...CAL_851E0F5F} />,
      highlight: { node: <StatusCard title="Ferienwohnung Seeblick" line="Online gebucht · 2 Nächte" rows={[{ glyph: 'calendar', text: 'Fr., 18. Dez. – So., 20. Dez.', value: '240 €' }]} pill="Bestätigt" width={320} photo={photo ?? SAMPLE_PHOTO} />, width: 320, height: 338 },
      words: ['Dezember 2026', 'Tobias Richter'],
    },
    {
      id: 'console-720', layout: 'Console', canvas: [W, 720], size: 'M', corner: 'bottom-right',
      frame: (w, h) => <Console width={w} height={h} {...CONSOLE} />,
      highlight: { node: <ControlCard title="Arbeitsspeicher" steps={['4 GB', '8 GB', '16 GB', '32 GB']} from={1} to={2} note="Ohne Neustart" action="Übernehmen" width={310} />, width: 310, height: 169 },
      words: ['Cloud Server M', 'Online', 'vCPU', '4 Kerne', 'CPU-Last · 24 h', 'web-01'],
    },
    {
      id: 'console-549', layout: 'Console', canvas: [W, 549], size: 'S', corner: 'bottom-right',
      frame: (w, h) => <Console width={w} height={h} {...CONSOLE} />,
      highlight: { node: <ControlCard title="Arbeitsspeicher" steps={['4 GB', '8 GB', '16 GB', '32 GB']} from={1} to={2} note="Ohne Neustart" action="Übernehmen" width={310} />, width: 310, height: 169 },
      words: ['Cloud Server M', 'vCPU', 'CPU-Last · 24 h'],
    },
    {
      id: 'dashboard-720', layout: 'Dashboard', canvas: [W, 720], size: 'M', corner: 'bottom-right',
      frame: (w, h) => <Dashboard width={w} height={h} {...DASH} />,
      highlight: { node: <AiSuggestion label="KI-Hinweis" title="+34 % mehr Anfragen" text={'seit dem Newsletter vom 2. Dezember, vor allem für Badsanierung.'} action="Bericht ansehen" width={310} {...badge} />, width: 310, height: 196, inside: 0.42 },
      words: ['Übersicht', 'Neue Anfragen', '128', 'Anfragen pro Woche', 'KW 51'],
    },
    {
      id: 'dashboard-549', layout: 'Dashboard', canvas: [W, 549], size: 'M', corner: 'bottom-right',
      frame: (w, h) => <Dashboard width={w} height={h} {...DASH} />,
      highlight: { node: <AiSuggestion label="KI-Hinweis" title="+34 % mehr Anfragen" text={'seit dem Newsletter vom 2. Dezember, vor allem für Badsanierung.'} action="Bericht ansehen" width={310} {...badge} />, width: 310, height: 196, inside: 0.42 },
      words: ['Übersicht', 'Neue Anfragen'],
    },
    {
      id: 'dashboard-shell-720', layout: 'Dashboard', canvas: [W, 720], size: 'M', corner: 'bottom-right',
      frame: (w, h) => <Dashboard width={w} height={h} {...DASH_HOSTING} />,
      words: ['holzwerk-maier.de', 'Besucher', '3.412', 'Besucher pro Tag'],
    },
    {
      id: 'domain-720', layout: 'DomainSearch', canvas: [W, 720], size: 'M', corner: 'bottom-right',
      frame: (w, h) => <DomainSearch width={w} height={h} {...DOMAIN} />,
      highlight: { node: <StatusCard glyph="cart" title="Warenkorb" rows={[{ text: 'holzwerk-maier.de', value: '1 €' }, { text: 'Webhosting Plus', value: '4 €/Monat' }]} pill="Heute fällig: 5 €" width={300} />, width: 300, height: 200, inside: 0.3 },
      words: ['holzwerk-maier', 'holzwerk-maier.de', 'Verfügbar', 'In den Warenkorb', 'holzwerk-maier.eu', 'Vergeben'],
    },
    {
      id: 'domain-ai-549', layout: 'DomainSearch', canvas: [W, 549], size: 'M', corner: 'bottom-left',
      frame: (w, h) => <DomainSearch width={w} height={h} {...DOMAIN_AI} />,
      words: ['KI Domain-Generator', 'KI-Vorschläge für', 'holzwerk-freiburg.de'],
    },
    {
      id: 'site-720', layout: 'CustomerSite', canvas: [W, 720], size: 'M', corner: 'bottom-right',
      frame: sitePage(photo),
      highlight: { node: mobileHighlight(200, photo), width: 200, height: 433, inside: 0.62 },
      words: ['Holzwerk Maier', 'Handwerk mit Leidenschaft', 'Termin anfragen', 'Küchen', 'Möbel nach Maß', 'Innenausbau'],
    },
    {
      id: 'site-549', layout: 'CustomerSite', canvas: [W, 549], size: 'M', corner: 'bottom-right',
      frame: sitePage(photo),
      highlight: { node: mobileHighlight(178, photo), width: 178, height: 385, inside: 0.7 },
      words: ['Holzwerk Maier', 'Handwerk mit Leidenschaft'],
    },
  ];
}

/**
 * Task 6g: each layout at its contract's MINIMUM content (the smallest counts the README allows, the optional parts left
 * out unless the contract requires them), with short, real words. The blank-area check renders these at M and S on
 * 1280×720 and 1280×549: a layout fills its window body with this much.
 */
export type MinimumScene = {
  id: string; layout: string; frame: (w: number, h: number) => ReactElement;
  /** fix round 1: the layout's own card at its corner, as the composition ships it */
  corner: Corner; card: ReactElement; inside?: number;
};
const CALL = <IncomingCall who="Nina Hartmann" number="Eingehender Anruf · 10:18" take="KI nimmt an" result="Termin erfasst" subtitle="Notiert für Jonas Keller" />;
const SUGGEST = <AiSuggestion label="KI-Vorschlag" title="Nachfassen empfohlen" text="Follow-up-Notiz für Rückfrage zum Angebot erstellt." action="Notiz übernehmen" width={330} />;
const CHECK = <StatusCard ai check glyph="sparkles" title="KI-Einrichtung" rows={[{ text: 'Branche wählen' }, { text: 'Kontakte importieren' }]} pill="Fertig" width={330} />;
const SWATCH = <ControlCard label="Header" title="Farbschema" options={[{ label: 'Hell', colour: '#FFFFFF' }, { label: 'Wald', colour: '#0B6E4F' }, { label: 'Nacht', colour: '#001B41' }]} selected={1} width={330} />;
const LIVE = <StatusCard glyph="globe" title="atelier-nord.de" line="Deployment erfolgreich" pill="Live" width={300} />;
const BOOKED = <StatusCard title="Tobias Richter" line="Online gebucht" rows={[{ glyph: 'calendar', text: 'Di., 15. Dez. · 10:00' }]} pill="Bestätigt" width={320} />;
const RAM = <ControlCard title="Arbeitsspeicher" steps={['4 GB', '8 GB', '16 GB']} from={0} to={1} note="Ohne Neustart" action="Übernehmen" width={310} />;
const CART = <StatusCard glyph="cart" title="Warenkorb" rows={[{ text: 'atelier-nord.de', value: '1 €' }]} pill="Heute fällig: 1 €" width={300} />;
export const MINIMUM: MinimumScene[] = [
  { id: 'Conversation', layout: 'Conversation', corner: 'bottom-left', card: CALL, frame: (w, h) => <Conversation width={w} height={h} product="KI-Telefonassistent" title="Lukas Hoffmann"
    messages={[{ from: 'them', text: 'Haben Sie Donnerstag einen Termin frei?' }, { from: 'ai', text: 'Ja, um 14:30 Uhr.' }, { from: 'them', text: 'Danke, passt.' }]} /> },
  // Task 6j (6i: 091b367e and 68191d42, at 1280×549 with a `result`, showed only the newest message): the same with a
  // result, and the 6i run's own three messages (each within the 60 budget) with its result
  { id: 'Conversation result', layout: 'Conversation', corner: 'bottom-left', card: CALL, frame: (w, h) => <Conversation width={w} height={h} product="KI-Telefonassistent" title="Lukas Hoffmann"
    messages={[{ from: 'them', text: 'Haben Sie Donnerstag einen Termin frei?' }, { from: 'ai', text: 'Ja, um 14:30 Uhr.' }, { from: 'them', text: 'Danke, passt.' }]}
    result={{ title: 'Termin gebucht', subtitle: 'Do., 14:30 Uhr' }} /> },
  { id: 'Conversation 68191d42', layout: 'Conversation', corner: 'bottom-left', card: CALL, frame: (w, h) => <Conversation width={w} height={h} product="AI Frontdesk"
    title="Automatisches Transkript" subtitle="Rezeptanfrage für Folgemedikation" glyph="phone" status="Angenommen" input="Notiz zum Anruf hinzufügen …"
    messages={[{ from: 'ai', text: 'Guten Abend! Wie kann ich Ihnen helfen?' }, { from: 'them', text: 'Ich benötige ein Rezept für meine Folgemedikation.' }, { from: 'ai', text: 'Gerne, Ihre Anfrage ist für die Praxis hinterlegt.' }]}
    result={{ title: 'Gespeichert', subtitle: '20:15 Uhr · Zur Freigabe bereit' }} /> },
  { id: 'MasterDetail', layout: 'MasterDetail', corner: 'bottom-left', card: SUGGEST, frame: (w, h) => <MasterDetail width={w} height={h} product="CRM"
    rows={[{ title: 'Lena Braun', line: 'Angebot offen' }, { title: 'Jan Köhler', line: 'Rückruf' }, { title: 'Sophie Neumann', line: 'Termin' }]}
    detail={{ title: 'Lena Braun' }} facts={[['Wert', '3.600 €'], ['Kontakt', 'vor 7 Tagen']]}
    activity={[{ glyph: 'mail', text: 'Angebot gesendet' }, { glyph: 'phone', text: 'Erstgespräch' }, { glyph: 'note', text: 'Rückruf notiert' }]} /> },
  { id: 'Setup options', layout: 'Setup', corner: 'bottom-left', card: CHECK, frame: (w, h) => <Setup width={w} height={h} product="CRM" steps={['Branche', 'Fertig']} title="Branche wählen"
    options={[{ label: 'Handwerk' }, { label: 'Handel' }]} /> },
  { id: 'Setup fields', layout: 'Setup', corner: 'bottom-left', card: CHECK, frame: (w, h) => <Setup width={w} height={h} product="CRM" steps={['Profil', 'Fertig']} title="Ihr Profil"
    fields={[['Firma', 'Café Aroma'], ['Branche', 'Gastronomie']]} /> },
  { id: 'Editor', layout: 'Editor', corner: 'bottom-left', card: SWATCH, frame: (w, h) => <Editor width={w} height={h} product="Website-Baukasten" sections={['Header', 'Leistungen', 'Kontakt']}
    site={{ name: 'Atelier Nord', headline: 'Räume, die passen' }} services={[{ label: 'Wohnen' }, { label: 'Gewerbe' }]} /> },
  { id: 'Editor shell', layout: 'Editor', corner: 'bottom-left', card: SWATCH, frame: (w, h) => <Editor width={w} height={h} frame="shell" product="Website-Baukasten" sections={['Header', 'Leistungen', 'Kontakt']}
    site={{ name: 'Atelier Nord', headline: 'Räume, die passen' }} services={[{ label: 'Wohnen' }, { label: 'Gewerbe' }]} /> },
  { id: 'Editor code', layout: 'Editor', corner: 'bottom-right', card: LIVE, frame: (w, h) => <Editor width={w} height={h} product="Deploy Now" sections={['index.html', 'app.js']}
    site={{ name: 'atelier-nord.de', headline: '' }} code={['export default {', "  project: 'atelier-nord',", "  branch: 'main',", "  build: 'npm run build',", "  output: './dist',", '};']} /> },
  { id: 'Calendar', layout: 'Calendar', corner: 'bottom-left', card: BOOKED, frame: (w, h) => <Calendar width={w} height={h} product="Kalender" title="Dezember 2026" days={['Mo 14', 'Di 15', 'Mi 16']}
    hours={[9, 13]} events={[{ day: 0, from: 9, to: 10, title: 'Anna Weiß' }, { day: 1, from: 10, to: 11, title: 'Tobias Richter' }, { day: 2, from: 11, to: 12, title: 'Lena Vogt' }]} booked={1} /> },
  { id: 'Console', layout: 'Console', corner: 'bottom-right', card: RAM, frame: (w, h) => <Console width={w} height={h} title="Cloud Server M" metrics={[['vCPU', '4 Kerne'], ['RAM', '8 GB']]}
    chart={{ label: 'CPU-Last · 24 h', values: [22, 30, 28, 46, 38, 52] }} /> },
  { id: 'Dashboard', layout: 'Dashboard', corner: 'bottom-right', card: SUGGEST, inside: 0.42, frame: (w, h) => <Dashboard width={w} height={h} product="CRM" title="Übersicht"
    kpis={[{ label: 'Anfragen', value: '128' }, { label: 'Umsatz', value: '24.380 €' }]} chart={{ label: 'Anfragen pro Woche', values: [18, 22, 19, 27, 24, 31] }} /> },
  { id: 'Dashboard shell', layout: 'Dashboard', corner: 'bottom-right', card: SUGGEST, inside: 0.42, frame: (w, h) => <Dashboard width={w} height={h} frame="shell" product="Webhosting" title="atelier-nord.de"
    kpis={[{ label: 'Besucher', value: '3.412' }, { label: 'Uptime', value: '99,99 %' }]} chart={{ label: 'Besucher pro Tag', values: [380, 420, 455, 410, 520, 610] }} /> },
  { id: 'DomainSearch', layout: 'DomainSearch', corner: 'bottom-right', card: CART, inside: 0.3, frame: (w, h) => <DomainSearch width={w} height={h} query="atelier-nord" pick="In den Warenkorb"
    results={[{ domain: 'atelier-nord.de', price: '1 €' }, { domain: 'atelier-nord.com', price: '15 €' }, { domain: 'atelier-nord.eu', taken: true }]} tags={['Verfügbar', 'Vergeben']} /> },
  { id: 'DomainSearch ai', layout: 'DomainSearch', corner: 'bottom-left', card: SUGGEST, frame: (w, h) => <DomainSearch width={w} height={h} query="Innenarchitektur in Hamburg" pick="In den Warenkorb"
    results={[{ domain: 'atelier-nord.de', price: '1 €' }, { domain: 'raeume-hamburg.de', price: '1 €' }, { domain: 'nord.de', taken: true }]} tags={['Verfügbar', 'Vergeben']}
    ai={{ product: 'KI Domain-Generator', label: 'KI-Vorschläge für' }} /> },
  { id: 'ShellPage', layout: 'ShellPage', corner: 'bottom-right', card: <MobilePage width={200} pill="Automatisch mobiloptimiert"><MobileSite name="Atelier Nord" headline="Räume, die passen" cta="Termin anfragen" section={{ title: 'Leistungen', items: ['Wohnen', 'Gewerbe'] }} /></MobilePage>, inside: 0.62, frame: (w, h) => <ContainerShell width={w} height={h} railIcons={['layout', 'pen', 'image', 'color-palette']} areas={[
    <ShellPage name="Atelier Nord" headline="Räume, die passen" links={['Leistungen', 'Kontakt']} services={['Wohnen', 'Gewerbe', 'Beratung']} />]} /> },
  // Task 7 (R51): the frame-hero slots with a photo, and a highlight card with its media block over the window
  { id: 'ShellPage photo', layout: 'ShellPage', corner: 'bottom-right', card: <MobilePage width={200} pill="Automatisch mobiloptimiert"><MobileSite name="Atelier Nord" headline="Räume, die passen" cta="Termin anfragen" section={{ title: 'Leistungen', items: ['Wohnen', 'Gewerbe'] }} photo={SAMPLE_PHOTO} /></MobilePage>, inside: 0.62, frame: (w, h) => <ContainerShell width={w} height={h} railIcons={['layout', 'pen', 'image', 'color-palette']} areas={[
    <ShellPage name="Atelier Nord" headline="Räume, die passen" links={['Leistungen', 'Kontakt']} services={['Wohnen', 'Gewerbe', 'Beratung']} photo={SAMPLE_PHOTO} />]} /> },
  { id: 'Editor shell photo', layout: 'Editor', corner: 'bottom-left', card: <AiSuggestion label="KI-Bild" title="Titelbild erstellt" text="Ein Foto passend zur Seite." action="Übernehmen" width={330} photo={SAMPLE_PHOTO} />,
    frame: (w, h) => <Editor width={w} height={h} frame="shell" product="Website-Baukasten" sections={['Header', 'Leistungen', 'Kontakt']}
      site={{ name: 'Atelier Nord', headline: 'Räume, die passen', photo: SAMPLE_PHOTO }} services={[{ label: 'Wohnen' }, { label: 'Gewerbe' }]} /> },
];

/**
 * Task 6j fix round 1 (review finding 1, ruling R48): three-message chats at the messages' 60-character budget (59/58/56,
 * 47/49/41, 60/60/59), with and without a result. At M, `CompactFrame`'s default for a Conversation, they show all three and
 * fill the window (`appFramesFill.test.ts` at M on 1280×720 and 1280×549); at S fewer may show (the README says so). Each
 * has an `input`, so a test sees whether the composer is drawn.
 */
const chat = (id: string, messages: Array<[Message['from'], string]>, result?: { title: string; subtitle?: string }): MinimumScene => ({
  id, layout: 'Conversation', corner: 'bottom-left', card: CALL, frame: (w, h) => <Conversation width={w} height={h} product="KI-Telefonassistent"
    title="Lena Keller" subtitle="Anruf · Fr., 16:20" glyph="phone" status="KI am Telefon" input="Nachricht an die KI"
    messages={messages.map(([from, text]) => ({ from, text }))} {...(result ? { result } : {})} />,
});
const LONG_A: Array<[Message['from'], string]> = [['them', 'Guten Tag, ich möchte meinen Termin am Freitag verschieben.'],
  ['ai', 'Gern, Frau Keller. Passt Ihnen Montag um 10:30 Uhr besser?'], ['them', 'Ja, Montag um 10:30 Uhr passt mir sehr gut, vielen Dank.']];
const MID_B: Array<[Message['from'], string]> = [['them', 'Hallo, ist für Samstag ein Tisch für vier frei?'],
  ['ai', 'Ja, um 19 Uhr ist noch ein Tisch am Fenster frei.'], ['them', 'Super, bitte auf Becker eintragen, danke.']];
const LONG_C: Array<[Message['from'], string]> = [['them', 'Guten Abend, ich brauche ein neues Rezept für mein Ramipril.'],
  ['ai', 'Gern, Herr Wagner. Ich gebe die Anfrage an Dr. Weber weiter.'], ['them', 'Kann ich das Rezept am Montag ab 9 Uhr in der Praxis holen?']];
export const CONVERSATION_BUDGET: MinimumScene[] = [
  chat('Conversation budget 59/58/56', LONG_A),
  chat('Conversation budget 59/58/56 result', LONG_A, { title: 'Termin verschoben', subtitle: 'Mo., 10:30 Uhr · Bestätigt' }),
  chat('Conversation budget 47/49/41', MID_B),
  chat('Conversation budget 47/49/41 result', MID_B, { title: 'Tisch reserviert', subtitle: 'Sa., 19 Uhr · 4 Personen' }),
  chat('Conversation budget 60/60/59', LONG_C),
  chat('Conversation budget 60/60/59 result', LONG_C, { title: 'Rezept angefragt', subtitle: 'Abholung Mo., ab 9 Uhr' }),
];
