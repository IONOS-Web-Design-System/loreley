# Loreley

Claude plugins for IONOS Group's design and creative work: the IONOS Universal Design System (UDS) in Claude design and in code, the brand style guides, and the Agen asset pipeline. One repository, one marketplace (`ionos-uds`), two plugins:

| Plugin | For | What it brings |
| --- | --- | --- |
| `loreley` | Designers (Cowork, Claude design) and frontend developers (Claude Code) | The UDS design system in Claude, brand style guides, UDS component rules and setup, Figma to code and verification, Agen asset briefs |
| `loreley-agen` | The Agen pipeline team | The rule sets the asset pipeline reads, skill iteration against pipeline runs, Jira status sync |

## Installation

```
# Inside Claude Code:
/plugin marketplace add IONOS-Web-Design-System/loreley
/plugin install loreley@ionos-uds

# The Agen pipeline team also installs:
/plugin install loreley-agen@ionos-uds
```

Installation scopes:
- Default (`user`): available in all your projects (`~/.claude/settings.json`)
- `--scope project`: shared with the team through version control (`.claude/settings.json`)
- `--scope local`: this machine only (`.claude/settings.local.json`)

**Updating:** `/plugin update loreley@ionos-uds`.

**Coming from `uds-orchestrator`:** the plugin was renamed, and so was this repository (GitHub forwards the old address, so existing clones and marketplaces keep working). Updating the `ionos-uds` marketplace moves your install to `loreley` by itself; run `/reload-plugins` once so it downloads. The old commands are now skills (below).

## Local development and testing

```bash
git clone git@github.com:IONOS-Web-Design-System/loreley.git
cd loreley
claude plugin validate . --strict      # the marketplace and both plugins
node --test scripts/*.test.mjs          # structure, release scripts, imagine client

# Try a plugin in a session without installing it:
claude --plugin-dir .                  # loads the skills folders as one plugin, for quick checks
```

Inside a session, `/reload-plugins` picks up file changes.

## `loreley` skills

Each is invoked as `/loreley:<skill>`, or activates on its own when the request fits.

| Skill | Use |
| --- | --- |
| `uds-design-system [setup\|update\|check\|sync\|release] [zip]` | Set up, update or audit the UDS design system in your Claude organization from a UDS release |
| `uds-style-guide` | Brand colours, typography, visual identity, and the IONOS and STRATO visual language |
| `imagine [what you need]` | Brief an image, illustration or animation for the Agen pipeline, submit it and show the result |
| `uds-setup [new\|audit\|troubleshoot] [brand] [platform]` | Set up UDS in a project, audit one, or fix styles and tokens that don't resolve |
| `uds-components` | The critical rules for UDS components and tokens, and how to look up any component |
| `uds-figma [build\|verify] <figma-url>` | Build UDS React code from a Figma design, or check an implementation against it |
| `vercel-react-best-practices` | React and Next.js performance guidelines from Vercel Engineering |

```
/loreley:uds-setup new ionos comfortable
/loreley:uds-setup audit
/loreley:uds-figma build https://figma.com/design/ABC123/MyDesign?node-id=1-2
/loreley:uds-figma verify https://figma.com/design/ABC123/MyDesign?node-id=1-2
/loreley:uds-design-system setup ~/Downloads/uds-design-system-0.44.0.zip
```

Was: `/uds-setup` and `/uds-audit` → `uds-setup`; `/uds-figma-build` and `/uds-verify` → `uds-figma`; `/uds-component` → `uds-components`; `/design-system` → `uds-design-system`; `/imagine` → `imagine`.

### Where component information comes from

`uds-components` doesn't copy the UDS documentation. It looks each component up:

- **Props, types, defaults and example code** from the UDS docs MCP (`uds-docs`, connected by the plugin), generated from the UDS code.
- **When and how to use it** from the UDS guidelines in the installed package (`node_modules/@ionos-web-design-system/react/guidelines/`), or, in Claude design, from the design system's component pages.
- **The rules that aren't about one component** (the critical rules, the theme variants, the IONOS and STRATO visual language, the AI gradient decisions) are written here, in the plugin, and nowhere else.

### uds-design-system

Sets up UDS as a Claude design system (the artifact Claude designs, decks and prototypes are built with) in your own Claude organization, updates it, or audits it.

