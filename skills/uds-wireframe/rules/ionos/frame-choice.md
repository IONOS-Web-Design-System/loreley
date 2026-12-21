---
small: false
styles: [plain]
stage: false
requires: [templates]
replaces: [uds-ui-core/rules/ionos/product-frame-color.md, uds-ui-core/rules/shared/frame-anatomy.md, uds-ui-core/rules/shared/wide-format.md, uds-wireframe/rules/shared/constrained-viewport.md, uds-wireframe/rules/shared/demonstration-frame.md, uds-wireframe/rules/shared/connector-line.md, uds-wireframe/rules/ionos/feature-pop-out.md, uds-wireframe/rules/ionos/ai-animations.md, uds-wireframe/rules/shared/floating-card.md, uds-wireframe/rules/shared/placeholder-bars.md]
---

# IONOS frame choice (large canvas)

The product frame is one of two IONOS templates. A layout the brief names (`layout:`, ionos/layouts.md) draws its own frame; the order below picks a layout's variant and the frame of a free composition. The first match wins:

1. Small canvas (both sides ≤ 512 px): the small-format rules, not this one.
2. The frame shows a customer's website (a builder or editor brief, a site or shop the customer runs) → `ContainerShell`, with the site page on it. It wins over 3: an AI website builder gets the shell.
3. An AI-related product, or a dashboard view (data overview, analytics, CRM or mail dashboard) → `AppWindow`.
4. Hosting or any other non-AI product → `ContainerShell`.

A layout keeps this order: an AI product's screen is never the `Console` (its hosting, compliance or "one vendor, one contract" claim is `Dashboard` or `MasterDetail`, in the app window); the Console is a non-AI cloud, server or hosting product's.

