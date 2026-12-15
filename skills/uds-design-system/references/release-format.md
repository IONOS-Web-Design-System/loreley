# The UDS design system release

The UDS team builds the design system once, from the internal source, and ships it as a release. Every organization, inside IONOS or not, sets up its own design system from a release. Nobody outside the UDS team needs the source or the internal npm registry.

## What the UDS team publishes per release

Two files, side by side in the release folder (https://drive.google.com/drive/folders/1hw_CmsiSm7I-agbsmSVHb0HI_bpg-oQG?usp=sharing):

| File | What it is |
| --- | --- |
| `uds-design-system-<version>.zip` | The release |
| `uds-design-system-<version>.zip.sha256` | One line: the SHA-256 of the ZIP and its file name, as `shasum -a 256` prints it |

`<version>` is the UDS version the release was built from (the `@ionos-web-design-system/react` version, semver, such as `0.32.0`). A rebuild of the same UDS version is `0.32.0-r2`, `-r3` and so on.

## Inside the ZIP

```
release.json            the release record (below)
CHANGELOG.md            what changed since the previous release, in plain words
system/                 the design system, ready to import
  README.md             brand book; agents read it first
  brands.md, *.md       further sections
  tokens.json           every token, including the shadow family
  design-system.json    the index as a template: title, namespace, libraries, groups,
                        assetGroups with each file's name, size and type, but no upload ids
  components/
    bundle.js           one script assigning window.IonosWebDesignSystemReact
    bundle.css          the compiled stylesheet, full shadow set included
    index.d.ts
    <Name>/README.md, preview.html, stories.js
    Cover/preview.html
    static/…
  assets/<Group>/       README.md and every logo, icon and picture as a file
```

Never in a release:

- **Font files.** Several UDS brand fonts are licensed to IONOS and cannot be passed on. `release.json` lists every font the system expects instead, and each organization adds the files it is licensed for.
- `usage-best-practices.md`. The plugin generates it at import, so every system carries the rules of the plugin that set it up.
- Files the Design System page generates: `tokens.css`, `manifest.json`, `api/`. Also `archived/`.

## release.json

```json
{
  "schema": 1,
  "name": "IONOS Universal Design System",
  "version": "0.32.0",
  "previous": "0.31.0",
  "date": "2026-12-14",
  "source": {
    "repo": "IONOS-Web-Design-System/uds",
    "commit": "011c3988f",
    "package": "@ionos-web-design-system/react@0.32.0"
  },
  "builtWith": { "plugin": "loreley", "version": "3.13.0" },
  "storybook": { "url": "https://ionos-web-design-system.github.io/uds/storybook-react/", "mcp": "https://uds-docs-mcp.217-160-211-196.sslip.io/mcp" },
  "fonts": [
    { "file": "fonts/Overpass-Regular.woff2", "family": "Overpass", "weight": "400", "style": "normal", "sha256": "…" }
  ],
  "counts": { "colorThemes": 8, "colorTokens": 262, "textStyles": 15, "fonts": 25, "components": 56, "assets": 80, "files": 216 },
  "files": { "system/README.md": "<sha256>", "…": "…" }
}
```

- `files` lists every file in the ZIP except `release.json` itself, with its SHA-256. Nothing else may be in the ZIP.
- `fonts` comes from `tokens.json` (`type.fonts`). `sha256` is the checksum of the UDS team's own copy, so an organization can confirm that the file it adds is the same font.
- `storybook` is the public Storybook 11 the release was built from, and its MCP endpoint.

## The record each system keeps: `uds-release.json`

Every system set up from a release holds `project/uds-release.json`. Write it with `scripts/release-record.mjs`, never by hand:

```json
{
  "schema": 1,
  "installed": { "version": "0.32.0", "date": "2026-12-14", "source": { … }, "storybook": { … } },
  "files": { "README.md": "<sha256 as installed>", "…": "…" },
  "fonts": [ { "file": "fonts/Overpass-Regular.woff2", "family": "Overpass", "weight": "400", "style": "normal", "sha256": "…" } ],
  "history": [
    {
      "action": "setup",
      "version": "0.32.0",
      "from": null,
      "at": "2026-12-14T12:00:00Z",
      "by": "<person's name>",
      "plugin": "3.13.0",
      "releaseSha256": "<sha256 of the ZIP>",
      "files": { "added": 216, "changed": 0, "removed": 0 },
      "checks": { "release": "pass", "shadows": "pass", "fontsMissing": 25 }
    }
  ]
}
```

- `files` uses system paths (no `system/` prefix), with the checksum of each file as it was sent. `README.md` and `usage-best-practices.md` are recorded after the plugin's changes.
- `history` only grows: one entry per setup, update or font change, newest last.
- `/loreley:uds-design-system check` compares the live system with `files` and reports anything changed on the page since.
