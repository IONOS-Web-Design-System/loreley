---
small: false
styles: [plain]
stage: false
requires: [templates]
replaces: [uds-ui-core/rules/ionos/product-frame-color.md, uds-ui-core/rules/shared/frame-anatomy.md, uds-ui-core/rules/shared/wide-format.md, uds-wireframe/rules/shared/constrained-viewport.md, uds-wireframe/rules/shared/demonstration-frame.md, uds-wireframe/rules/shared/connector-line.md, uds-wireframe/rules/ionos/feature-pop-out.md, uds-wireframe/rules/ionos/ai-animations.md]
---

# IONOS frame choice (large canvas)

The product frame is one of two IONOS templates. Choose it in this order; the first match wins:

1. Small canvas (both sides ≤ 512 px): the small-format rules, not this one.
2. The frame shows a customer's website (a builder or editor brief, a site or shop the customer runs) → `ContainerShell`, with the site in its content container. It wins over 3: an AI website builder gets the shell.
3. An AI-related product, or a dashboard view (data overview, analytics, CRM or mail dashboard) → `AppWindow`.
4. Hosting or any other non-AI product → `ContainerShell`.

A mobile scenario stays a phone frame: `DeviceApp` with a listed phone `[mockup]` (its row's `file`, `size`, `screen`), else `AppWindow` with `device="phone"` at a phone's shape (about 9:19.5).

Import each template from `./uds/ionos/<Name>` (`ShellSite` from `./uds/ionos/ContainerShell`), the site layouts from `./uds/ionos/siteLayouts`. Pass only their props; never restyle them or draw a shell, header or rail of your own.

## The composition

ONE product frame (the chosen template) and ONE highlight frame, its sibling at the root, never inside it. Size and crop the frame by the canvas's shape as the examples do: a real window's shape (about 16:10, a phone about 9:19.5), never derived from the canvas; where it does not fit, it runs off the bottom (and, on square or tall canvases, the right) edge. On a wide canvas the frame sits in a centred band and the side margins stay empty: no filler, no stretched panel, no second cluster. Keep the pivot inside the canvas, at least ~6 % from every edge: the control acted on, everything that changes state, and the highlight; only static chrome and placeholder content may be cut.

Inside the frame: ONE real feature with the brief's `words:`; everything else is the template's skeleton or placeholder bars (`placeholder-bars.md`); at most ~8 real elements. A status chip is `KitPill`; a shape you draw for a status takes `--surface-semantic-*` / `--text-semantic-*`. AI icons: `filled-sparkles` (general), `filled-generative-write` (text), `filled-generative-wand` (images), `filled-chat-ai` (chat), `filled-envelope-ai` (mail), `filled-ai-phone` (calls); never `star`.

## The highlight frame

The user's input (the prompt, the control mid-click) or the one result the frame does not show, never a thumbnail of the frame; with a `movement:` it is the movement's moving part. It straddles the frame's bottom-left corner unless the layout or the movement names another corner: part over the frame, part outside it, placed from the frame, never from the canvas, never over the frame's centre, and fully inside the canvas. The frame is never smaller than the highlight. Its chrome follows `floating-card.md`; a floating AI prompt is the shipped `PromptWindow`. At most two secondary accents (a `KitPill`, a stat), smaller and also outside the frame. Motion: the frame settles first; the highlight then enters on the entrance curve and ends at exactly scale 1 before any typing. An AI generating moment: `KitSkeleton shape="text"` lines crossfade into the generated `KitText` by opacity on parent divs, a hidden ghost copy reserving the height.

## ContainerShell

- `areas`: one to three containers, the work surface first: the customer's site, the hosting panel or the editor. Add one or two panels beside it only when the moment needs them. `areaDirection="column"` stacks them.
- A customer's site goes in `<ShellSite>`: ONE layout from `siteLayouts` (`SiteHero`, `ShopGrid`, `BookingSplit` or `PortfolioGallery`) with the customer's name and words. It is the site's own design: add none of yours, and never scale or wrap it yourself. A catalog site the CLIENT SITE line names fills the work surface instead.
- `railIcons`, up to 6 of: `performance`, `layout`, `pen`, `image`, `color-palette`, `chat`, `server`, `database`, `cloud`, `globe`, `shield`, `lock`, `envelope`, `cart`, `contacts`, `user-group`, `gear`, `home`, `document`, `folder`, `calendar`. Choose and order them to match the product's navigation (hosting: `server`, `database`, `globe`, `shield`); else leave the default.
- The work surface runs past the shell's bottom edge (`cutBottom`, the default): keep the feature in its upper part.

## AppWindow

For an AI product or a dashboard view. `productName`: the product's name without "IONOS" (the bar shows the logo); the blue bar is the frame's header. `layout`:
- `dashboard`: the figures the copy names first, the feature's card last; the template fills the other cells with skeleton.
- `chat`: an assistant's messages as children, `input` the field's placeholder.
- `list`: an inbox or any list, its rows first; skeleton rows follow.
- none: an app screen you lay out in the body.

## Precedence

The templates' own chrome and layouts (the shell's dark gradient, rail and containers; the rail's glyphs; AppWindow's blue header and its dashboard and list layouts) override `visual-language.md` and the light default of `surface-theme.md` for those parts only. Everything you draw yourself follows them; a customer's site keeps its own design.

