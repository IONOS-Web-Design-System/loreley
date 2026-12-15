---
name: uds-design-system
description: >
  Set up, update, check or release the UDS (Universal Design System) as a Claude
  design system — the Design System artifact that Claude designs, slide decks and
  prototypes are built with — in the user's own Claude organization, from a UDS
  release ZIP. Use when the user runs /loreley:uds-design-system, asks to install, import, set
  up, update or audit "the UDS design system" in Claude, has a
  uds-design-system-<version>.zip, wants UDS as their team's default design system,
  or (UDS team) wants to sync from source or publish a release. Does NOT trigger
  for adding UDS packages to a code project — see uds-setup.
argument-hint: "[setup|update|check|sync|release] [path/to/uds-design-system-<version>.zip]"
allowed-tools: ["Bash", "Read", "Write", "Glob", "Grep"]
---

# UDS design system in Claude

## Arguments

`$ARGUMENTS`: an optional mode, then an optional path to a release ZIP.

- `setup <zip>`: create the organization's UDS system from a release.
- `update <zip>`: bring an existing UDS system to a newer release.
- `check`: audit the system: installed version, changes made on the page, missing fonts.
- `sync`: UDS team only: refresh the team's system from the internal source.
- `release`: UDS team only: publish a release ZIP from the team's system.

With only a ZIP path, or nothing, pick the mode as section 2 says. Read `references/release-format.md` before any mode, and finish with section 4's summary, including the fonts the organization still has to add.

This skill gets UDS into a Claude organization as a **design system**: a shareable artifact with UDS's tokens for eight brands, logos, icons, live component previews, the usage rules and the IONOS and STRATO visual language. Claude then builds designs, decks and prototypes with it. Installing the npm packages in a codebase is a different job: `uds-setup`.

Two kinds of people use it:

- **Everyone** sets up and updates their organization's system from a **UDS release**: a ZIP the UDS team publishes for each UDS version. No source code, repository or internal npm registry is needed. Releases are downloaded from the UDS team's release folder, where every release is published: https://drive.google.com/drive/folders/1hw_CmsiSm7I-agbsmSVHb0HI_bpg-oQG?usp=sharing (if it asks for access, request it from bowei.xiao@ionos.com).
- **The UDS team** builds the system from the internal source and publishes each release.

Many people who run this are not developers. Do the work yourself. Ask only the questions this skill names, never ask anyone to edit files or run commands, and never rebuild UDS from memory, screenshots or public websites.

## 1. Check the one prerequisite

You need an Artifact tool that can create an artifact from the **Design System** type. Have it list the types. If there is none:

- The session has to be signed in with a claude.ai account. API-key and cloud-provider sessions have no artifacts.
- The person's organization must have design systems turned on. On Enterprise plans, an Owner turns them on under Organization settings → Artifacts.

Say this plainly and stop.

## 2. Pick the mode

| Mode | When | Read |
| --- | --- | --- |
| `setup <zip>` | The organization has no UDS system yet | `references/setup-and-update.md` |
| `update <zip>` | It has one, and a newer release is out | `references/setup-and-update.md` |
| `check` | Audit the organization's system: version, changes made on the page since, missing fonts | `references/check.md` |
| `sync` | UDS team: refresh the team's own system from the internal source | `references/uds-team.md` |
| `release` | UDS team: publish a release from the team's system | `references/uds-team.md` |

**Find the organization's UDS systems first**, for every mode: list the artifacts of the Design System type and, for each UDS-looking one, list its files. Two kinds count:

- **A release install** holds `project/uds-release.json`.
- **The UDS team's reference system** has no `uds-release.json`, and its `project/tokens.json` has `meta.source` "github" and `meta.repo` "IONOS-Web-Design-System/uds" (it is synced from the source). Release installs carry the same `meta`, so the missing record is what tells them apart.

With no mode: a release install means `update` when a ZIP was given and `check` otherwise; nothing means `setup`. If the organization has the reference system and no release install, it already has UDS: never set up a second system next to it unasked. Say so with its link; it is kept current by the UDS team's `sync`. Run `setup` only if the person explicitly wants a separate copy, and `check` reports on the reference system as `references/check.md` says.

`references/release-format.md` is the contract between the UDS team and everyone else: what a release holds, `release.json`, and the version record every system keeps. Read it before any mode.

## 3. Steps every mode shares

### 3a. The usage page

Every UDS system carries the plugin's usage rules, so anything built from it follows the same rules as code built with `uds-components`. The page is generated from the **installed plugin**, never taken from a release, so an older release still gets today's rules.

