# uds-orchestrator

Claude Code plugin for the IONOS Universal Design System (UDS).

## Repository Structure

```
.claude-plugin/plugin.json     — Plugin identity (name, description, author)
.mcp.json                      — Playwright and UDS docs MCP configuration
commands/                      — Slash commands (/uds-setup, /uds-audit, etc.)
internal/                      — Non-public items not loaded by the plugin
  commands/                    — Internal slash commands (e.g. iter-skill)
  skills/                      — Non-public skills (skill-iteration, uds-wireframe-workspace)
skills/
  uds-usage-best-practices/    — Component/token usage skill (SKILL.md + 51 rules)
  uds-project-setup/           — Project scaffolding skill (SKILL.md + 5 rules)
  vercel-react-best-practices/ — React/Next.js perf skill (SKILL.md + AGENTS.md + 51 rules)
```

## Conventions

- **Rule files** go in `skills/{skill-name}/rules/` with kebab-case names
- **Component rules** use prefix `react-` (e.g., `react-button.md`)
- **Token rules** use prefix `core-` (e.g., `core-spacing-tokens.md`)
- **Workflow rules** use prefix `workflow-` (e.g., `workflow-figma-to-code.md`)
- **Setup rules** use prefix `setup-` (e.g., `setup-css-imports.md`)
- **Commands** go in `commands/` with YAML frontmatter (`description`, `allowed-tools`)
- **SKILL.md** files must have YAML frontmatter with `name` and `description`
- **internal/** items are not loaded by the plugin and are for local/dev use only

## Adding a New Component Rule

1. Create `skills/uds-usage-best-practices/rules/react-{component-name}.md`
2. Include: import statement, key props, usage examples, common mistakes
3. Add the component to the quick reference table in `skills/uds-usage-best-practices/SKILL.md` section 4

## Adding a New Command

1. Create `commands/{command-name}.md` with YAML frontmatter
2. Required frontmatter: `description` and `allowed-tools`
3. Document in README.md

## MCP Configuration

- **Playwright MCP**: Declared in `.mcp.json` — uses `npx @playwright/mcp@latest`
- **UDS docs MCP** (`uds-docs`): Declared in `.mcp.json` — the public UDS Storybook's MCP server over HTTP, no sign-in
- **Figma MCP**: Platform-managed by Claude Code — NOT declared in `.mcp.json`

## Local Testing

```bash
# Launch Claude Code with this plugin loaded from the local directory
claude --plugin-dir .

# Verify:
# 1. /uds-component button — should read rules/react-button.md and summarize
# 2. /uds-audit — should scan project for UDS issues
# 3. Ask "how do I set up UDS with Tailwind v4?" — should trigger uds-project-setup skill
# 4. Ask about React performance — should trigger vercel-react-best-practices skill
# 5. Playwright MCP should appear in available tools

# Use /reload-plugins to pick up file changes without restarting
```

## Checked scripts

`scripts/check-minimal-conflict.mjs` — guards the `uds-image` rule files that `image-svc`'s
`minimal` craft profile inlines against the photographic conflict: no ✅/❌ photographic example
list, no per-scenario lighting mapping, and the IONOS brand content (bias sentence, audience and
wardrobe section, three-brand comparison table, palette anchors, negative-prompt baseline) still
present. The file list is derived from `image-svc`'s `minimalRules`, never hardcoded.

```bash
node scripts/check-minimal-conflict.mjs [--verbose]   # 0 green, 1 violation, 2 cannot determine
IMAGE_SVC_DIR=/path/to/image-svc node scripts/check-minimal-conflict.mjs
RULES_DIR=/tmp/mutated-copy node scripts/check-minimal-conflict.mjs   # red-proving only
```

**NOT wired into CI** — this repo has no test harness. It lives here because `image-svc` was being
edited concurrently when it was written; its eventual home is
`image-svc/src/craft/__tests__/minimalConflict.test.ts`, where it can import `minimalRules` and the
marker vocabularies instead of duplicating them. See the handoff note at the foot of the script.

`scripts/check-codegen-omit.mjs` — every `<!-- codegen:omit -->` … `<!-- /codegen:omit -->` block (text hidden from
agent-svc's codegen prompt) is balanced, never nested, each marker a line of its own and never inside a code fence or
code span. Wired into CI (`.github/workflows/skills-guards.yml`) on every skills change:

```bash
node scripts/check-codegen-omit.mjs [--verbose]   # 0 green, 1 violation, 2 cannot determine
node scripts/check-codegen-omit.mjs --self-test   # every rule fails on its own fixture
```

`scripts/design-system-release.test.mjs` — the `uds-design-system` release scripts end to end (build, verify, version
record, audit), fed a file listing the way Claude Code's Artifact tool prints it (checksum prefixes, the type's own
files). It also checks that the IONOS and STRATO visual-language rule stays in `uds-style-guide/references/`, outside
`rules/`: the moderator, agent-svc and image-svc read a skill's `SKILL.md` and `rules/` into their prompts, and that rule
is for designs, prototypes and product UI only. Wired into CI
(`.github/workflows/skills-guards.yml`); needs `zip` and `unzip`:

```bash
node --test scripts/design-system-release.test.mjs
```

## Release Workflow

Releases are automated via [release-please](https://github.com/googleapis/release-please).

**How it works:**

1. Use [Conventional Commits](https://www.conventionalcommits.org/) in all commit messages:
   - `feat: ...` → MINOR bump (new commands, rules, skills)
   - `fix: ...` → PATCH bump (rule fixes, typos, minor edits)
   - `feat!: ...` or `BREAKING CHANGE:` footer → MAJOR bump (breaking changes)
   - `chore: ...`, `docs: ...`, `refactor: ...` → no version bump
2. Merge to `main` — release-please auto-creates/updates a **Release PR**
3. Review the Release PR (version bump, CHANGELOG, version file changes)
4. Merge the Release PR to trigger the release:
   - Git tag (`vX.Y.Z`) created automatically
   - GitHub Release with changelog published automatically
   - `plugin.json` and `marketplace.json` versions bumped automatically
5. Users update via: `/plugin update uds-orchestrator@ionos-uds`

**Important:** Do NOT manually edit version numbers in `.claude-plugin/plugin.json`
or `.claude-plugin/marketplace.json`. Let release-please handle all version bumps.
