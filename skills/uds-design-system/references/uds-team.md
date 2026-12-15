# UDS team: sync from source and publish releases

Only for people who can read `IONOS-Web-Design-System/uds`: the working folder is a checkout (it has `packages/core` and `packages/react`), or `gh repo view IONOS-Web-Design-System/uds` succeeds. Everyone else sets up from a release (`setup-and-update.md`).

The team's own design system is the reference every release is cut from. `sync` keeps it current from the source; `release` packs it into a ZIP for everyone else.

## sync: build or refresh the team's system from the source

Follow the Design System type's own code route: read `artifact-type/reference/from-code.md` from the system, ask its questions, and get the person's go-ahead before running `npm install` or a build. Installing needs the internal npm registry; see `uds-setup`. If the person is in the UDS repo and has Claude Code's `/design-sync`, that is the same route.

Keep these UDS choices, so every release matches:

- **Themes.**
  - UDS has three independent axes: `data-brand` (8 brands), `data-color-scheme` (light or dark) and `data-platform` (comfortable or compact).
  - A design system holds at most 8 themes on one axis. The reference system uses IONOS, STRATO, World4You and home.pl, each in light and dark.
  - Spacing, radius and type use comfortable values, with each token's compact value in its usage note.
- **Token source.**
  - Take tokens from `packages/core/src/tokens/<brand>.<mode>.css` and `comfortable.css`/`compact.css`, keeping the real names: `surface-*`, `text-*`, `border-*`, `space-*`, `gap-*`, `rounded-*`.
  - Take usage notes from `packages/core/guidelines/design-tokens/*.md`.
  - Leave out `private-*` and `protected-*`.
- **Bundle and stylesheet.**
  - Build `components/bundle.js` from `@ionos-web-design-system/react` as one IIFE assigning `window.IonosWebDesignSystemReact`. Resolve React to the page's React 18 globals, and expose `icons.system` and `icons.checkmark`.
  - Compile `components/bundle.css` with Tailwind v4 from all 8 brand stylesheets, both platform stylesheets and `react/style.css`.
- **Shadows.** UDS shadows are Tailwind's standard scale (`shadow-2xs` … `shadow-2xl`, `shadow-none`) plus the ten UDS directional utilities `shadow-top-{xs…xl}` and `shadow-bottom-{xs…xl}`, which `packages/core/src/utils/makeShadowUtilities.ts` writes into the platform stylesheets. All are the same in every brand. The per-brand `--protected-elevation-*` tokens are defined but no UDS utility uses them; never build shadows from them.
  - Tailwind only emits classes it finds in scanned sources. A stylesheet scraped from the Storybook build keeps only the shadows the stories use, and a design that reaches for any other one gets no shadow at all.
  - Compile the full set with the real Tailwind entry: `apps/storybook-react/src/tailwind.css` imports `static/tailwind.css` (tailwindcss, the 8 core brands, both platforms) and already safelists both sets with `@source inline`. Add the state variants designs use:

    ```css
    @source inline("{hover:,active:,focus:,focus-visible:,group-hover:,}shadow-{2xs,xs,sm,md,lg,xl,2xl,none}");
    @source inline("{hover:,active:,focus:,focus-visible:,group-hover:,}shadow-{top,bottom}-{xs,sm,md,lg,xl}");
    ```

    When the bundle comes from a Storybook scrape, compile only the classes it lacks with the same Tailwind version and entry, flatten nesting like the bundle (`optimize` from `@tailwindcss/node`), drop duplicate rules (both platform stylesheets declare the directional utilities), and append them in one `@layer utilities{…}` block with a comment naming the source commit.
  - Run `node <skill>/scripts/check-shadows.mjs components/bundle.css` until it passes. Never hand-write shadow values.
  - Add a `shadow` family to `tokens.json` (the type's `format.md` has the grammar): the 7 Tailwind scale values from `tailwindcss/theme.css` and the 10 directional values from `makeShadowUtilities.ts`, copied exactly, one value for all themes. Each usage note names the class, says it is the same in every brand, and lists the state variants.
- **Component pages: props from the code.** Each `components/<Name>/README.md` starts from the component's guideline (`packages/react/guidelines/components/*.md`). Its hand-written props table lags the code (Button's `callout` concept was missing for months), so replace it with the one the Storybook generates:
  - Build the Storybook from the same commit as the bundle: in `apps/storybook-react`, `npm run build:sites` (output `storybook-static/`).
  - Run `node <skill>/scripts/component-props.mjs --manifest apps/storybook-react/storybook-static/manifests/components.json --system <folder holding components/>`. It rewrites only each page's `## Props` section and reports `updated`, `noReadme` and `noDocgen`. Say which components fall in the last two; never write their props by hand.
  - Send the changed `components/*/README.md` with the rest of the sync.
