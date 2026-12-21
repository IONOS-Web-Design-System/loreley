---
name: uds-components
description: >
  The rules for building UIs with UDS (Universal Design System) components and tokens,
  and how to look up any component's props and usage. Use when the user asks to build,
  implement, or code a UI with UDS components, look up a component, understand design
  tokens or theming, or whenever "@ionos-web-design-system" appears in code. Triggers on
  mentions of ThemeProvider, ThemeInverter, design tokens, spacing tokens, or multi-brand
  theming. For Figma-to-code and verification see uds-figma; for project setup see
  uds-setup.
---

# UDS components

The rules for implementing UIs with the UDS (Universal Design System), and how to
look up each component. UDS is a token-driven, multi-brand design system supporting 8 brands, 2
platforms, and 2 color schemes (32 theme combinations). All visual properties
adapt automatically when theme attributes change.

## 1. Reading Order

1. **This file**: the critical rules (section 2), how to look a component up
   (section 3) and the theme variants (section 5).
2. **Every component or hook you use**: look it up (section 3). Never from memory.
3. **Tokens**: `rules/quick-ref-tokens.md`, then the core package's guidelines
   (`design-tokens/*.md`) for the full tables.
4. **Typography**: `rules/quick-ref-typography.md`.
5. **Icons**: `rules/quick-ref-icons.md`, `rules/icon-groups.md` and
   `rules/core-icon-name-lookup.md`; data-driven icon names:
   `rules/use-dynamic-icon.md`.
6. **The AI gradient**: `rules/ai-gradient.md`.
7. **Common mistakes**: `rules/common-mistakes.md`.
8. **Figma to code, and checking a build against Figma**: the uds-figma skill.

## 2. Critical Rules

### ALWAYS

- Use UDS React components — never rebuild from raw HTML/CSS.
- Map every design element to a UDS React component whenever possible. If no
  matching UDS component exists, implement a custom component using UDS design
  tokens primarily.
- Look each component up before using it, never from memory: its props and
  examples in the UDS docs MCP (`docs-show`), and its usage guidelines on its
  UDS guidelines page (the installed package's `guidelines/` folder in code, the
  component's page in a Claude design system).
- For bullet lists and rich text content, primarily use the `Text` component
  with markdown string syntax — it automatically renders ordered lists
  (`1. ...`) as `BulletIndex`, unordered lists with `[c]` marker (`- [c] ...`)
  as `BrandCheckmark`, and plain unordered lists (`- ...`) as styled bullets.
  See `rules/quick-ref-typography.md` for examples.
- For brand logo assets, do NOT use the `Icon` component — brand logos need
  exact Figma dimensions, not icon sizing. Instead, wrap a native `<img>` tag
  inside a `<div>` container sized to match the Figma design. Import the SVG
  from the `brandmark` icon group (`@ionos-web-design-system/icon/brandmark`)
  and choose the Light/Dark variant matching the active color scheme (e.g.,
  `ionosLight` for light mode, `ionosDark` for dark mode).
- Import core brand CSS, platform CSS, and
  `'@ionos-web-design-system/react/style.css'` in the **CSS entry file** (e.g.,
  `index.css`), never in `App.tsx` or any JS/TS file.
- Wrap all output in `<ThemeProvider>`.
- When the UI opens modals, popovers or menus, or shows toasts or banners, mount
  **one** `OverlayProvider` (`'@ionos-web-design-system/react/overlay'`) at the
  app root, inside `ThemeProvider` and the app's own providers (router, i18n,
  state). Open overlays with `useModal` / `usePopover` / `useMenu` /
  `useContextMenu`, and notify with `toast()` / `banner()` from `./overlay`.
  See `components/overlay.md` in the react package's guidelines.
- Use UDS token classes for all colors, spacing, and borders.
- Use the `Text` component with `asChild` for all styled text (headings, body,
  inline).
- Use the border double-dash convention in Tailwind v4: `border--base`, not
  `border-base`.
