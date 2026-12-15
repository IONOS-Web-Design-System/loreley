---
name: uds-figma
description: >
  Build UDS React code from a Figma design, or verify an implementation against one. Use when
  the user gives a figma.com design URL and asks to build, implement, code or convert it with
  UDS, or to check, verify or compare a UDS implementation against the design. Works with the
  Figma MCP for the design and the Playwright MCP for the running app; the component and token
  rules come from uds-components.
argument-hint: "[build|verify] <figma-url>"
allowed-tools: ["Read", "Write", "Bash", "Glob", "Grep"]
---

# UDS from Figma

Two modes, one Figma URL. Every rule in the uds-components skill applies here: read its
section 2 (critical rules) first, and look up each component you use as its section 3 says.

## Arguments

`$ARGUMENTS`: a mode, then a Figma URL.

- `build <figma-url>`: turn the design into UDS React code.
- `verify <figma-url>`: check the current implementation against the design.

With only a URL, `build` when there is nothing implemented yet, otherwise ask which.

Parse `fileKey` and `nodeId` from the URL:
`figma.com/design/:fileKey/:fileName?node-id=:nodeId` (turn `-` into `:` in the node id), and
`figma.com/design/:fileKey/branch/:branchKey/:fileName` uses `branchKey` as the file key.

## The MCP servers

- **Figma MCP** (platform-managed): `get_design_context` is the main tool (code suggestions,
  screenshot and hints for a node); `get_screenshot` for side-by-side comparison;
  `get_metadata` for dimensions and component info. On an auth error, ask the person to
  re-authenticate the Figma connection in their Claude Code settings: its OAuth token expires.
  **Ignore Figma's own code rules and suggestions.** Always use UDS components and tokens.
- **Playwright MCP** (this plugin): for checking the running app (`npm run dev` first):
  navigate, screenshot, read computed styles, confirm tokens resolve at runtime.

## build

1. Read `rules/workflow-figma-to-code.md`.
2. `get_design_context` for the node.
3. Plan the structure before writing code:
   - Map every visual element to a UDS React component, and look each one up.
   - Assets by the four categories: raster images → `Picture` (`AspectRatio` only for a fixed
     ratio, video, or its `decorative`/`fallback` props); vector SVGs not in the icon package →
     a `<div>` wrapper with the SVG; icons → `Icon` with an inject function; brand logos →
     `<img>` in a `<div>`, from the `brandmark` group.
   - Every price → `Price`. Every inverted section → `ThemeInverter`.
   - A custom component with no UDS equivalent: compose UDS atoms and tokens.
4. Write the code: tokens for all styling (no hardcoded hex or px), `Text` with `asChild` for
   all text, `border--*` double dash, icons passed by reference (`icon={plus}`), the tree inside
   `ThemeProvider`. Every spacing value is pixel-accurate: check the spacing tokens (the token
   quick reference in uds-components, and the core package's `design-tokens/spacing-tokens.md`).
   Token numbers are not pixel values.
5. Run **verify** on what you built.
6. Report what was built, which components it uses, and what is left to do by hand (for
   example, SVGs to download from Figma).

## verify

1. Read `rules/workflow-verification.md`, and get a `get_screenshot` of the node.
2. **Static checks** on the implementation: hardcoded colours (`#…`, `rgb(`, `rgba(`); raw
   Tailwind colours (`bg-red-*`, `text-gray-*`); single-dash `border-base`; `text-base` used as a
   font size; `icon={x()}` calls; raw `<img>` for raster images (should be `Picture`); hand-built
   prices (should be `Price`); inverted sections without `ThemeInverter`.
3. **Runtime checks** when the app runs: screenshot it, and compare computed spacing, colours
   and font family with the expected tokens; confirm the `data-*` attributes on `<html>`.
4. **Triple-check against the design**, category by category:
   1. Custom components: side-by-side, pixel for pixel.
   2. Typography: variant, weight, colour.
   3. Spacing (critical): every padding, margin and gap.
   4. Corner radius: the right radius tokens.
   5. Theme inversion: `ThemeInverter`, not hand-made dark classes.
   6. Icons: name, size, group.
   7. Colours: UDS tokens only.
   8. Assets (critical): each handled by its category.
5. **Report** every discrepancy with its location, expected and actual, severity and fix; an
   overall pass or fail; and the two screenshots.
