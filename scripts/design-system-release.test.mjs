// Tests for the uds-design-system release scripts and the rules they embed.
// Run: node --test scripts/design-system-release.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as lib from '../skills/uds-design-system/scripts/lib.mjs';

const parseLive = (...a) => lib.parseLive(...a);
const sameSha = (...a) => lib.sameSha(...a);

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPTS = join(ROOT, 'skills', 'uds-design-system', 'scripts');
const STYLE_GUIDE = join(ROOT, 'skills', 'uds-style-guide');
const sha = (s) => createHash('sha256').update(s).digest('hex');
const node = (script, args) => spawnSync(process.execPath, [join(SCRIPTS, script), ...args], { encoding: 'utf8' });

// ── A small but complete system: passes check-shadows, one font, one asset ──────────────────────
function shadowCss() {
  const scale = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', 'none'].map((s) => `shadow-${s}`);
  const dir = ['top', 'bottom'].flatMap((d) => ['xs', 'sm', 'md', 'lg', 'xl'].map((s) => `shadow-${d}-${s}`));
  const layers = Array(5).fill('0 1px 2px #0001').join(',');
  const rule = (cls) => `.${cls.replace(/:/g, '\\:')}{box-shadow:${layers}}`;
  const all = [...scale, ...dir];
  const variants = ['hover', 'active', 'focus-visible', 'group-hover'].flatMap((v) => all.map((c) => `${v}:${c}`));
  return [...all, ...variants].map(rule).join('\n');
}

function makeSystem(dir, extra = {}) {
  const files = {
    'README.md': '# UDS\n',
    'tokens.json': JSON.stringify({
      name: 'UDS',
      color: { themes: [{ id: 'light' }], tokens: [{ name: 'ink', value: '#000' }] },
      type: { fonts: [{ family: 'Overpass', file: 'fonts/Overpass-Regular.woff2', weight: '400' }], groups: [] },
    }),
    'design-system.json': JSON.stringify({
      v: 3, layout: 'files', title: 'UDS', namespace: 'IonosWebDesignSystemReact', libraries: [], groups: ['Logos'],
      assetGroups: { Logos: { name: 'Logos', tile: 'l', order: ['ionos.svg'], files: { 'ionos.svg': { name: 'ionos.svg', blob: 'b1', size: 6, type: 'image/svg+xml' } } } },
    }),
    'components/bundle.js': 'window.IonosWebDesignSystemReact={};\n',
    'components/bundle.css': shadowCss(),
    'components/index.d.ts': 'export {};\n',
    'components/Button/preview.html': '<!-- @dsCard group="Actions" height=88 -->\n',
    'fonts/Overpass-Regular.woff2': 'FONT',
    'assets/Logos/ionos.svg': '<svg/>',
    'assets/Logos/README.md': '# Logos\n',
    ...extra,
  };
  for (const [p, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), body);
  }
  return dir;
}

function buildRelease(sys, out) {
  const changelog = join(out, 'CHANGELOG.md');
  mkdirSync(out, { recursive: true });
  writeFileSync(changelog, '## 0.44.0\n');
  return node('build-release.mjs', [
    '--system', sys, '--version', '0.44.0', '--commit', '011c3988f',
    '--storybook', 'https://example.test/storybook/', '--mcp', 'https://example.test/mcp',
    '--changelog', changelog, '--out', out,
  ]);
}

// What Claude Code's Artifact tool prints for `list` with scope "files": 32-hex checksum prefixes, and the
// Design System type's own files next to the system's under project/.
function claudeCodeListing(files) {
  const lines = [
    '- "SKILL.md"  text/markdown  17838 bytes  sha256 79063b6b32edefe1f7dc6e40dd6c89f8…',
    '- "artifact-type/app.js"  text/javascript  2949231 bytes  sha256 69d6c660cbddb6da56c3ffb289581de8…',
    '- "index.html"  text/html  28817 bytes  sha256 2ac11bf5122a0751a15756d4faee7702…',
  ];
  for (const [p, body] of Object.entries(files)) {
    lines.push(`- "project/${p}"  text/plain  ${Buffer.byteLength(body)} bytes  sha256 ${sha(body).slice(0, 32)}…`);
  }
  return `Published files of https://claude.ai/artifact/x (version 1), 5 files by path:\n${lines.join('\n')}\n`;
}

