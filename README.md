# uds-orchestrator

Claude Code plugin for the IONOS Universal Design System (UDS). Orchestrates the full UDS development workflow: project setup, component/token best practices, Figma-to-code translation, and browser-based verification.

## Installation

**Option A: Via marketplace (recommended for teams)**

```
# Inside Claude Code, run:
/plugin marketplace add IONOS-Web-Design-System/uds-orchestrator

# Then install the plugin:
/plugin install uds-orchestrator@ionos-uds
```

Installation scopes:
- Default (`user`): Available in all your projects (`~/.claude/settings.json`)
- `--scope project`: Shared with team via version control (`.claude/settings.json`)
- `--scope local`: This machine only (`.claude/settings.local.json`)

For team-wide adoption, use `--scope project` so every collaborator gets the plugin automatically.

**Option B: Direct install from GitHub**

```
/plugin install uds-orchestrator@IONOS-Web-Design-System/uds-orchestrator
```

**Updating:**

```
/plugin update uds-orchestrator@ionos-uds
```

## Local Development & Testing

```bash
# Clone the repo
git clone git@github.com:IONOS-Web-Design-System/uds-orchestrator.git
cd uds-orchestrator

# Test the plugin in a Claude Code session (loads for that session only)
claude --plugin-dir .

# Or from another project directory:
claude --plugin-dir /path/to/uds-orchestrator

# Inside the Claude Code session, verify:
# - Skills appear: ask about UDS components / project setup / React performance
# - Commands work: /uds-component button, /uds-audit, etc.
# - MCP loads: Playwright MCP should be available

# To pick up changes without restarting:
/reload-plugins
```

## Commands

| Command | Description |
| --- | --- |
| `/uds-setup <brand> [platform]` | Scaffold a new project with UDS + Tailwind CSS v4 |
| `/uds-audit` | Audit an existing project for UDS configuration issues |
| `/uds-figma-build <figma-url>` | Build UDS React code from a Figma design URL |
| `/uds-verify <figma-url>` | Verify implementation against a Figma design |
| `/uds-component <name>` | Quick component reference lookup |
| `/design-system [setup\|update\|check] [release.zip]` | Set up, update or audit the UDS design system in your Claude organization from a UDS release |

### Examples

```
/uds-setup ionos comfortable
/uds-audit
/uds-figma-build https://figma.com/design/ABC123/MyDesign?node-id=1-2
/uds-verify https://figma.com/design/ABC123/MyDesign?node-id=1-2
/uds-component button
/design-system setup ~/Downloads/uds-design-system-0.32.0.zip
/design-system check
```

## Skills

The plugin includes three skills that activate automatically based on context:

### uds-usage-best-practices

Comprehensive reference for building UIs with UDS components and tokens. Activates when you're working with UDS components, design tokens, Figma-to-code translation, or anything involving `@ionos-web-design-system`.

- 30+ React component rule files
- Token quick reference (spacing, colors, borders, typography)
- Figma-to-code workflow with asset decision tree
- Post-build verification checklist

### uds-project-setup

Project scaffolding and configuration. Activates when setting up a new UDS project, configuring CSS/Tailwind, or troubleshooting missing styles.

- CSS import order rules
- Brand-to-font mapping
- Tailwind v4 verification checklist
- Audit workflow for existing projects
- Common setup failure troubleshooting

### uds-design-system

Sets up UDS as a Claude design system (the artifact Claude designs, decks and prototypes are built with) in your own Claude organization, updates it, or audits it. Run it with `/design-system`, or ask to install, import, update or check the UDS design system in Claude.

- **From a UDS release**: no repository, npm or registry access needed, so it works in any organization. The UDS team publishes one ZIP per UDS version, `uds-design-system-<version>.zip`, with a `.sha256` file to verify the download, in its [release folder](https://drive.google.com/drive/folders/1hw_CmsiSm7I-agbsmSVHb0HI_bpg-oQG?usp=sharing). If the folder asks for access, request it from bowei.xiao@ionos.com. Releases are deliberately not stored in this public repository, because they contain the compiled internal component library.
- **Verified before import** (`scripts/check-release.mjs`): every file against `release.json`'s checksums, the index against the asset files, and the shadow set.
- **Versioned and audited**: each system keeps `uds-release.json`, the installed version with a history of every setup, update and font change. `/design-system check` reports what changed on the page since, and `update` asks before overwriting those changes or installing an older release.
- **Fonts are not shipped**, because several UDS brand fonts are licensed. The command lists the exact font files each organization adds itself, and confirms they match the UDS team's files.
- **Rules embedded**: a "Usage best practices" page generated from the installed plugin (`uds-usage-best-practices` critical rules and theme variants, and the IONOS and STRATO visual language in `uds-style-guide`), and README lines pointing to it and to the public UDS Storybook and its MCP server.
- **UDS team**: `sync` refreshes the team's system from the internal source (full shadow set checked with `scripts/check-shadows.mjs`), and `release` packs it into a release (`scripts/build-release.mjs`). The format is in `skills/uds-design-system/references/release-format.md`.
- Ends with how to share the system, make it the organization's default, and add the plugin and the Storybook MCP server for code.
- Requires a session signed in with a claude.ai account whose organization has design systems turned on.

### vercel-react-best-practices

React and Next.js performance optimization guidelines from Vercel Engineering. Activates when writing, reviewing, or refactoring React/Next.js code for performance.

- 51 rules across 8 priority categories
- Covers: waterfalls, bundle size, server/client performance, re-renders, rendering

## MCP Setup

### Figma MCP

The Figma MCP is **platform-managed** by Claude Code. No configuration needed in this plugin — it's available automatically when connected.

To authenticate:
1. Claude Code will prompt for Figma authentication on first use
2. Grant access to the Figma files you want to work with
3. If auth expires, re-authenticate via Claude Code's MCP settings

### UDS docs MCP

Configured in this plugin's `.mcp.json` as `uds-docs`: the public MCP server for the [UDS Storybook](https://ionos-web-design-system.github.io/uds/storybook-react/), at `https://uds-docs-mcp.217-160-211-196.sslip.io/mcp`. It gives agents every component's stories, props and usage. No sign-in needed.

### Playwright MCP

Configured in this plugin's `.mcp.json`. Used for browser-based verification.

Requirements:
- Node.js installed (for `npx` execution)
- Your app must be running locally (`npm run dev`)

## Supported Brands

| Brand | CSS Import Key |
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