- **Fonts.** The team's system holds every font file, from `static/fonts.css` and `static/fonts/`, so each release can record their checksums.
- **Usage page and README lines.** `SKILL.md` 3a and 3b, with the Storybook URLs of the current public Storybook.

## release: publish a release

1. **Agree the version** with the person: the `@ionos-web-design-system/react` version the system was synced from (`0.32.0`), or `0.32.0-r2` for a rebuild of the same version. The previous release's version is in the last `release.json` published.
2. **Changelog.** Write `CHANGELOG.md` with the person: one `## <version>` heading, then what changed for people building with it, in plain words (new or changed components, tokens, rules). Never invent changes; take them from the UDS release notes and the source's git log between the two commits.
3. **Assemble the system as files** in a new scratch folder, from the team's system:
   - First look for files no reader of the system needs, which would otherwise ship to every organization: what the Design System page's converter left behind under `assets/notes/` (a migration report, a renamed `SKILL.*.md`), and screenshots pasted into `uploads/` that no page shows. Ask the person to remove them from the team's system (the type's "Move aside"), then list its files again.
   - Read every file under `project/` with the Artifact tool. In Claude Code that is `read` with `paths`, up to 256 per call, which saves each file whole; on claude.ai it is `read_file`. Leave out `archived/` and the page-generated files (`tokens.css`, `manifest.json`, `api/`). A file the tool cannot return, such as a very large `components/bundle.js`, comes from the source build instead and must match the system's checksum in its file listing (`SKILL.md` 3e).
   - Read every asset the index names and save it as `assets/<Group>/<name>`. In Claude Code that is `read` with the record's `blob` id as `path`; on claude.ai it is `read_asset`.
   - Fonts as files under `fonts/`.
4. **Build.** Run `node <skill>/scripts/build-release.mjs --system <folder> --version <v> --previous <prev> --commit <source commit> --storybook <url> --mcp <url> --changelog <file> --name "IONOS Universal Design System" --out <dir>`. The public URLs are `--storybook https://ionos-web-design-system.github.io/uds/storybook-react/` and `--mcp https://uds-docs-mcp.217-160-211-196.sslip.io/mcp`; use others only if the person says they moved. `--name` is the release's name, which every organization's setup offers as its system's name. Keep it unless the person names another; without it, the team's system's title is used. It refuses a system that fails the shadow check, misses a font file, or whose index and asset files disagree, and any agent-instruction file or converter report left in it (`SKILL*.md`, `MIGRATION-REPORT.md`, `migration-map.json`). Fix the team's system, never the release.
5. **Verify** the ZIP as everyone will: unzip into a new folder and run `check-release.mjs` with `--zip` and `--sha256-file`.
6. **Hand over** the ZIP and its `.sha256` file to the person, to upload both to the release folder, https://drive.google.com/drive/folders/1hw_CmsiSm7I-agbsmSVHb0HI_bpg-oQG?usp=sharing. Releases are never replaced: a fix is a new version (`-r2`).
