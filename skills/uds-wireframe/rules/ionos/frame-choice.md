---
small: false
styles: [plain, opaque-embed]
stage: false
requires: [templates]
---

# IONOS frame choice (large canvas)

The product frame is one of two IONOS templates. Choose it in this order; the first match wins:

1. Small canvas (both sides ≤ 512 px): the small-format rules, not this one.
2. The frame shows a customer's website (a builder or editor brief, a site or shop the customer runs) → `ContainerShell`, with the site in its content container. It wins over 3: an AI website builder gets the shell.
3. An AI-related product, or a dashboard view (data overview, analytics, CRM or mail dashboard) → `AppWindow`.
4. Hosting or any other non-AI product → `ContainerShell`.

A mobile scenario stays a phone frame: `DeviceApp` with a listed phone `[mockup]` (its row's `file`, `size`, `screen`), else a phone-shaped frame.

Import each template from `./uds/ionos/<Name>`, the site layouts from `./uds/ionos/siteLayouts`. Pass only their props; never restyle them or draw a shell, header or rail of your own.

## The composition

The chosen template is the one product frame of `demonstration-frame.md`; size and crop it like any product frame (its own ~16:10 shape, `frame-anatomy.md`). The optional highlight frame (`floating-card.md`, `feature-pop-out.md`) is its sibling at the root, never inside it. The frame is never smaller than the highlight.

## ContainerShell

- `areas`: one to three containers, the work surface first: the customer's site, the hosting panel or the editor. Add one or two panels beside it only when the moment needs them (settings, a status); the shell allows them despite `demonstration-frame.md`'s "no multiple panels". `areaDirection="column"` stacks them.
- The customer's site: when the CLIENT SITE line names a catalog site, that image fills the work surface. Otherwise ONE layout from `siteLayouts` (`SiteHero`, `ShopGrid`, `BookingSplit` or `PortfolioGallery`) with the customer's name and words; it is the site's own design, so add none of yours. The layouts are drawn about 240 px wide: wrap yours as the first example does (scaled, padded, `BleedInset`), or its hero vanishes.
- `railIcons`: only `performance`, `layout`, `pen`, `image`, `color-palette`, `chat`. Choose and order them to match the product's navigation when the copy names it; else leave the default.
- The work surface runs past the shell's bottom edge (`cutBottom`, the default): keep the feature in its upper part. A site layout takes `cutBottom={false}`: its headline sits low.

## AppWindow

For an AI product or a dashboard view. `productName`: the product's name without "IONOS" (the bar shows the logo); the blue bar is the frame's header. `layout`:
- `dashboard`: the figures the copy names first, the feature's card last; the template fills the other cells with skeleton.
- `chat`: an assistant's messages as children, `input` the field's placeholder.
- `list`: an inbox or any list, its rows first; skeleton rows follow.
- none: an app screen you lay out in the body.

## Precedence

For the shell and its containers only, this rule overrides `visual-language.md`'s "no border, no shadow; shadow only on what floats" and `product-frame-color.md`'s light shell: the shell keeps its dark gradient, the containers their fill and shadow. Inside a container the visual language holds, and a customer's site keeps its own design.

## Examples

A builder: the customer's site in the shell, the feature in the highlight frame.

```tsx
// ContainerShell: './uds/ionos/ContainerShell'; SiteHero: './uds/ionos/siteLayouts'; BleedInset: './uds/ionos/windowInset'
const frame = useCurrentFrame();
const { width, height, durationInFrames: d } = useVideoConfig();
const still = false; // true on a still: every progress is then 1
const enter = still ? 1 : interpolate(frame, [0.25 * d, 0.45 * d], [0, 1],
  { easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
const w = Math.round(width * 0.72), h = Math.round(w / 1.6);
const k = w / 300; // the site layout's scale
<AbsoluteFill>
  <div style={{ position: 'absolute', left: width - w - 48, top: Math.max(32, (height - h) / 2) }}>
    <ContainerShell width={w} height={h} railIcons={['layout', 'pen', 'image', 'color-palette']} cutBottom={false} areas={[
      <BleedInset.Provider value={12}>
        <div style={{ width: `${100 / k}%`, height: `${100 / k}%`, padding: 12, boxSizing: 'border-box', transform: `scale(${k})`, transformOrigin: '0 0' }}>
          <SiteHero name={texts.site} headline={texts.headline} cta={texts.cta} />
        </div>
      </BleedInset.Provider>,
    ]} />
  </div>
  <div style={{ position: 'absolute', left: width - w - 120, bottom: 64, opacity: enter, transform: `translateX(${(enter - 1) * 80}px)` }}>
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
const w = Math.round(width * 0.72), h = Math.round(w / 1.6);
<AbsoluteFill>
  <div style={{ position: 'absolute', left: width - w - 48, top: Math.max(32, (height - h) / 2) }}>
    <AppWindow productName={texts.product} width={w} height={h} layout="dashboard">
      <div style={{ padding: 16 }}>{/* a figure the copy names */}</div>
      <div style={{ padding: 16, opacity: ready }}>{/* the AI feature: a lead summary, its words */}</div>
    </AppWindow>
  </div>
</AbsoluteFill>
```