- Verify icon names against `icon-names.json` before importing — NEVER guess.
  See `rules/core-icon-name-lookup.md` for inline lists and the lookup
  procedure.
- Pass icon inject functions directly to `icon` props as references:
  `icon={plus}`.
- For **dynamic/data-driven icon names** (CMS content, API responses,
  configurable dashboards), use `useDynamicIcon` instead of static imports.
  Use the per-icon group loader
  (`@ionos-web-design-system/icon/{group}/loader`), defined at module scope, and
  pass the kebab-case name string.
  See `rules/use-dynamic-icon.md` and `rules/quick-ref-icons.md` for the
  decision tree.
- **Distinguish `ButtonIcon` from `Button` icon-only mode.** They look similar
  but are different components with different sizes, tokens, and features. When
  Figma shows an icon-only button, check the Figma component name/layer to
  determine which one to use. See the decision tree below.
- Use `Button` or `Link` with `asChild` for all anchor (`<a>`) elements; apply
  all styling on the component itself, never on the `<a>` child:

  ```tsx
  // Correct
  <Button concept="brand" asChild><a href="/signup">Get Started</a></Button>

  // Wrong
  <Button asChild><a href="/signup" className="text-brand-primary">Get Started</a></Button>
  ```

- Use `ThemeInverter` to wrap any section/card that has a visually inverted
  color mode (e.g., dark sections on a light page). Never manually apply dark
  surface colors to simulate visual inversion. See section 5.
- Set text color only via the `color` prop on the `Text` component — never on
  child elements inside `asChild`.
- Use the `Price` component for all pricing displays — never build price layouts
  manually.
- Use `Picture` for all **raster** images/media from Figma (photos, screenshots,
  PNGs, JPGs) — never raw `<img>` tags for raster assets. Provide multi-format
  variants (AVIF/WebP/JPEG) via `ImageProps` for LCP/hero images and set
  `width`/`height` to prevent CLS. Use `AspectRatio` **only** for fixed-ratio
  containers, video, or when you need the `decorative`/`fallback` props (compose
  `Picture` inside an aspect-ratio wrapper when you need both).
- For vector SVG assets NOT in the UDS icon package (illustrations, decorative
  graphics), download the SVG from Figma and use inline SVG or `<img>` per the
  Figma MCP suggestions. Do NOT wrap SVGs in `AspectRatio` or `Picture`.

### ButtonIcon vs Button Icon-Only — Decision Tree

```
Icon-only button detected in Figma -->
  1. Check the Figma component/layer name:
     - "ButtonIcon" or "Button Icon" → use <ButtonIcon>
     - "Button" with icon-only variant → use <Button icon={...}>
  2. If unclear, check these differentiators:
     - Has badge counter?          → <ButtonIcon> (count prop)
     - Needs xSmall size?          → <ButtonIcon> (exclusive size)
     - Needs concept/variant?      → <Button icon={...}> (brand/monochrome/ai concept)
     - Standalone icon action?     → <ButtonIcon> (dedicated, accessible)
     - Part of a button group?     → <Button icon={...}> (consistent with siblings)
  3. Size comparison (they are NOT interchangeable):
     ButtonIcon sizes: xSmall (24px), small (28px), medium (32px), large (40px)
     Button sizes:     small (token-based), medium (token-based), large (token-based)
  4. When in doubt, prefer <ButtonIcon> for standalone icon actions —
     it enforces accessibility (required iconTitle) and has purpose-built sizing.
```

### NEVER

- Use raw Tailwind colors (`bg-red-500`, `text-gray-700`) — always use UDS
  semantic tokens (`bg-surface-semantic-danger`, `text-muted`).
- Use `text-base` for font sizing — in UDS, `text-base` is a text **color**
  token. Use the `Text` component with `variant="body"` for body text.
- Call icon functions manually — pass as reference: `icon={bell}` not
  `icon={bell()}`.
- Assume or guess icon import names — always verify first.
- Hardcode color values (`#fff`, `rgb(...)`) — use token classes instead.
- Use wildcard CSS imports (`brands/*`, `platforms/*`) when deploying for a
  single brand — import only the specific brand/platform.