// A setup's record and the system as it was sent, for the audit tests.
function installed() {
  const tmp = mkdtempSync(join(tmpdir(), 'uds-rel-'));
  const out = join(tmp, 'out');
  const res = buildRelease(makeSystem(join(tmp, 'sys')), out);
  assert.equal(res.status, 0, res.stderr);
  const unz = join(tmp, 'unz');
  mkdirSync(unz);
  execFileSync('unzip', ['-q', join(out, 'uds-design-system-0.44.0.zip'), '-d', unz]);
  // The staging folder: the release's system/ plus the usage page the plugin adds.
  const staged = join(unz, 'system');
  writeFileSync(join(staged, 'usage-best-practices.md'), '# Usage best practices\n');
  const sent = {};
  for (const e of readdirSync(staged, { recursive: true, withFileTypes: true })) {
    if (!e.isFile()) continue;
    const rel = relative(staged, join(e.parentPath, e.name)).split(sep).join('/');
    sent[rel] = readFileSync(join(staged, rel), 'utf8');
  }
  const fullMap = Object.fromEntries(Object.entries(sent).map(([p, b]) => [`project/${p}`, sha(b)]));
  fullMap['project/fonts/Overpass-Regular.woff2'] = sha('FONT');
  writeFileSync(join(tmp, 'live-full.json'), JSON.stringify(fullMap));
  const rec = node('release-record.mjs', [
    '--action', 'setup', '--by', 'Test', '--release', join(unz, 'release.json'), '--release-sha256', 'abc',
    '--staged', staged, '--live', join(tmp, 'live-full.json'),
  ]);
  assert.equal(rec.status, 0, rec.stderr);
  writeFileSync(join(tmp, 'record.json'), rec.stdout);
  return { tmp, sent: { ...sent, 'fonts/Overpass-Regular.woff2': 'FONT' } };
}

// ── parseLive / sameSha ─────────────────────────────────────────────────────────────────────────
test('parseLive: a Claude Code file listing keeps only the system files, as system paths with their checksum prefixes', () => {
  const live = parseLive(claudeCodeListing({ 'README.md': 'a', 'components/bundle.css': 'b' }));
  assert.deepEqual(live, { 'README.md': sha('a').slice(0, 32), 'components/bundle.css': sha('b').slice(0, 32) });
});

test("parseLive: claude.ai's list_files JSON drops the type's files (of_type)", () => {
  const raw = { files: [{ path: 'project/README.md', sha256: sha('a') }, { path: 'index.html', sha256: sha('x'), of_type: true }] };
  assert.deepEqual(parseLive(JSON.stringify(raw)), { 'README.md': sha('a') });
});

test('parseLive: a {path: sha256} map keeps its project/ files without the prefix, or plain system paths as they are', () => {
  assert.deepEqual(parseLive(JSON.stringify({ 'project/README.md': 'aa', 'index.html': 'cc' })), { 'README.md': 'aa' });
  assert.deepEqual(parseLive(JSON.stringify({ 'README.md': 'aa', 'tokens.json': 'bb' })), { 'README.md': 'aa', 'tokens.json': 'bb' });
});

test('sameSha: a checksum prefix matches its full checksum, a different file does not, a missing one is unknown', () => {
  assert.equal(sameSha(sha('a'), `${sha('a').slice(0, 32)}…`), true);
  assert.equal(sameSha(sha('a').slice(0, 32), sha('a')), true);
  assert.equal(sameSha(sha('a'), sha('b').slice(0, 32)), false);
  assert.equal(sameSha(sha('a'), null), null);
  assert.equal(sameSha(sha('a'), sha('a').slice(0, 8)), null);
});

// ── audit-system / release-record with what Claude Code shows ───────────────────────────────────
test('audit-system: an untouched system listed by Claude Code is clean, with no added files and the UDS fonts', () => {
  const { tmp, sent } = installed();
  writeFileSync(join(tmp, 'listing.txt'), claudeCodeListing(sent));
  const r = node('audit-system.mjs', ['--record', join(tmp, 'record.json'), '--live', join(tmp, 'listing.txt')]);
  assert.equal(r.status, 0, r.stderr);
  const report = JSON.parse(r.stdout);
  assert.deepEqual(report.files.changedOnPage, []);
  assert.deepEqual(report.files.addedOnPage, []);
  assert.deepEqual(report.fonts.differentFromUds, []);
  assert.equal(report.fonts.present, 1);
  assert.equal(report.clean, true);
});

