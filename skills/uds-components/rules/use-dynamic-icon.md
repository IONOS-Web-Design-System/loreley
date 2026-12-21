# useDynamicIcon

Hook for loading **one icon by string name** at runtime, for icon names that come
from data (CMS, API, config). Icons known at build time use static named imports
(tree-shakeable, zero runtime cost) and never this hook.

The full API, loader definitions and examples live in the installed package's
guidelines: `node_modules/@ionos-web-design-system/react/guidelines/hooks/use-dynamic-icon.md`
(or the UDS docs MCP, `Utilities/useDynamicIcon`). Read it before writing the call.

## Rules

- Import the hook from the package root: `import { useDynamicIcon } from '@ionos-web-design-system/react'`.
- The loader is the icon package's **per-icon group loader**:
  `import { loadIcon } from '@ionos-web-design-system/icon/{group}/loader'`. It
  loads one icon module per name, so only requested icons are downloaded.
- Never pass a group barrel (`() => import('@ionos-web-design-system/icon/ionos')`)
  and never a template-literal `import()`.
- Groups without light/dark files (`system`, `social`, `flags`, `strato`): wrap the
  loader as `(name) => loadIcon(name)` so the hook's variant is not passed on.
- Define loaders at module scope; the cache is keyed by the loader reference.
- Names are kebab-case; `null`/`undefined` skips loading.
- Handle `isLoading`, `error` and `icon`; pass `icon={icon}` to `<Icon>`, not `icon()`.
- The hook follows `ThemeProvider`, not `ThemeInverter`; inside an inverted section
  pass `{ variant: useThemeWithInversion().color }`.