1. Run `node <this skill's folder>/scripts/usage-page.mjs > <staging>/usage-best-practices.md`. It copies the usage skill's Critical Rules and Theme Variants word for word, dropping only the pointers to its `rules/` files, and adds the IONOS and STRATO visual language from `uds-style-guide` (`references/visual-language-ionos-strato.md`) word for word. To change those rules, edit those files, never the page. If the script exits with an error, stop and report it.
2. Send it at `project/usage-best-practices.md`. A re-run replaces it whole; edits made on the page are not kept.

### 3b. The README lines this plugin manages

Agents that build from a design system read its `README.md` first. Directly under its `## Rules for building with UDS` heading, the README starts with exactly these two paragraphs, each followed by a blank line. `<storybook>` and `<mcp>` are `release.json`'s `storybook.url` and `storybook.mcp`.

```
Before you build, read `project/usage-best-practices.md` (Usage best practices): the full ALWAYS and NEVER rules for UDS components, the ButtonIcon vs icon-only Button decision tree, the theme variants, and the IONOS and STRATO visual language (platform theme, backgrounds, no borders between containers).

Every component's stories, props and usage are in the UDS Storybook, <storybook>. Agents can read it through its MCP server, <mcp>.
```

Add each if missing, never twice, and replace an older line that points to the same page or to a Storybook. If the README has no such heading, put them at the end of its first section. Change nothing else in the README.

### 3c. Fonts: tell the person, never install them

Releases ship no font files: several UDS brand fonts are licensed to IONOS and cannot be passed on. Never download, fetch or install font files, and never substitute another font. Instead, after setup, update or check, give the person this list, from `release.json` `fonts` (or the record's), for every font the system does not have yet:

- the exact file name to use, such as `fonts/Overpass-Regular.woff2`
- family, weight and style, such as Overpass 400 normal
- the brands that use the family, from the release's `brands.md`

Then say:

- Their organization adds only the fonts it is licensed to use. Fonts with an open licence (such as Open Sans, Overpass, Inter, Poppins, Montserrat) can come from the font's official source; the brand's licensed fonts come from whoever holds their licence.
- To add them: anyone who can edit the system uploads each file under **Files** on the system's page into `fonts/`, with exactly that file name. The tokens already point to those names, so text switches to the brand font as soon as the file is there. Until then the system falls back to a system font for that family.
- If they hand you the files and ask you to add them, send each one at `project/fonts/<exact name>`, then run `check`.
- After adding fonts, run `/loreley:uds-design-system check`, which records them and confirms each is the same file the UDS team built with (a different file is reported, not refused).

### 3d. The version record

After every setup, update, or font change, write `project/uds-release.json` with `scripts/release-record.mjs` (its header has the arguments), as the last file before the index. Never write or edit it by hand, and never drop its history.

### 3e. The file listing the scripts read

`release-record.mjs --live` and `audit-system.mjs --live` read the system's files and checksums as the Artifact tool lists them. Never download the files to compute checksums; the listing is enough.

- **Claude Code:** the Artifact tool's `list` with `url` the system and `scope: "files"`. Save its output to a file in your scratch folder exactly as printed, every line. The checksums there are only prefixes, and the type's own files (`SKILL.md`, `index.html`, `artifact-type/…`) are listed too; the scripts handle both.
- **claude.ai:** `list_files` on the system, saved as JSON.

Either file is the `<listing>` the references name. List again after the last file you send, so the listing shows the system as it now is.

## 4. Tell the person, in plain words

- That their UDS design system is ready or updated, with the link, the UDS version, and the counts. Anything that didn't come across.
- The missing fonts, as section 3c says. This is the one thing they have to do themselves.
- How to make it the team default:
  1. Share it with everyone in the organization from its Share button. Only an Owner or Primary Owner can do this.
  2. An Owner opens Settings → Design systems, then the system's menu, then **Set as default**.
  3. New designs, decks and documents then start with UDS.
- That the brand is picked with the three switches the README explains, and that the system includes the usage best practices and the IONOS and STRATO visual language.
- For code, the plugin and the Storybook:
  - In Claude Code: `/plugin marketplace add IONOS-Web-Design-System/uds-orchestrator`, then `/plugin install loreley@ionos-uds`. To give the whole organization the plugin, an Owner adds it to the organization's plugins.
  - The UDS docs MCP server (`release.json` `storybook.mcp`) gives agents every component's stories, props and usage. With the plugin installed, Claude Code connects to it automatically as `uds-docs`. Without the plugin: `claude mcp add --transport http uds-docs <mcp>`. In claude.ai, an Owner can add it as a custom connector so design sessions can use it too.
  Offer these once, and install nothing without the person's go-ahead.
- How to update later: download the newer release and run `/loreley:uds-design-system update <zip>`.

Keep the reply short and free of jargon. Don't mention file paths, ids or tool names unless asked, except the font file names, which they need.
