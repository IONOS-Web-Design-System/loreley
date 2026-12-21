---
small: false
styles: [plain]
stage: false
requires: [templates]
---

# IONOS app-frame layouts (large canvas)

The brief's `layout:` names the app screen and `highlight:` its card. Each is a shipped template that draws itself and takes only words: the values in a contract are examples, so write the brief's names, rows and values in its language; never a skeleton bar.

Every word stays within its prop's budget (its `// budgets` line, in characters) and every list meets its count: shorten the brief's words to fit, keeping their meaning; never let a template ellipsise a word.

### No layout named

The brief names none (or `none`): compose the frame freely as frame-choice.md says, with none of these layouts:
- `Conversation`: an AI chat, a call, a prompt and its result
- `MasterDetail`: a list, an inbox, one record, an AI product's contract or compliance claim
- `Setup`: a wizard, onboarding, a form, settings
- `Editor`: a website builder or section editor (`frame="shell"`), an email or code editor
- `Calendar`: a booking, a schedule
- `Console`: a non-AI server, cloud or hosting status (an AI product's hosting: `Dashboard`)
- `Dashboard`: KPIs and a chart, an AI product's hosting or compliance figures
- `DomainSearch`: a domain search
- `ShellPage`: the customer's finished website

### `Conversation`

`./uds/ionos/Conversation`, its own AppWindow (`product`: the product's name without "IONOS"); `CompactFrame`'s default corner (bottom-left).

```tsx
<Conversation product width height title="Sophie Neumann" subtitle?="Anruf · Sa., 18:42"
  glyph?="phone" status?="KI am Telefon"              // head band: who, what, a live status
  messages={[{ from: 'them' | 'ai', text }]}           // 3–4 (Task 6g: 3 at least), oldest first; the last 'ai' streams in
  input?="Nachricht an die KI"                          // the composer's placeholder (the composer is drawn unless a `result` needs its room)
  result?={{ title: 'Website erstellt', subtitle? }}    // a ✓ result under the last reply (prompt → result)
/>
// budgets Conversation: title ≤ 32, subtitle ≤ 38, status ≤ 20, messages[].text ≤ 60, input ≤ 60
```

### `MasterDetail`

`./uds/ionos/MasterDetail`, its own AppWindow; the default corner (bottom-left).

```tsx
<MasterDetail product width height selected?={0}
  rows={[{ title: 'Hannah Schmitt', line?: 'Angebot Website-Relaunch', meta?: 'Di.', glyph? }]}  // 3–6
  detail={{ title: 'Hannah Schmitt', subtitle?: 'Schmitt Gartenbau GmbH', status?: 'Angebot offen' }}
  facts?={[['Angebotswert', '4.800 €'], ['Letzter Kontakt', 'vor 9 Tagen']]}   // 2–3: give them (the record is empty without)
  activity?={[{ glyph: 'mail' | 'note' | 'phone' | 'calendar' | 'task', text, time? }]}  // 3–4: give them
/>
// budgets MasterDetail: rows[].title ≤ 18, rows[].line ≤ 22, rows[].meta ≤ 22, detail.title ≤ 21, detail.subtitle ≤ 21, detail.status ≤ 24, facts[][0] ≤ 13, facts[][1] ≤ 9, activity[].text ≤ 24, activity[].time ≤ 15
```

### `Setup`

`./uds/ionos/Setup`, its own AppWindow; the default corner (bottom-left).

```tsx
<Setup product width height steps={['Branche', 'Profil', 'Fertig']} step?={0}
  title="Wählen Sie Ihre Branche" text?="Wir richten Pipeline, Felder und Vorlagen passend ein."
  options?={[{ label: 'Handwerk', meta?: '12 Vorlagen', glyph?: 'brush' }]} selected?={0}  // 2–4 tiles, or:
  fields?={[['Firmenname', 'Holzwerk Maier'], ['Branche', 'Handwerk']]}                  // 2–4 filled fields
  action?="Weiter"                                      // the footer's forward action (else a forward glyph)
/>
// budgets Setup: steps[] ≤ 24, title ≤ 60, text ≤ 60, options[].label ≤ 22, options[].meta ≤ 34, fields[][0] ≤ 60, fields[][1] ≤ 60, action ≤ 38
```

### `Editor`

`./uds/ionos/Editor`, its own frame: `frame="shell"` (ContainerShell) for a website builder or section editor, `frame="app"` (AppWindow) for an email editor or, with `code`, a code editor and its deploy; the default corner (bottom-left; `code`: `corner="bottom-right"`).

```tsx
<Editor product width height frame?="app" | "shell" sections={['Header', 'Leistungen', 'Referenzen', 'Kontakt']} selected?={0} publish?="Veröffentlichen"
  site={{ name: 'Holzwerk Maier', headline: 'Handwerk mit Leidenschaft', text?, cta?: 'Termin anfragen' }}
  services?={[{ label: 'Möbelbau', glyph?: 'home' }]}          // 2–3 tiles under the hero: give them (the page's service row)
  theme?={['#003D8F', '#0B6E4F']}                              // the page's colour; [from, to] recolours it
  code?={['import { deploy } from …']}                         // code variant: a code pane + deploy row; 6–12 lines
/>
// budgets Editor: sections[] ≤ 14, publish ≤ 32, site.name ≤ 24, site.headline ≤ 44, site.text ≤ 60, site.cta ≤ 34, services[].label ≤ 24, code[] ≤ 36
```

### `Calendar`

`./uds/ionos/Calendar`, its own AppWindow; the default corner (bottom-left).

```tsx
<Calendar product width height title="Dezember 2026" days={['Mo 14', 'Di 15', 'Mi 16', 'Do 17', 'Fr 18']} today?={1}  // shows what fits
  hours={[9, 14]}                                                                   // the hours shown, 4–6
  events={[{ day: 1, from: 10, to: 11, title: 'Tobias Richter', meta?: 'Beratung' }]}    // 3–7
  booked?={0}                                                                       // the event that books itself in
/>
// budgets Calendar: title ≤ 38, days[] ≤ 15, events[].title ≤ 18, events[].meta ≤ 16
```

### `Console`

`./uds/ionos/Console`, a non-AI cloud, server or hosting product's status in its own ContainerShell (`rail`: the shell's rail icons, frame-choice.md's names); `corner="bottom-right"`; `CompactFrame` gives it size S on a canvas under 600 px high by itself (set no `size`).

```tsx
<Console width height title="Cloud Server M" line?="fra-01 · Ubuntu 24.04" status?="Online"
  metrics={[['vCPU', '4 Kerne'], ['RAM', '8 GB'], ['Uptime', '99,98 %']]}              // 2–4 short tiles
  chart={{ label: 'CPU-Last · 24 h', values: [22, 30, 28, 46, …], note?: 'Ø 34 %' }}
  nodes?={[{ name: 'web-01', meta?: '10.0.0.4', status: 'Läuft', tone?: 'success' | 'caution' | 'neutral' }]}
  rail?={['server', 'database', 'globe', 'shield']}                                    // ContainerShell's rail icons
/>   // the chart takes the room the instances leave
// budgets Console: title ≤ 30, line ≤ 36, status ≤ 15, metrics[][0] ≤ 15, metrics[][1] ≤ 9, chart.label ≤ 44, chart.note ≤ 20, nodes[].name ≤ 24, nodes[].meta ≤ 42, nodes[].status ≤ 20
```

### `Dashboard`

`./uds/ionos/Dashboard`, its own AppWindow (a dashboard view: keep `frame` unset); `corner="bottom-right"`, `inside: 0.42`.

```tsx
<Dashboard product width height frame?="app" | "shell" title="Übersicht" period?="Letzte 30 Tage"
  kpis={[{ label: 'Neue Anfragen', value: '128', delta?: '+12 %' }]}             // 2–4 tiles
  chart={{ label: 'Anfragen pro Woche', values: [18, 22, …], labels?: ['KW 45', …] }}  // 6–10 bars
  list?={{ title: 'Neue Leads', rows: [['Lena Vogt', 'Website-Anfrage']] }}      // 3–4 rows, wide bodies only
/>
// budgets Dashboard: title ≤ 38, period ≤ 24, kpis[].label ≤ 21, kpis[].value ≤ 9, kpis[].delta ≤ 18, chart.label ≤ 54, chart.labels[] ≤ 5, list.rows[][0] ≤ 21, list.rows[][1] ≤ 24
```

### `DomainSearch`

`./uds/ionos/DomainSearch`, its own ContainerShell, `corner="bottom-right"` (`inside: 0.3`); with `ai` (AI name ideas) its own AppWindow and the shipped `PromptWindow` as the highlight at the default corner (bottom-left).

```tsx
<DomainSearch width height query="holzwerk-maier" action?="Suchen" pick="In den Warenkorb"
  results={[{ domain: 'holzwerk-maier.de', price?: '1 €', note?: 'im 1. Jahr, danach 12 €', taken?: true }]}  // 3–5, the match first
  tags={['Verfügbar', 'Vergeben']}                                   // the free and the taken tag, verbatim
  ai?={{ product: 'KI Domain-Generator', label: 'KI-Vorschläge für' }}  // AI variant (AppWindow): query = the business, rows = suggestions
/>   // the picked domain lands in a cart bar after the press, where the rows leave room
// budgets DomainSearch: query ≤ 18, pick ≤ 20, results[].domain ≤ 30, results[0].domain ≤ 24, results[].price ≤ 10, results[].note ≤ 23, results[0].note ≤ 21, tags[] ≤ 16, ai.query ≤ 50, ai.label ≤ 58
// (results[0]: the match's row; ai.query: the business in the AI variant)
```

### `ShellPage`

The customer's finished website: the page directly on the `ContainerShell` (`./uds/ionos/ContainerShell`), no light area, its `name`, `headline`, `links` and `services` the brief's; `corner="bottom-right"` (its mobile view: `MobileSite`).

```tsx
<ContainerShell width height railIcons={['layout', 'pen', 'image', 'color-palette']} areas={[
  <ShellPage name="Holzwerk Maier" headline="Handwerk mit Leidenschaft" cta?="Termin anfragen" photo? text?
    links={['Leistungen', 'Über uns', 'Kontakt']} services={['Küchen', 'Möbel nach Maß', 'Innenausbau']} />,
]} />   // links and services are the brief's words (required, no defaults); no photo: a text-first hero in the site's colour
// budgets ShellPage: name ≤ 28, headline ≤ 58, text ≤ 60, cta ≤ 46, services[] ≤ 26
```

### `AiSuggestion` (highlight)

`./uds/ionos/highlightCards`; an AI result or suggestion and its action. `badgeSrc={staticFile('ai-badge-m-aus.png')}` only when the Brand elements list `ai-badge-m-aus` (the card places the KI badge on its corner).

```tsx
<AiSuggestion label="KI-Vorschlag" title="Angebot nachfassen" text="Hannah Schmitt hat seit 9 Tagen nicht geantwortet." action="E-Mail-Entwurf öffnen" width?={340} badgeSrc? />
// budgets AiSuggestion: label ≤ 50, title ≤ 54, text ≤ 60, action ≤ 34
```

### `IncomingCall` (highlight)

`./uds/ionos/highlightCards`; a call, message or notification arriving. `badgeSrc={staticFile('ai-badge-m-aus.png')}` only when the Brand elements list `ai-badge-m-aus` (the card places the KI badge on its corner).

```tsx
<IncomingCall who="Laura Fischer" number="Eingehender Anruf · 11:05" take="KI nimmt an" result="Terminanfrage Rezept" subtitle="Notiert für Dr. Weber" width?={330} badgeSrc? />
// budgets IncomingCall: who ≤ 48, number ≤ 32, take ≤ 34, result ≤ 34, subtitle ≤ 40
```

### `StatusCard` (highlight)

`./uds/ionos/highlightCards`; a confirmation, status or progress with its pill (`ai`: what the AI did). With `ai`, `badgeSrc={staticFile('ai-badge-m-aus.png')}` only when the Brand elements list `ai-badge-m-aus` (the card places the KI badge on its corner).

```tsx
<StatusCard title="Tobias Richter" line?="Online gebucht" glyph?="calendar" ai? check?           // check: rows tick themselves
  rows?={[{ glyph?: 'calendar', text: 'Di., 15. Dez. · 10:00', value?: '45 €' }]} pill="Bestätigt" width?={330} badgeSrc? />
// budgets StatusCard: title ≤ 50, line ≤ 42, rows[].text ≤ 36, rows[].value ≤ 16, pill ≤ 24
```

### `ControlCard` (highlight)

`./uds/ionos/highlightCards`; a setting, switch or option being set.

```tsx
<ControlCard title="Arbeitsspeicher" label?="Cloud Server M" note?="Ohne Neustart" action?="Übernehmen" width?={320}
  steps?={['4 GB', '8 GB', '16 GB', '32 GB']} from?={1} to?={2}                // a slider dragged from → to, or:
  options?={[{ label: 'Wald', colour?: '#0B6E4F' }]} selected?={1} />          // 2–4 choices, one picked
// budgets ControlCard: title ≤ 34, label ≤ 46, steps[] ≤ 11, options[].label ≤ 7, note ≤ 19, action ≤ 17
```

### `DomainCard` (highlight)

`./uds/ionos/highlightCards`; a domain inside another screen.

```tsx
<DomainCard domain="holzwerk-maier.de" tag="Verfügbar" price="Inklusive" note?="im Paket Plus" action="In den Warenkorb" width?={320} />
// budgets DomainCard: domain ≤ 30, price ≤ 15, note ≤ 32, tag ≤ 10, action ≤ 20
```

### `MobileSite` (highlight)

`./uds/ionos/MobileSite`; the customer site's mobile view at the frame's bottom-right corner, never a phone frame. `MobilePage` width 200 (178 on a canvas under 600 px high), `inside: 0.62` (0.7).

```tsx
<MobilePage width={200} pill?="Automatisch mobiloptimiert">
  <MobileSite name="Holzwerk Maier" headline="Handwerk mit Leidenschaft" text?="Möbel nach Maß aus Freiburg." cta="Termin anfragen"
    section?={{ title: 'Leistungen', items: ['Küchen', 'Möbelbau'] }} photo? />
</MobilePage>   // no photo: no image block, the hero in the site's colour; the pill lands under it, clear of its words
// budgets MobileSite: name ≤ 18, headline ≤ 32, text ≤ 48, cta ≤ 16, section.items[] ≤ 11
```