A mobile app scenario stays a phone frame: `DeviceApp` with a listed phone `[mockup]` (its row's `file`, `size`, `screen`), else `AppWindow` with `device="phone"` at a phone's shape (about 9:19.5). A customer's website never: its mobile view is a highlight (below).

Import each template from `./uds/ionos/<Name>` (`CompactFrame` from `./uds/ionos/compactFrame`, `ShellPage` from `./uds/ionos/ContainerShell`, the cards from `./uds/ionos/highlightCards`). Pass only their props; never restyle them or draw a shell, header or rail of your own.

## The composition

ONE product frame and ONE highlight frame; no filler and no second cluster. A layout the brief names and its card are placed by `CompactFrame` (at the layout's own size: set none): it sizes the window from the canvas, puts the card on the layout's corner, keeps both on the canvas and enters them. Never size, crop or move them yourself.

```tsx
<CompactFrame size?="M" corner?="bottom-left" highlight?={{ node: card, width: 340, height: 190, inside? }}>
  {(w, h) => /* the layout, or the chosen template, at width={w} height={h} */}
</CompactFrame>
// size: the layout's default without it (set none); a shipped card is placed by its own box
```

A shipped card is placed by its own box (`width` / `height` count for a card you build), `inside` its share inside the window. A layout draws its frame and its motion and takes only the brief's words: add nothing inside it. Without a layout the frame is the chosen template in a real window's shape (about 16:10; a phone frame keeps its phone shape, about 9:19.5), centred, as the FRAME SHAPE line says when there is one: ONE real feature with the brief's `words:`, the template's own skeleton around it, at most ~8 real elements and at most one "more rows" hint (`KitSkeleton shape="text"`), never skeleton bars. A status chip is `KitPill`; a shape you draw for a status takes `--surface-semantic-*` / `--text-semantic-*`. AI icons: `filled-sparkles` (general), `filled-generative-write` (text), `filled-generative-wand` (images), `filled-chat-ai` (chat), `filled-envelope-ai` (mail), `filled-ai-phone` (calls); never `star`.

## The highlight frame

The user's input (the prompt, the control mid-click) or the one result the frame does not show, never a thumbnail of the frame; with a `movement:` it is the movement's moving part. It straddles the frame's bottom-left corner unless the layout or the movement names another corner: part over the frame, part outside it, never over the frame's centre, fully inside the canvas. It is the card the brief's `highlight:` names; a floating AI prompt is the shipped `PromptWindow`. With a named layout the highlight, a `PromptWindow` included, is always `CompactFrame`'s `highlight`, never placed beside it (a `PromptWindow` there: `left={0} bottom={0}` in a `div` of that `height`, `position: 'relative'`). A card you build (no card named): an opaque white panel (`var(--surface-base, #FFFFFF)`), radius 16, no border, the neutral shadow `0 16px 48px rgba(0,0,0,0.35)`, its content directly in it, the AI glow only on its AI button. At most two secondary accents (a `KitPill`, a stat), smaller and also outside the frame. An AI generating moment: `KitSkeleton shape="text"` lines crossfade into the generated `KitText` by opacity on parent divs, a hidden ghost copy reserving the height.

## ContainerShell

- `areas`: one to three containers, the work surface first: the hosting panel or the editor. Add one or two panels beside it only when the moment needs them. `areaDirection="column"` stacks them.
- A customer's website is its page directly on the shell, no light area: `areas={[<ShellPage … />]}`, `<ShellPage name headline links services cta? photo? text? />` with the customer's name and words (`links`, `services`: the brief's). It is the site's own design: add none of yours. Its mobile view is the `MobileSite` highlight at the frame's bottom-right corner, never a phone frame or a second page in the frame.
- `railIcons`, up to 6 of: `performance`, `layout`, `pen`, `image`, `color-palette`, `chat`, `server`, `database`, `cloud`, `globe`, `shield`, `lock`, `envelope`, `cart`, `contacts`, `user-group`, `gear`, `home`, `document`, `folder`, `calendar`. Choose and order them to match the product's navigation (hosting: `server`, `database`, `globe`, `shield`); else leave the default.
- The work surface runs past the shell's bottom edge (`cutBottom`, the default): keep the feature in its upper part.

## AppWindow

For an AI product or a dashboard view without a layout. `productName`: the product's name without "IONOS" (the bar shows the logo); the blue bar is the frame's header. `layout`:
- `dashboard`: the figures the copy names first, the feature's card last; the template fills the other cells with skeleton.
- `chat`: an assistant's messages as children, `input` the field's placeholder.
- `list`: an inbox or any list, its rows first; skeleton rows follow.
- none: an app screen you lay out in the body.

## Precedence

The templates' own chrome and layouts (the shell's gradient, rail and containers; the rail's glyphs; AppWindow's blue header and its dashboard and list layouts; the app-frame layouts and cards) override `visual-language.md` and the brand rules' light default for those parts only. Everything you draw yourself follows them; a customer's site keeps its own design.

## Example

The `Console` layout the brief names (`layout: Console; highlight: ControlCard`) at `CompactFrame`'s default size, its words in `texts`.

```tsx
// CompactFrame: './uds/ionos/compactFrame'; Console: './uds/ionos/Console'; ControlCard: './uds/ionos/highlightCards'
<AbsoluteFill style={{ background: transparent ? 'transparent' : '#0B2A63' }}>
  <CompactFrame corner="bottom-right" highlight={{ width: 320, height: 170, node: (
    <ControlCard title={texts.control ?? ''} label={texts.server ?? ''} steps={[texts.step1 ?? '', texts.step2 ?? '', texts.step3 ?? '']}
      from={0} to={1} action={texts.action ?? ''} width={320} />) }}>
    {(w, h) => <Console width={w} height={h} title={texts.server ?? ''} metrics={[[texts.cpuLabel ?? '', texts.cpu ?? ''], [texts.ramLabel ?? '', texts.ram ?? '']]}
      chart={{ label: texts.chart ?? '', values: [22, 30, 28, 46, 38, 52] }} />}
  </CompactFrame>
</AbsoluteFill>
```