- Custom-style child elements inside `asChild` — `Text`, `Button`, `Link`, and
  all `asChild` components must have all visual customization on the component
  itself, not its child.
- Use `useDynamicIcon` for icons known at build time — it loads the entire
  barrel (no tree-shaking). Use static named imports instead:
  `import { bell } from '.../icon/system'`.
- Create barrel loader functions inside component render bodies — define them at
  module scope for stable WeakMap caching.
- Build price displays manually — always use the `Price` component.
- Use `Dropdown` / `DropdownItem` in new code — they are deprecated. Use
  `Selectbox` / `SelectboxItem` from `'.../react/selectbox'` instead.
- Use `Selectbox` / `Dropdown` for a menu of **actions** (edit, delete) — use
  `MenuDropdown` (`'.../react/menu-dropdown'`), opened with `useMenu` or
  `useContextMenu`. Selectbox picks a value.
- Use the deprecated `Card` component — it is archived. Use `CardMedia`,
  `CardTariff`, `TileDomain`, or compose `Box` + primitives instead.
- Use raw `<img>` tags for **raster** assets from Figma (photos, screenshots,
  PNGs, JPGs) — always use `Picture` for raster images. Reach for
  `AspectRatio` only when a fixed aspect-ratio container, video, or the
  `decorative`/`fallback` props are required.

## 3. Looking a component up

UDS documents every component in two places, and each is the one source for its part.

- **Props, types, defaults and example code: the UDS docs MCP** (`uds-docs`, which
  this plugin connects). `docs-list` lists the components and their ids. `docs-show`
  with an id and `storybookId: "react"` returns the description, the props generated
  from the code, and story code; `docs-show-story` shows one more variant.
- **When and how to use it, do and don't: the UDS guidelines.** In a code project
  they are in the installed package:
  `node_modules/@ionos-web-design-system/react/guidelines/components/<name>.md`, with
  `Guidelines.md` beside it as the component index, and tokens and utilities in
  `node_modules/@ionos-web-design-system/core/guidelines/`. Without the package, the
  docs MCP's description is the fallback.

When they disagree about a prop, trust the code (the docs MCP, or the installed
package's types) over a hand-written props table. In a code project the installed
version decides: if the docs MCP shows a prop the installed package lacks, the
package is older, so use what it has and say so. Never use a component from memory.

## 4. Quick References

Short reference tables the plugin keeps, loaded on demand:

- **Token naming & Tailwind mapping**: `rules/quick-ref-tokens.md` (variable
  translation, category prefixes, border double-dash convention)
- **Typography**: `rules/quick-ref-typography.md` (Text decision tree, color props,
  markdown list syntax)
- **Icons**: `rules/quick-ref-icons.md` (9 groups, static vs dynamic loading
  decision tree)
- **Common mistakes**: `rules/common-mistakes.md` (WRONG/CORRECT pairs with
  explanations)

## 5. Theme Variants

UDS provides custom Tailwind variants for theme-aware conditional styling:

- **Brand variants:** `ionos:`, `strato:`, `fasthosts:`, `homepl:`, `strefa:`,
  `udag:`, `world4you:`, `arsys:`
- **Platform variants:** `comfortable:`, `compact:`
- **Color scheme variants:** `light:`, `dark:`

**Warning:** The `dark:` variant intentionally overrides Tailwind's built-in
dark mode. It only works with `data-color-scheme="dark"` attribute, NOT
`@media (prefers-color-scheme: dark)`.

Use `ThemeInverter` for sections that must appear in the opposite color scheme.
Use `forceColorScheme="dark"` for sections that must always be dark. Never
manually apply dark surface classes to create visual inversion.

> Code examples and `forceColorScheme` details: ThemeInverter's guidelines (section
> 3), and `tailwind-variants.md` in the core package's guidelines.

## 6. Figma to Code and Verification

Building from a Figma design and checking the build against it live in the uds-figma
skill (`/loreley:uds-figma build|verify <figma-url>`). Every rule above applies there.
