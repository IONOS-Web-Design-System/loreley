---
small: false
styles: [plain]
stage: false
requires: [templates]
---

# IONOS app-frame layouts (large canvas)

The brief's `layout:` names the app screen and `highlight:` its card. Each is a shipped template that draws itself and takes only words: the values in a contract are examples, so write the brief's names, rows and values in its language; never a skeleton bar.

### No layout named

The brief names none (or `none`): compose the frame freely as frame-choice.md says, with none of these layouts:
- `Conversation`: an AI chat, a call, a prompt and its result
- `MasterDetail`: a list, an inbox, one record
- `Setup`: a wizard, onboarding, a form, settings
- `Editor`: a website builder or section editor (`frame="shell"`), an email or code editor
- `Calendar`: a booking, a schedule
- `Console`: a server, cloud or hosting status
- `Dashboard`: KPIs and a chart
- `DomainSearch`: a domain search
- `ShellPage`: the customer's finished website

### `Conversation`

`./uds/ionos/Conversation`, its own AppWindow (`product`: the product's name without "IONOS"); `CompactFrame`'s default corner (bottom-left); size M.

```tsx
<Conversation product width height title="Sophie Neumann" subtitle?="Anruf · Sa., 18:42"
  glyph?="phone" status?="KI am Telefon"              // head band: who, what, a live status
  messages={[{ from: 'them' | 'ai', text }]}           // 2–4, oldest first; the last 'ai' streams in
  input?="Nachricht an die KI"                          // a prompt field + AI send button at the bottom
  result?={{ title: 'Website erstellt', subtitle? }}    // a ✓ result under the last reply (prompt → result)
/>
```

### `MasterDetail`

`./uds/ionos/MasterDetail`, its own AppWindow; the default corner (bottom-left); size M.

```tsx
<MasterDetail product width height selected?={0}
  rows={[{ title: 'Hannah Schmitt', line?: 'Angebot Website-Relaunch', meta?: 'Di.', glyph? }]}  // 3–6
  detail={{ title: 'Hannah Schmitt', subtitle?: 'Schmitt Gartenbau GmbH', status?: 'Angebot offen' }}
  facts?={[['Angebotswert', '4.800 €'], ['Letzter Kontakt', 'vor 9 Tagen']]}   // 2–3
  activity?={[{ glyph: 'mail' | 'note' | 'phone' | 'calendar' | 'task', text, time? }]}  // 2–4
/>
```

### `Setup`

`./uds/ionos/Setup`, its own AppWindow; the default corner (bottom-left); size M.

```tsx
<Setup product width height steps={['Branche', 'Profil', 'Fertig']} step?={0}
  title="Wählen Sie Ihre Branche" text?="Wir richten Pipeline, Felder und Vorlagen passend ein."
  options?={[{ label: 'Handwerk', meta?: '12 Vorlagen', glyph?: 'brush' }]} selected?={0}  // 2–4 tiles, or:
  fields?={[['Firmenname', 'Holzwerk Maier'], ['Branche', 'Handwerk']]}                  // 2–4 filled fields
  action?="Weiter"
/>
```

### `Editor`

`./uds/ionos/Editor`, its own frame: `frame="shell"` (ContainerShell) for a website builder or section editor, `frame="app"` (AppWindow) for an email editor or, with `code`, a code editor and its deploy; the default corner (bottom-left; `code`: `corner="bottom-right"`); size M.

```tsx
<Editor product width height frame?="app" | "shell" sections={['Header', 'Leistungen', 'Referenzen', 'Kontakt']} selected?={0} publish?="Veröffentlichen"
  site={{ name: 'Holzwerk Maier', headline: 'Handwerk mit Leidenschaft', text?, cta?: 'Termin anfragen' }}
  services?={[{ label: 'Möbelbau', glyph?: 'home' }]}          // up to 3 tiles under the hero
  theme?={['#003D8F', '#0B6E4F']}                              // the page's colour; [from, to] recolours it
  code?={['import { deploy } from …']}                         // code variant: a code pane + deploy row
/>
```

### `Calendar`

`./uds/ionos/Calendar`, its own AppWindow; the default corner (bottom-left); size M.

```tsx
<Calendar product width height title="Dezember 2026" days={['Mo 14', 'Di 15', 'Mi 16', 'Do 17', 'Fr 18']} today?={1}  // shows what fits
  hours={[9, 14]}                                                                   // the hours shown, 4–6
  events={[{ day: 1, from: 10, to: 11, title: 'Tobias Richter', meta?: 'Beratung' }]}    // 3–7
  booked?={0}                                                                       // the event that books itself in
/>
```

### `Console`

`./uds/ionos/Console`, its own ContainerShell (`rail`: the shell's rail icons, frame-choice.md's names); `corner="bottom-right"`; size S on a canvas under 600 px high, else M.

```tsx
<Console width height title="Cloud Server M" line?="fra-01 · Ubuntu 24.04" status?="Online"
  metrics={[['vCPU', '4 Kerne'], ['RAM', '8 GB'], ['Uptime', '99,98 %']]}              // 2–4 short tiles
  chart={{ label: 'CPU-Last · 24 h', values: [22, 30, 28, 46, …], note?: 'Ø 34 %' }}
  nodes?={[{ name: 'web-01', meta?: '10.0.0.4', status: 'Läuft', tone?: 'success' | 'caution' | 'neutral' }]}
  rail?={['server', 'database', 'globe', 'shield']}                                    // ContainerShell's rail icons
/>
```

### `Dashboard`

`./uds/ionos/Dashboard`, its own AppWindow (a dashboard view: keep `frame` unset); `corner="bottom-right"`, `inside: 0.42`; size M.

```tsx
<Dashboard product width height frame?="app" | "shell" title="Übersicht" period?="Letzte 30 Tage"
  kpis={[{ label: 'Neue Anfragen', value: '128', delta?: '+12 %' }]}             // 2–4 tiles
  chart={{ label: 'Anfragen pro Woche', values: [18, 22, …], labels?: ['KW 45', …] }}  // 6–10 bars
  list?={{ title: 'Neue Leads', rows: [['Lena Vogt', 'Website-Anfrage']] }}      // 3–4 rows, wide bodies only
/>
```

### `DomainSearch`

`./uds/ionos/DomainSearch`, its own ContainerShell, `corner="bottom-right"` (`inside: 0.3`); with `ai` (AI name ideas) its own AppWindow and the shipped `PromptWindow` as the highlight at the default corner (bottom-left); size M.

```tsx
<DomainSearch width height query="holzwerk-maier" action?="Suchen" pick="In den Warenkorb"
  results={[{ domain: 'holzwerk-maier.de', price?: '1 €', note?: 'im 1. Jahr, danach 12 €', taken?: true }]}  // 3–5, the match first
  tags={['Verfügbar', 'Vergeben']}                                   // the free and the taken tag, verbatim
  ai?={{ product: 'KI Domain-Generator', label: 'KI-Vorschläge für' }}  // AI variant (AppWindow): query = the business, rows = suggestions
/>
```

### `ShellPage`

The customer's finished website: the page directly on the `ContainerShell` (`./uds/ionos/ContainerShell`), no light area; `corner="bottom-right"` (its mobile view: `MobileSite`); size M.

```tsx
<ContainerShell width height railIcons={['layout', 'pen', 'image', 'color-palette']} areas={[
  <ShellPage name="Holzwerk Maier" headline="Handwerk mit Leidenschaft" cta?="Termin anfragen" photo? text?
    links={['Leistungen', 'Über uns', 'Kontakt']} services={['Küchen', 'Möbel nach Maß', 'Innenausbau']} />,
]} />   // the page is the SiteHero layout; links and services are the brief's words (required, no defaults)
```

### `AiSuggestion` (highlight)

`./uds/ionos/highlightCards`. Height ≈ 190. `badgeSrc={staticFile('ai-badge-m-aus.png')}` only when the Brand elements list `ai-badge-m-aus` (the card places the KI badge on its corner).

```tsx
<AiSuggestion label="KI-Vorschlag" title="Angebot nachfassen" text="Hannah Schmitt hat seit 9 Tagen nicht geantwortet." action="E-Mail-Entwurf öffnen" width?={340} badgeSrc? />
```

### `IncomingCall` (highlight)

`./uds/ionos/highlightCards`. Height ≈ 196. `badgeSrc={staticFile('ai-badge-m-aus.png')}` only when the Brand elements list `ai-badge-m-aus` (the card places the KI badge on its corner).

```tsx
<IncomingCall who="Laura Fischer" number="Eingehender Anruf · 11:05" take="KI nimmt an" result="Terminanfrage Rezept" subtitle="Notiert für Dr. Weber" width?={330} badgeSrc? />
```

### `StatusCard` (highlight)

`./uds/ionos/highlightCards`; a result or status with its pill (`ai`: what the AI did). Height ≈ 140, plus 34 per row. With `ai`, `badgeSrc={staticFile('ai-badge-m-aus.png')}` only when the Brand elements list `ai-badge-m-aus` (the card places the KI badge on its corner).

```tsx
<StatusCard title="Tobias Richter" line?="Online gebucht" glyph?="calendar" ai? check?           // check: rows tick themselves
  rows?={[{ glyph?: 'calendar', text: 'Di., 15. Dez. · 10:00', value?: '45 €' }]} pill="Bestätigt" width?={330} badgeSrc? />
```

### `ControlCard` (highlight)

`./uds/ionos/highlightCards`; the control the feature operates. Height ≈ 170.

```tsx
<ControlCard title="Arbeitsspeicher" label?="Cloud Server M" note?="Ohne Neustart" action?="Übernehmen" width?={320}
  steps?={['4 GB', '8 GB', '16 GB', '32 GB']} from?={1} to?={2}                // a slider dragged from → to, or:
  options?={[{ label: 'Wald', colour?: '#0B6E4F' }]} selected?={1} />          // 2–4 choices, one picked
```

### `DomainCard` (highlight)

`./uds/ionos/highlightCards`; a domain inside another screen. Height ≈ 150.

```tsx
<DomainCard domain="holzwerk-maier.de" tag="Verfügbar" price="Inklusive" note?="im Paket Plus" action="In den Warenkorb" width?={320} />
```

### `MobileSite` (highlight)

`./uds/ionos/MobileSite`; the customer site's mobile view at the frame's bottom-right corner, never a phone frame. `MobilePage` width 200 (178 on a canvas under 600 px high), its height round(width × 844 / 390) (433 / 385), `inside: 0.62` (0.7).

```tsx
<MobilePage width={200} pill?="Automatisch mobiloptimiert">
  <MobileSite name="Holzwerk Maier" headline="Handwerk mit Leidenschaft" text?="Möbel nach Maß aus Freiburg." cta="Termin anfragen"
    section?={{ title: 'Leistungen', items: ['Küchen', 'Möbelbau'] }} photo? />
</MobilePage>
```
