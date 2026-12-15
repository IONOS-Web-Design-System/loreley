# Loreley (repository: loreley, formerly uds-orchestrator)

The cloud servers and service containers still read the skills from `~/pipeline/uds-orchestrator` and
`/app/template/uds-orchestrator`: those deployment paths kept the old name on purpose.

Claude plugins for IONOS Group's design and creative work. One marketplace, `ionos-uds`
(`.claude-plugin/marketplace.json`), with two plugins over the same repository root:
`loreley` (designers and frontend developers) and `loreley-agen` (the Agen pipeline team).

## Repository Structure

```
.claude-plugin/marketplace.json — The marketplace: both plugins' entries (name, version, skills list,
                                  MCP or hooks path), and `renames` (uds-orchestrator -> loreley)
mcp/loreley.json               — loreley's MCP servers (uds-docs, playwright)
hooks/jira-sync/               — loreley-agen's Jira sync hook scripts (plain Node ESM); the hook wiring is inline
                                  in its marketplace entry (an entry cannot name a hooks file)
.jira-sync.json                — Links this repo to its Jira project, component and default epic
skills/<name>/SKILL.md         — Every skill, user-facing and pipeline; each plugin lists its own
  uds-design-system, uds-style-guide, imagine, uds-setup, uds-components, uds-figma,
  vercel-react-best-practices                        — loreley
  uds-asset-moderator, uds-image, uds-showroom, uds-wireframe, uds-interface, uds-ui-core,
  remotion-best-practices, uds-style-guide, iter-skill, jira-sync — loreley-agen
scripts/                       — Guards (check-*.mjs), tests (*.test.mjs), helper clients
internal/                      — Not in any plugin (local/dev only)
```

The Agen services (uds-moderator, agent-svc, image-svc) read the pipeline skills from a checkout
of this repository by path, `skills/<name>/`. Never rename or move those folders, and keep text
meant only for people out of their `rules/` folders (put it in a `references/` folder instead).

## Conventions

- **No files at default component paths.** Nothing at the repo root's `commands/`, `agents/`,
  `.mcp.json`, `hooks/hooks.json` or `.claude-plugin/plugin.json`: Claude Code loads those into
  every plugin entry. A plugin's MCP file lives at its own path, named in its entry; its hooks are inline in the entry
  (Claude Code refuses a hooks file path in a marketplace entry and loads none).
- **Skills, not commands.** A slash command is a skill with `argument-hint` and `$ARGUMENTS`.
- **SKILL.md** files have YAML frontmatter with `name` (equal to the folder name) and `description`.
- **A new skill** is listed in one plugin's `skills` in `marketplace.json`
  (`scripts/plugins.test.mjs` fails on a skill folder no plugin lists).
- **Component documentation is not copied here.** `uds-components` looks components up in the UDS
  docs MCP and the installed package's guidelines. Keep only rules that aren't about one component.
- **Rule files** go in `skills/{skill-name}/rules/` with kebab-case names.
- **Hook scripts** must fail open: on any error they exit 0 with at most one line of output, so a
  broken helper never blocks a session.
- **No internal hostnames, URLs, IP addresses or tokens** in committed files: this repository is public.

## MCP Configuration

- **UDS docs MCP** (`uds-docs`) and **Playwright MCP**: declared in `mcp/loreley.json`, named by the
  `loreley` entry. `loreley-agen` has none.
- **Figma MCP**: platform-managed by Claude Code, not declared here.

## Local Testing

```bash
claude plugin validate . --strict        # the marketplace and both entries
node --test scripts/*.test.mjs            # structure, release scripts, imagine client
# Exactly what each plugin installs, in a throwaway Claude config:
CLAUDE_CONFIG_DIR=$(mktemp -d) sh -c 'claude plugin marketplace add "$PWD" && \
  claude plugin install loreley@ionos-uds && claude plugin details loreley@ionos-uds'
```

`validate` doesn't read the entries' paths and `details` doesn't count an entry's hooks, so a broken
entry passes both. Check what a session actually loads in a throwaway config, from a repo with a
`.jira-sync.json`: install both plugins, run `claude -p x --debug-file <f>`, and expect
`Registered 3 hooks` and no `Hook load failed` or `Stubbing unparseable marketplace plugin entry` in `<f>`.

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

`scripts/check-jira-sync-hooks.mjs` — fixture checks for the jira-sync hooks: throwaway git repos, the JSON
Claude Code sends each hook, and the hook's output. Needs node and git. Wired into CI (`skills-guards.yml`):

```bash
node scripts/check-jira-sync-hooks.mjs [--verbose]   # 0 green, 1 a check failed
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
   - Both plugin versions in `marketplace.json` bumped automatically
5. Users update via: `/plugin update loreley@ionos-uds` (the team also `loreley-agen@ionos-uds`)

**Important:** Do NOT manually edit version numbers in `.claude-plugin/marketplace.json`. Let release-please handle all version bumps.