- **From a UDS release**: no repository, npm or registry access needed, so it works in any organization. The UDS team publishes one ZIP per UDS version, `uds-design-system-<version>.zip`, with a `.sha256` file to verify the download, in its [release folder](https://drive.google.com/drive/folders/1hw_CmsiSm7I-agbsmSVHb0HI_bpg-oQG?usp=sharing). If the folder asks for access, request it from bowei.xiao@ionos.com. Releases are deliberately not stored in this public repository, because they contain the compiled internal component library.
- **Verified before import** (`scripts/check-release.mjs`): every file against `release.json`'s checksums, the index against the asset files, and the shadow set.
- **Versioned and audited**: each system keeps `uds-release.json`, the installed version with a history of every setup, update and font change. `check` reports what changed on the page since, and `update` asks before overwriting those changes or installing an older release.
- **Fonts are not shipped**, because several UDS brand fonts are licensed. The skill lists the exact font files each organization adds itself, and confirms they match the UDS team's files.
- **Rules embedded**: a "Usage best practices" page generated from the installed plugin (the `uds-components` critical rules and theme variants, and the IONOS and STRATO visual language in `uds-style-guide`), and README lines pointing to it and to the public UDS Storybook and its MCP server.
- **UDS team**: `sync` refreshes the team's system from the internal source, with component props generated from the Storybook docgen (`scripts/component-props.mjs`) and the full shadow set checked (`scripts/check-shadows.mjs`); `release` packs it into a release (`scripts/build-release.mjs`). The format is in `skills/uds-design-system/references/release-format.md`.
- Requires a session signed in with a claude.ai account whose organization has design systems turned on.

## `loreley-agen` skills

| Skill | Use |
| --- | --- |
| `uds-asset-moderator`, `uds-image`, `uds-showroom`, `uds-wireframe`, `uds-interface`, `uds-ui-core`, `remotion-best-practices`, `uds-style-guide` | The rule sets the Agen pipeline services read from this repository. Installed here so the team can read and test them while changing them |
| `iter-skill <runId>` | Suggest-only iteration on a codegen skill against a recorded pipeline run |
| `jira-sync [status\|link <KEY>\|start\|done\|new]` | The Jira ticket for the current branch; its hooks keep the status in step with the work (see [Jira sync](#jira-sync)) |

The pipeline services read these folders from a checkout of this repository (`skills/<name>/`), not from an installed plugin. Their folders and names don't change.

## Jira sync

Part of `loreley-agen`. A repo opts in with a committed `.jira-sync.json` at its root:

```json
{ "project": "UDS", "component": "Loreley", "epic": "UDS-273" }
```

In a Claude Code session in that repo:

- **The status moves by itself.** The first change for the branch's ticket moves it to **In Progress**; merging its work into the base branch and pushing moves it to **Resolved**. The base branch is the repo's default branch, or `baseBranch` in `.jira-sync.json` (`"baseBranch": "develop"` for git-flow). The hooks do it, for the branch's own ticket only, when it is assigned to you or unassigned, and only through a transition Jira offers directly. When they can't, Claude tells you why in one line.
- **Every write waits for you.** Creating a ticket, changing anything in one, and commenting always show you a draft first and happen only after your yes.
- **No comments by default.** With `"comments": "ask"` in `.jira-sync.json`, Claude offers one draft comment after a ticket is resolved.
- Name branches after their ticket (`UDS-267-rename-to-loreley`), or link one: `git config branch.<branch>.jira UDS-267`. `JIRA_SYNC=off` turns the hooks off for a session.

### One-time setup

1. **For the status moves**, in `~/.claude/settings.json` under `env`: `"JIRA_URL": "https://<your-jira-host>"` and `"JIRA_AUTOMATION_TOKEN": "<a Jira personal access token>"` (the hooks also read `JIRA_PERSONAL_TOKEN`, the name the MCP server uses, when `JIRA_AUTOMATION_TOKEN` isn't set). Make a new token in Jira under your profile → Personal Access Tokens. Use the `https` address: the hooks don't follow redirects.
2. **For Claude's drafts and lookups**, the [`mcp-atlassian`](https://github.com/sooperset/mcp-atlassian) MCP server, on the `https` address and pinned to a version you tested:

   ```bash
   claude mcp add jira -s user \
     -e JIRA_URL=https://<your-jira-host> \
     -e JIRA_PERSONAL_TOKEN="$JIRA_TOKEN" \
     -- uvx mcp-atlassian==<version>
   ```

   An unpinned `uvx mcp-atlassian` updates itself, and recent versions refuse a `JIRA_URL` that redirects (`http` to `https`) to an internal address, which fails every call.

If a `[jira-sync]` line says Jira couldn't be reached, its reason says what to fix: *it redirects* means `JIRA_URL` must be the `https` address; a certificate code means pointing `NODE_EXTRA_CA_CERTS` at your company's CA bundle; *timed out* usually means no VPN. A refused token means `JIRA_PERSONAL_TOKEN` expired.

After installing `loreley-agen`, a session in an opted-in repo starts with a `[jira-sync]` line naming the branch's ticket. Check the hooks themselves with `node scripts/check-jira-sync-hooks.mjs`.

## MCP servers

- **UDS docs** (`uds-docs`, in `mcp/loreley.json`): the public MCP server for the [UDS Storybook](https://ionos-web-design-system.github.io/uds/storybook-react/), at `https://uds-docs-mcp.217-160-211-196.sslip.io/mcp`. Every component's stories, props and usage. No sign-in.
- **Playwright** (in `mcp/loreley.json`): browser checks for `uds-figma verify` and `uds-setup audit`. Needs Node.js and your app running locally.
- **Figma**: platform-managed by Claude Code; nothing to configure here. Claude Code asks for Figma access on first use; re-authenticate in its MCP settings when it expires.

## Supported brands

| Brand | CSS import key |
| --- | --- |
| IONOS | `ionos` |
| STRATO | `strato` |
| Fasthosts | `fasthosts` |
| home.pl | `homepl` |
| Strefa | `strefa` |
| UDAG | `udag` |
| World4You | `world4you` |
| Arsys | `arsys` |

## License

Apache 2.0 — see [LICENSE](LICENSE).