test('audit-system: a file edited on the page is reported, by its checksum prefix', () => {
  const { tmp, sent } = installed();
  writeFileSync(join(tmp, 'listing.txt'), claudeCodeListing({ ...sent, 'README.md': '# UDS, edited on the page\n' }));
  const report = JSON.parse(node('audit-system.mjs', ['--record', join(tmp, 'record.json'), '--live', join(tmp, 'listing.txt')]).stdout);
  assert.deepEqual(report.files.changedOnPage, ['README.md']);
  assert.equal(report.clean, false);
});

test('release-record --action fonts: fonts listed by Claude Code are present and the UDS files', () => {
  const { tmp, sent } = installed();
  writeFileSync(join(tmp, 'listing.txt'), claudeCodeListing(sent));
  const r = node('release-record.mjs', ['--action', 'fonts', '--by', 'Test', '--previous', join(tmp, 'record.json'), '--live', join(tmp, 'listing.txt')]);
  assert.equal(r.status, 0, r.stderr);
  const last = JSON.parse(r.stdout).history.at(-1);
  assert.equal(last.checks.fontsMissing, 0);
  assert.equal(last.checks.fontsDifferentFromUds, undefined);
});

// ── build-release / check-release ───────────────────────────────────────────────────────────────
test('build-release + check-release: a clean system builds and verifies', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'uds-rel-'));
  const out = join(tmp, 'out');
  assert.equal(buildRelease(makeSystem(join(tmp, 'sys')), out).status, 0);
  const unz = join(tmp, 'unz');
  mkdirSync(unz);
  const zip = join(out, 'uds-design-system-0.44.0.zip');
  execFileSync('unzip', ['-q', zip, '-d', unz]);
  const r = node('check-release.mjs', [unz, '--zip', zip, '--sha256-file', `${zip}.sha256`]);
  assert.equal(r.status, 0, r.stdout);
  assert.equal(JSON.parse(r.stdout).checks.shadows, 'pass');
});

test("build-release: refuses an agent-instruction file or a converter's report left in the system", () => {
  for (const leftover of ['assets/notes/SKILL.from-standalone.md', 'assets/notes/MIGRATION-REPORT.md', 'migration-map.json']) {
    const tmp = mkdtempSync(join(tmpdir(), 'uds-rel-'));
    const r = buildRelease(makeSystem(join(tmp, 'sys'), { [leftover]: 'x' }), join(tmp, 'out'));
    assert.equal(r.status, 1, `${leftover} was shipped`);
    assert.match(r.stderr, new RegExp(leftover.replace(/\./g, '\\.')));
  }
});

// ── The IONOS and STRATO visual language rule ───────────────────────────────────────────────────
// uds-moderator (src/plan/skills.ts), agent-svc (src/agents/prompt.ts) and image-svc (src/craft/) read a skill's
// SKILL.md and its rules/ folder into their prompts: the moderator and agent-svc every `<brand>-*.md` / `shared-*.md`
// there by name, image-svc by selection, and the moderator's and image-svc's coverage tests fail on a rules/ file they
// cannot reach. The visual language is for designs, prototypes and product UI built interactively: it lives outside
// rules/, so no pipeline prompt carries it and no coverage list needs it.
const skillMd = () => readFileSync(join(STYLE_GUIDE, 'SKILL.md'), 'utf8');
const visualRule = () => /`((?:rules|references)\/[\w.-]*visual-language[\w.-]*\.md)`/.exec(skillMd())?.[1];

test('visual language: the rule the style guide points to exists and is in the usage page', () => {
  const path = visualRule();
  assert.ok(path, 'uds-style-guide SKILL.md points to no visual-language rule');
  const body = readFileSync(join(STYLE_GUIDE, path), 'utf8');
  const page = execFileSync(process.execPath, [join(SCRIPTS, 'usage-page.mjs')], { encoding: 'utf8' });
  const firstSection = /^## (.+)$/m.exec(body)[1];
  assert.ok(page.includes(`### ${firstSection}`), 'the usage page does not embed the rule');
});

test('visual language: the rule is outside rules/, so no pipeline prompt loader reads it', () => {
  const path = visualRule();
  assert.ok(!path.startsWith('rules/'), `${path} is under rules/, where the moderator, agent-svc and image-svc read`);
  const underRules = readdirSync(join(STYLE_GUIDE, 'rules'), { recursive: true }).filter((f) => String(f).includes('visual-language'));
  assert.deepEqual(underRules, [], 'a visual-language file is (also) under rules/');
});

