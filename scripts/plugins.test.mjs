// Structure of the plugins this repo publishes: which skills exist, what each plugin lists, and
// that nothing sits where Claude Code would load it into every plugin.
// Run: node --test scripts/plugins.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** A skill's SKILL.md: its frontmatter as flat `key: value` pairs (quotes stripped), and its body. */
export function readSkill(name) {
  const text = readFileSync(join(ROOT, 'skills', name, 'SKILL.md'), 'utf8');
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  const frontmatter = {};
  if (m) {
    for (const line of m[1].split('\n')) {
      const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
      if (kv) frontmatter[kv[1]] = kv[2].trim().replace(/^(["'])(.*)\1$/, '$2');
    }
  }
  return { frontmatter, body: m ? text.slice(m[0].length) : text };
}

const exists = (p) => existsSync(join(ROOT, p));

test('imagine is a skill that takes arguments', () => {
  const { frontmatter, body } = readSkill('imagine');
  assert.equal(frontmatter.name, 'imagine');
  assert.ok(frontmatter['argument-hint'], 'imagine has no argument-hint');
  assert.match(body, /\$ARGUMENTS/);
  assert.equal(exists('commands/imagine.md'), false, 'commands/imagine.md is still there');
});

test('uds-design-system takes its mode as an argument', () => {
  const { frontmatter, body } = readSkill('uds-design-system');
  assert.match(frontmatter['argument-hint'] ?? '', /setup\|update\|check\|sync\|release/);
  assert.match(body, /\$ARGUMENTS/);
  assert.equal(exists('commands/design-system.md'), false, 'commands/design-system.md is still there');
});

/** Every `rules/<file>.md` a skill's body names, as written. */
const namedRules = (body) => [...new Set([...body.matchAll(/`rules\/([\w./-]+\.md)`/g)].map((m) => m[1]))];

test('uds-setup has the setup, audit and troubleshoot modes', () => {
  const { frontmatter, body } = readSkill('uds-setup');
  assert.equal(frontmatter.name, 'uds-setup');
  for (const mode of ['new', 'audit', 'troubleshoot']) assert.match(frontmatter['argument-hint'] ?? '', new RegExp(`\\b${mode}\\b`));
  const named = namedRules(body);
  assert.ok(named.length >= 5, `only ${named.length} rule files named`);
  for (const f of named) assert.ok(exists(`skills/uds-setup/rules/${f}`), `rules/${f} is named but missing`);
  assert.equal(exists('skills/uds-project-setup'), false, 'skills/uds-project-setup is still there');
  for (const c of ['uds-setup', 'uds-audit']) assert.equal(exists(`commands/${c}.md`), false, `commands/${c}.md is still there`);
});

const CORE_COPIES = ['action-utilities', 'border-tokens', 'button-tokens', 'corner-radius', 'gradient-tokens', 'semantic-tokens',
  'spacing-tokens', 'surface-tokens', 'tailwind-utilities', 'tailwind-variants', 'text-tokens', 'theme-system'];

test('uds-components carries rules, not copies', () => {
  const rules = join('skills', 'uds-components', 'rules');
  assert.equal(readSkill('uds-components').frontmatter.name, 'uds-components');
  assert.equal(exists('skills/uds-usage-best-practices'), false, 'skills/uds-usage-best-practices is still there');
  const files = readdirSync(join(ROOT, rules));
  assert.deepEqual(files.filter((f) => f.startsWith('react-')), [], 'component copies left');
  for (const c of CORE_COPIES) assert.equal(files.includes(`core-${c}.md`), false, `core-${c}.md is a copy`);
  assert.equal(files.includes('quick-ref-components.md'), false, 'quick-ref-components.md is a copy');
  assert.equal(exists('skills/uds-components/AGENTS.md'), false, 'AGENTS.md compiles the copies');
  for (const keep of ['ai-gradient.md', 'common-mistakes.md', 'core-icon-name-lookup.md', 'icon-groups.md',
    'quick-ref-icons.md', 'quick-ref-tokens.md', 'quick-ref-typography.md']) {
    assert.ok(files.includes(keep), `${keep} is missing`);
  }
  const { body } = readSkill('uds-components');
  for (const f of namedRules(body)) assert.ok(files.includes(f), `rules/${f} is named but missing`);
});

test('uds-components says how to look a component up', () => {
  const { body } = readSkill('uds-components');
  assert.match(body, /docs-show/);
  assert.match(body, /node_modules\/@ionos-web-design-system\/react\/guidelines/);
  assert.match(body, /never from memory/i);
  assert.match(body, /hand-written/i, 'says code wins over a hand-written props table');
});

test('uds-figma has build and verify', () => {
  const { frontmatter, body } = readSkill('uds-figma');
  assert.equal(frontmatter.name, 'uds-figma');
  for (const mode of ['build', 'verify']) assert.match(frontmatter['argument-hint'] ?? '', new RegExp(`\\b${mode}\\b`));
  for (const f of ['workflow-figma-to-code.md', 'workflow-verification.md']) assert.ok(exists(`skills/uds-figma/rules/${f}`), `${f} missing`);
  for (const f of namedRules(body)) assert.ok(exists(`skills/uds-figma/rules/${f}`), `rules/${f} is named but missing`);
  for (const c of ['uds-component', 'uds-figma-build', 'uds-verify']) assert.equal(exists(`commands/${c}.md`), false, `commands/${c}.md is still there`);
});

test('ai-gradient keeps the team decisions', () => {
  const text = readFileSync(join(ROOT, 'skills', 'uds-components', 'rules', 'ai-gradient.md'), 'utf8');
  assert.match(text, /RETIRED/);
  assert.match(text, /sparkles/);
});

test('no file in a loreley skill points at a rule file the skill does not have', () => {
  const skills = JSON.parse(readFileSync(join(ROOT, '.claude-plugin', 'marketplace.json'), 'utf8'))
    .plugins.find((p) => p.name === 'loreley').skills.map((s) => s.replace(/^\.\/skills\//, ''));
  for (const skill of skills) {
    const dir = join(ROOT, 'skills', skill);
    const files = ['SKILL.md', ...(existsSync(join(dir, 'rules')) ? readdirSync(join(dir, 'rules'), { recursive: true }).filter((f) => String(f).endsWith('.md')).map((f) => `rules/${f}`) : [])];
    for (const f of files) {
      const text = readFileSync(join(dir, f), 'utf8');
      for (const m of text.matchAll(/(?<![\w/.-])rules\/([\w./-]+\.md)/g)) {
        assert.ok(existsSync(join(dir, 'rules', m[1])), `${skill}/${f} points at rules/${m[1]}, which ${skill} does not have`);
      }
    }
  }
});

const PIPELINE = ['uds-asset-moderator', 'uds-style-guide', 'uds-image', 'uds-showroom', 'uds-wireframe', 'uds-interface',
  'uds-ui-core', 'remotion-best-practices'];
const marketplace = () => JSON.parse(readFileSync(join(ROOT, '.claude-plugin', 'marketplace.json'), 'utf8'));
const entry = (name) => marketplace().plugins.find((p) => p.name === name);
const listed = (e) => (e.skills ?? []).map((s) => s.replace(/^\.\/skills\//, ''));

test('marketplace: ionos-uds with loreley and loreley-agen, renames uds-orchestrator', () => {
  const m = marketplace();
  assert.equal(m.name, 'ionos-uds');
  assert.deepEqual(m.renames, { 'uds-orchestrator': 'loreley' });
  assert.deepEqual(m.plugins.map((p) => p.name), ['loreley', 'loreley-agen']);
  for (const p of m.plugins) {
    assert.equal(p.source, './', `${p.name} source`);
    assert.equal(p.strict, false, `${p.name} strict`);
    assert.ok(p.version && p.description, `${p.name} needs version and description`);
  }
});

test('every listed skill folder has a SKILL.md whose name matches the folder', () => {
  for (const p of marketplace().plugins) {
    for (const s of p.skills) {
      assert.match(s, /^\.\/skills\/[\w-]+$/, `${p.name} lists ${s}`);
      assert.equal(readSkill(s.slice('./skills/'.length)).frontmatter.name, s.slice('./skills/'.length), s);
    }
  }
});

test('loreley lists no pipeline skill but the style guide, and no hooks', () => {
  const e = entry('loreley');
  assert.deepEqual(listed(e).filter((s) => PIPELINE.includes(s)), ['uds-style-guide']);
  assert.equal('hooks' in e, false);
  assert.equal(e.mcpServers, './mcp/loreley.json');
  const mcp = JSON.parse(readFileSync(join(ROOT, 'mcp', 'loreley.json'), 'utf8')).mcpServers;
  assert.deepEqual(Object.keys(mcp).sort(), ['playwright', 'uds-docs']);
});

test('loreley-agen lists every pipeline skill and iter-skill, and no MCP servers', () => {
  const e = entry('loreley-agen');
  for (const s of [...PIPELINE, 'iter-skill']) assert.ok(listed(e).includes(s), `loreley-agen misses ${s}`);
  assert.equal('mcpServers' in e, false);
});

test('nothing sits at a default component path (it would load into every plugin)', () => {
  for (const p of ['commands', '.mcp.json', 'hooks/hooks.json', '.claude-plugin/plugin.json', 'agents']) {
    assert.equal(exists(p), false, `${p} exists`);
  }
});

test('release-please bumps both plugin versions', () => {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'release-please-config.json'), 'utf8'));
  const paths = cfg.packages['.']['extra-files'].map((f) => `${f.path} ${f.jsonpath}`);
  assert.ok(paths.includes('.claude-plugin/marketplace.json $.plugins[0].version'));
  assert.ok(paths.includes('.claude-plugin/marketplace.json $.plugins[1].version'));
  assert.equal(paths.some((p) => p.startsWith('.claude-plugin/plugin.json')), false);
});

test('every skill folder is listed by a plugin', () => {
  const all = new Set(marketplace().plugins.flatMap(listed));
  for (const d of readdirSync(join(ROOT, 'skills'), { withFileTypes: true })) {
    if (d.isDirectory()) assert.ok(all.has(d.name), `skills/${d.name} is in no plugin`);
  }
});

test('loreley-agen carries the jira-sync hooks; loreley carries none', () => {
  const agen = entry('loreley-agen');
  // A marketplace entry takes its hooks only inline: Claude Code refuses a file path there
  // ("the file-path and array forms are not yet supported in a marketplace entry") and loads none.
  // Inline, it is the event map itself: a { "hooks": ... } wrapper (a hooks file's shape) makes the
  // whole entry unparseable ("hooks: Unrecognized key"), so the plugin loads stubbed, with no hooks.
  assert.equal(typeof agen.hooks, 'object', 'loreley-agen hooks must be an inline object, not a path');
  assert.ok(agen.hooks && !Array.isArray(agen.hooks) && !('hooks' in agen.hooks), 'loreley-agen hooks is the event map, with no "hooks" wrapper');
  assert.ok(listed(agen).includes('jira-sync'), 'loreley-agen does not list jira-sync');
  const hooks = agen.hooks;
  assert.deepEqual(Object.keys(hooks).sort(), ['PostToolUse', 'SessionStart', 'Stop']);
  for (const h of Object.values(hooks).flat().flatMap((g) => g.hooks)) {
    const script = /\$\{CLAUDE_PLUGIN_ROOT\}\/([\w/.-]+\.mjs)/.exec(h.command)?.[1];
    assert.ok(script && exists(script), `hook command runs a missing script: ${h.command}`);
  }
  assert.equal('hooks' in entry('loreley'), false);
  assert.equal(readSkill('jira-sync').frontmatter.name, 'jira-sync');
  assert.ok(readSkill('jira-sync').frontmatter['argument-hint'], 'jira-sync has no argument-hint');
});

test('skill text never depends on ${CLAUDE_PLUGIN_ROOT} being substituted', () => {
  // A skill's prose isn't documented to get ${CLAUDE_PLUGIN_ROOT}; it always knows its own folder
  // ("Base directory for this skill"). Shell lines may use it with a fallback: ${CLAUDE_PLUGIN_ROOT:-}.
  for (const d of readdirSync(join(ROOT, 'skills'), { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    let inFence = false;
    for (const [i, line] of readFileSync(join(ROOT, 'skills', d.name, 'SKILL.md'), 'utf8').split('\n').entries()) {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (!line.includes('CLAUDE_PLUGIN_ROOT')) continue;
      assert.ok(inFence && line.includes('${CLAUDE_PLUGIN_ROOT:-'), `skills/${d.name}/SKILL.md:${i + 1} relies on \${CLAUDE_PLUGIN_ROOT}: ${line.trim()}`);
    }
  }
});

test('the repository is loreley: no file names the old GitHub address or a home-folder checkout of the old name', async () => {
  // The repo was renamed uds-orchestrator -> loreley. GitHub forwards the old address, so a stale one
  // keeps working until someone creates a new repo under that name. Kept on purpose, and not matched:
  // the `renames` map (plugin migration), the plugin cache name, the cloud servers' and containers'
  // mount paths (~/pipeline/uds-orchestrator, /app/template/uds-orchestrator), CHANGELOG.md, internal/
  // and docs/ (history).
  const { execFileSync } = await import('node:child_process');
  const files = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).split('\n')
    .filter((f) => /\.(md|mdx|mjs|cjs|js|ts|tsx|json|ya?ml|sh|txt|toml)$/.test(f) && f !== 'CHANGELOG.md' && !/^(internal|docs)\//.test(f) && existsSync(join(ROOT, f)));
  const stale = /IONOS-Web-Design-System\/uds-orchestrator|(?:~|\$HOME|\$\{HOME\}|\/Users\/[^/\s]+)\/uds-orchestrator\b/;
  const hits = [];
  for (const f of files) {
    const text = readFileSync(join(ROOT, f), 'utf8');
    if (text.includes('\0')) continue;
    text.split('\n').forEach((line, i) => { if (stale.test(line)) hits.push(`${f}:${i + 1}`); });
  }
  assert.deepEqual(hits, [], `old repository address or checkout path in:\n${hits.join('\n')}`);
});

test('imagine finds its script from the loreley cache, in bash and zsh, and never a stale uds-orchestrator copy', async () => {
  // The Bash tool runs the person's login shell (zsh on a Mac) without CLAUDE_PLUGIN_ROOT, so the
  // locating block falls back to the plugin cache. zsh aborts a command when any glob matches
  // nothing, and an old uds-orchestrator cache must not win over loreley's.
  const { spawnSync } = await import('node:child_process');
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync, realpathSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const body = readSkill('imagine').body;
  const block = [...body.matchAll(/```bash\n([\s\S]*?)```/g)].map((m) => m[1]).find((b) => b.includes('CLAUDE_PLUGIN_ROOT'));
  assert.ok(block, 'imagine has a bash block that locates scripts/imagine.mjs');
  const shells = ['bash', 'zsh'].filter((s) => spawnSync('sh', ['-c', `command -v ${s}`]).status === 0);
  for (const stale of [false, true]) {
    const home = realpathSync(mkdtempSync(join(tmpdir(), 'imagine-home-')));
    const plant = (plugin, version) => {
      const dir = join(home, '.claude', 'plugins', 'cache', 'ionos-uds', plugin, version, 'scripts');
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'imagine.mjs'), '');
    };
    plant('loreley', '4.0.0');
    if (stale) plant('uds-orchestrator', '3.13.0');
    for (const shell of shells) {
      const r = spawnSync(shell, ['-c', `${block}\nprintf '%s' "$IM"`], {
        cwd: home, encoding: 'utf8', env: { HOME: home, PATH: process.env.PATH, ZDOTDIR: home },
      });
      assert.equal(r.stdout.replace(/\/+/g, '/'), join(home, '.claude/plugins/cache/ionos-uds/loreley/4.0.0/scripts/imagine.mjs'),
        `${shell}${stale ? ' with a stale uds-orchestrator cache' : ''}: ${r.stderr}`);
    }
    rmSync(home, { recursive: true, force: true });
  }
});
