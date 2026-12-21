---
small: false
styles: [plain, opaque-embed]
stage: false
requires: [templates]
replaces: [uds-style-guide/rules/ionos-ai-features.md, uds-style-guide/rules/ionos-assets.md, uds-style-guide/rules/ionos-color-palette.md, uds-style-guide/rules/ionos-identity-principles.md, uds-style-guide/rules/ionos-typography.md, uds-ui-core/rules/ionos/composition.md, uds-ui-core/rules/ionos/asset-integration.md, uds-ui-core/rules/shared/surface-theme.md]
---

# IONOS large canvas: brand, type, AI, icons, assets

## Colour

- Lead with the blues: IONOS Blue `#003D8F`, Dark Blue `#0B2A63`, Dark Midnight `#001B41` (text on light), Blue Black `#02102B`, Cloud `#F4F7FA`, white. Sky `#11C7E6` is ONE focal accent (a key figure or a drawn accent), never a fill and never a hand-styled button. Amber `#FFAA00`, Green `#12CF76` and Rose `#FF6159` only for a status meaning; Purple `#D746F5` only as the AI accent. No other hues, no tinted brand blues.
- In code: a semantic token (`--surface-*` with its matching `--text-*`, `--border-*`, `--surface-semantic-*`) with a same-scheme hex fallback, or a literal hex for a brand-scale colour. Never a Figma path (`var(--brand/ionos-blue-600)` is dropped by the parser, fallback included) and never `var(--color-ai-*)`.
- What you draw follows `colorScheme` (light by default): never a hard-coded dark panel or gradient to look premium. The canvas outside the frame is the CANVAS line's (on a `background-full` hybrid the photo is the canvas; otherwise the TRANSPARENT-READY line's colour); `surface-subtlest` is never a chrome surface. No grid, dot or line-art backgrounds, no decorative lines.

## Type

Overpass for titles (16 px and up, Regular or Semibold, never Bold); Open Sans for body, labels, buttons and anything small, the default when unsure. `KitText` sets both; never a system font.

## AI, only when the brief is an AI feature

- The AI signature is the blue→magenta gradient `#095BB1 → #D746F5`, on genuine AI affordances only (a prompt, a generate action, an AI result); never on an ordinary CTA or a security, sale or status badge.
- The AI CTA is `<KitButton concept="ai">` and an AI icon action `<KitIconButton ai>`; never hand-build an AI button, gradient or glow. Every AI interaction shows a generating state (at least 10–15 frames) before the result fades in.
- A drawn AI badge carries the two-stop gradient (a gradient fill with white text, or gradient text); never flat purple, never the retired `#B410E7`. `ai-subtle` (`linear-gradient(120deg, var(--private-ai-subtle-start), var(--private-ai-subtle-end))`) is for a thinking indicator only. Never animate a gradient's angle.

## Icons

`system/` glyphs (a mask, coloured by `backgroundColor`) for controls and status; the `ionos/` product tier (full colour, no override) for the product or feature the asset is about. No emoji, no hand-drawn `<svg>` icon, no name outside the `# Icon name index` (`check` → `checkmark`, `close` → `xmark`, `edit` → `edit-square`, `menu` → `bars`, `mail` → `envelope`, `settings` → `gear`, `users` → `user-group`).

## Assets

Catalog assets are pre-copied: `<Img src={staticFile('<slug>.<format>')} />` only, at most 2–3, chosen by their description. A `[photo]` fills an image slot (`objectFit: 'cover'`); a `[website]` is the customer's site; an `[icon]` sits inline at 16–32 px. When no image fits: a `surface-subtle` block with a faint `KitIcon` image glyph.

## Setup

The root `div` carries `data-brand`, `data-platform` and `data-color-scheme` around `<ThemeProvider>` (it takes no props; there is no `Surface` component).