## Examples

A builder: the customer's site in the shell, the feature in the highlight frame.

```tsx
// ContainerShell, ShellSite: './uds/ionos/ContainerShell'; SiteHero: './uds/ionos/siteLayouts'
const frame = useCurrentFrame();
const { width, height, durationInFrames: d } = useVideoConfig();
const still = false; // true on a still: every progress is then 1
const enter = still ? 1 : interpolate(frame, [0.25 * d, 0.45 * d], [0, 1],
  { easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
// width, left share: wide (a centred band), landscape, square, tall (bleed right); 16:10
const r = width / height;
const [ws, xs] = r >= 2.2 ? [0.5, 0.25] : r >= 1.25 ? [0.72, 0.14] : r > 0.8 ? [1.16, 0.39] : [1.3, 0.08];
const w = Math.round(width * ws), h = Math.round(w / 1.6), x = width * xs, y = Math.max(32, (height - h) / 2);
<AbsoluteFill>
  <div style={{ position: 'absolute', left: x, top: y }}>
    <ContainerShell width={w} height={h} railIcons={['layout', 'pen', 'image', 'color-palette']} areas={[
      <ShellSite>
        <SiteHero name={texts.site} headline={texts.headline} cta={texts.cta} />
      </ShellSite>,
    ]} />
  </div>
  <div style={{ position: 'absolute', left: Math.max(0.06 * width, x - 72), bottom: Math.max(0.06 * height, height - y - h - 24),
    width: Math.round(Math.min(w, width) * 0.45), opacity: enter, transform: `translateX(${(enter - 1) * 80}px)` }}>
    {/* the highlight frame (floating-card.md): the feature's prompt or control */}
  </div>
</AbsoluteFill>
```

An AI CRM dashboard.

```tsx
// AppWindow: './uds/ionos/AppWindow'
const frame = useCurrentFrame();
const { width, height, durationInFrames: d } = useVideoConfig();
const still = false; // true on a still: every progress is then 1
const ready = still ? 1 : interpolate(frame, [0.3 * d, 0.5 * d], [0, 1],
  { easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
const r = width / height; // as above
const [ws, xs] = r >= 2.2 ? [0.5, 0.25] : r >= 1.25 ? [0.72, 0.14] : r > 0.8 ? [1.16, 0.39] : [1.3, 0.08];
const w = Math.round(width * ws), h = Math.round(w / 1.6), x = width * xs, y = Math.max(32, (height - h) / 2);
<AbsoluteFill>
  <div style={{ position: 'absolute', left: x, top: y }}>
    <AppWindow productName={texts.product} width={w} height={h} layout="dashboard">
      <div style={{ padding: 16 }}>{/* a figure the copy names */}</div>
      <div style={{ padding: 16, opacity: ready }}>{/* the AI feature: a lead summary, its words */}</div>
    </AppWindow>
  </div>
</AbsoluteFill>
```
