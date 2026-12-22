---
small: false
styles: [opaque-embed]
stage: false
requires: [templates]
replaces: [uds-ui-core/rules/ionos/product-frame-color.md, uds-ui-core/rules/shared/frame-anatomy.md, uds-ui-core/rules/shared/wide-format.md, uds-wireframe/rules/shared/constrained-viewport.md, uds-wireframe/rules/shared/demonstration-frame.md, uds-wireframe/rules/ionos/feature-pop-out.md, uds-ui-core/rules/ionos/image-backdrop.md, uds-wireframe/rules/shared/floating-card.md, uds-wireframe/rules/shared/placeholder-bars.md]
---

# IONOS large hybrid (a photo with UI)

On `background-*` and `floating-card` the photo is the one frame (the canvas or its style's card) and the UI floats over it: no product window, shell or skeleton page.

On `interface-asset` and `inline-asset` the one frame is the interface their embed rule describes, the photo in its slot.

The photo is the offered file by its literal name, `<Img src={staticFile('<slug>.png')} style={{ objectFit: 'cover' }} />` with the asset list's slug, never a name built from `imageSlug` or a variable; on `background-full` it fills the whole canvas, else the card or slot its style gives it.

Every panel and row carries real words, the brief's (plausible sample words in its language where it has none), each within its budget, shortened to fit and keeping its meaning: never a skeleton bar, whatever the brief or an embed rule says of placeholder bars. The floating pieces are shipped:
- an AI result or suggestion (an AI assistant and what it wrote): `AiSuggestion`, the brief's parts as its props, as the embed rule's card or panel, never a panel of kit parts (`KitCard`, tabs, toggles, fields); a confirmation, status or result: `StatusCard` (both from `./uds/ionos/highlightCards`); chat messages: 2–4 `ChatBubble`s (`./uds/ionos/ChatBubble`; `from="self"` the person's, `from="ai"` the AI's reply, each with its `text`) on a white panel; each card or panel in an absolute `div` of yours that only places and enters it;
- a prompt (an embed rule's prompt bubble too): the shipped `PromptWindow`, a root child placed by its own `left` and `bottom` (animate only its `bottom` and a `promptText` slice), never in a `div` of yours and never a drawn field with an AI button.

```tsx
<AiSuggestion label="KI-Vorschlag" title="Angebot nachfassen" text="Hannah Schmitt hat seit 9 Tagen nicht geantwortet." action="E-Mail-Entwurf öffnen" width?={340} badgeSrc? photo? />
// budgets AiSuggestion: label ≤ 50, title ≤ 54, text ≤ 60, action ≤ 34
<StatusCard title="Tobias Richter" line?="Online gebucht" glyph?="calendar" ai? check?           // check: rows tick themselves
  rows?={[{ glyph?: 'calendar', text: 'Di., 15. Dez. · 10:00', value?: '45 €' }]} pill="Bestätigt" width?={330} badgeSrc? photo? />
// budgets StatusCard: title ≤ 50, line ≤ 40, rows[].text ≤ 36, rows[].value ≤ 16, pill ≤ 24
```

`badgeSrc={staticFile('ai-badge-m-aus.png')}` only when the Brand elements list `ai-badge-m-aus`. A panel you build (the chat's, a mini-toolbar): an opaque white panel (`var(--surface-base, #FFFFFF)`), radius 16, no border, the neutral shadow `0 16px 48px rgba(0,0,0,0.35)`, its content directly in it, the AI glow only on its AI button. AI icons: `filled-sparkles` (general), `filled-generative-write` (text), `filled-generative-wand` (images), `filled-chat-ai` (chat), `filled-envelope-ai` (mail), `filled-ai-phone` (calls); never `star`.