test('visual language: the style guide SKILL.md, which every planner prompt carries, only points to the rule', () => {
  const line = skillMd().split('\n').find((l) => l.includes('visual-language'));
  assert.doesNotMatch(line, /border|shadow|compact|comfortable|e-commerce/i);
});

test('pluginInfo reads the plugin name and version from the loreley marketplace entry', () => {
  const m = JSON.parse(readFileSync(join(ROOT, '.claude-plugin', 'marketplace.json'), 'utf8'));
  const e = m.plugins.find((p) => p.name === 'loreley');
  assert.deepEqual(lib.pluginInfo(ROOT), { name: 'loreley', version: e.version });
});

test('usage page names loreley, not uds-orchestrator', () => {
  const page = execFileSync(process.execPath, [join(SCRIPTS, 'usage-page.mjs')], { encoding: 'utf8' });
  assert.match(page, /loreley@ionos-uds/);
  assert.doesNotMatch(page, /uds-orchestrator@|uds-orchestrator plugin/);
  assert.match(page.split('\n')[0], /Generated from the loreley plugin v\d/);
});

// ── component-props.mjs: props from the Storybook docgen ────────────────────────────────────────
function storybookBuild(dir) {
  const write = (p, v) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), typeof v === 'string' ? v : JSON.stringify(v)); };
  write('manifests/components.json', {
    v: 0,
    components: {
      'atom-button': { id: 'atom-button', name: 'Button', docgen: { $ref: '../services/core/docgen/atom-button.json#/components/atom-button' } },
      'atom-ghost': { id: 'atom-ghost', name: 'Ghost', docgen: { $ref: '../services/core/docgen/atom-ghost.json#/components/atom-ghost' } },
      'atom-nodoc': { id: 'atom-nodoc', name: 'NoDoc' },
    },
  });
  write('services/core/docgen/atom-button.json', {
    components: {
      'atom-button': {
        argTypes: {
          concept: { name: 'concept', description: 'Visual concept.\nPick one.', table: { type: { summary: '"brand" | "monochrome" | "ai" | "callout"' }, defaultValue: { summary: '"monochrome"' } } },
          icon: { name: 'icon', description: 'Icon function.', table: { type: { summary: 'InjectIconFunction' } } },
        },
      },
    },
  });
  write('services/core/docgen/atom-ghost.json', { components: { 'atom-ghost': { argTypes: { text: { name: 'text', table: { type: { summary: 'string' } } } } } } });
  return join(dir, 'manifests', 'components.json');
}

test('component-props replaces the hand-written props table with the docgen one', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'uds-props-'));
  const manifest = storybookBuild(join(tmp, 'sb'));
  const readme = join(tmp, 'sys', 'components', 'Button', 'README.md');
  mkdirSync(dirname(readme), { recursive: true });
  writeFileSync(readme, '# Button\n\nIntro.\n\n## Props\n\n| Prop | Type |\n| `concept` | `"brand" \\| "monochrome" \\| "ai"` |\n\n## Do\n\n- Use brand for the main action.\n');
  const r = spawnSync(process.execPath, [join(SCRIPTS, 'component-props.mjs'), '--manifest', manifest, '--system', join(tmp, 'sys')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const report = JSON.parse(r.stdout);
  assert.deepEqual(report.updated, ['Button']);
  assert.deepEqual(report.noReadme, ['Ghost']);
  assert.deepEqual(report.noDocgen, ['NoDoc']);
  const text = readFileSync(readme, 'utf8');
  assert.match(text, /callout/);
  assert.match(text, /\| `concept` \| `"brand" \\\| "monochrome" \\\| "ai" \\\| "callout"` \| `"monochrome"` \| Visual concept\. Pick one\. \|/);
  assert.match(text, /\| `icon` \| `InjectIconFunction` \| — \| Icon function\. \|/);
  assert.match(text, /## Do\n\n- Use brand for the main action\.\n$/, 'the sections after Props are kept as they were');
  assert.match(text, /^# Button\n\nIntro\.\n\n## Props\n/);
});

test('component-props exits 2 when the manifest cannot be read', () => {
  const r = spawnSync(process.execPath, [join(SCRIPTS, 'component-props.mjs'), '--manifest', '/nope/components.json', '--system', '/tmp'], { encoding: 'utf8' });
  assert.equal(r.status, 2);
});
