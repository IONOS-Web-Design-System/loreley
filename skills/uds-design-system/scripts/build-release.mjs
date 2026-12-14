#!/usr/bin/env node
// UDS team only. Packs a finished UDS design system into a release ZIP (references/release-format.md).
//
// Usage:
//   node build-release.mjs --system <dir> --version <x.y.z[-rN]> --commit <sha> \
//     --storybook <url> --mcp <url> --changelog <CHANGELOG.md> --out <dir> \
//     [--previous <x.y.z>] [--name "IONOS Universal Design System"]
//
// <dir> is the system root: the folder holding tokens.json and README.md, with every logo,
// icon and picture as a file under assets/<Group>/ and the font files under fonts/.
// Writes <out>/uds-design-system-<version>.zip and its .sha256. Exit 1 on any problem.

import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  args, compareVersions, countSystem, fail, isFont, isGenerated, isAssetFile, parseVersion, readJson, sha256File, walk,
} from './lib.mjs';

const S = 'build-release';
const a = args(process.argv.slice(2));
for (const k of ['system', 'version', 'commit', 'storybook', 'mcp', 'changelog', 'out']) {
  if (!a[k] || a[k] === true) fail(S, `--${k} is required`, 2);
}
if (!parseVersion(a.version)) fail(S, `--version ${a.version} is not x.y.z or x.y.z-rN`);
if (a.previous && !parseVersion(a.previous)) fail(S, `--previous ${a.previous} is not x.y.z or x.y.z-rN`);
if (a.previous && compareVersions(a.previous, a.version) >= 0) fail(S, `--previous ${a.previous} is not older than ${a.version}`);
for (const k of ['storybook', 'mcp']) if (!/^https:\/\//.test(a[k])) fail(S, `--${k} must be an https URL`);

const here = dirname(fileURLToPath(import.meta.url));
const pluginRoot = join(here, '..', '..', '..');
const plugin = JSON.parse(readFileSync(join(pluginRoot, '.claude-plugin', 'plugin.json'), 'utf8'));

const sys = resolve(a.system);
const all = walk(sys);
for (const req of ['README.md', 'tokens.json', 'components/bundle.js', 'components/bundle.css', 'components/index.d.ts']) {
  if (!all.includes(req)) fail(S, `${req} is missing from ${sys}`);
}
const problems = [];

// Shadows must pass before anything ships.
try {
  execFileSync(process.execPath, [join(here, 'check-shadows.mjs'), join(sys, 'components/bundle.css')], { stdio: 'pipe' });
} catch (e) {
  fail(S, `shadow check failed:\n${e.stdout}`);
}

const tokens = readJson(join(sys, 'tokens.json'), S);
const fonts = (tokens.type?.fonts || []).map((f) => {
  if (!f.file) return { ...f, sha256: null };
  const p = join(sys, f.file);
  if (!existsSync(p)) problems.push(`font ${f.file} is named in tokens.json but not in the system; its checksum cannot be recorded`);
  return { file: f.file, family: f.family, weight: f.weight, style: f.style || 'normal', sha256: existsSync(p) ? sha256File(p) : null };
});

// The files that ship.
const ship = all.filter((f) => !isGenerated(f) && !isFont(f));
for (const f of ship) {
  if (statSync(join(sys, f)).size > 15 * 1024 * 1024) problems.push(`${f} is over the 15 MiB per-file limit of a design system`);
}

// A release goes to other organizations. Never in one: an agent-instruction file (a SKILL.md, under any suffix, that
// agents there would read as instructions), or the reports the Design System page's converter leaves behind when it
// migrates a system (MIGRATION-REPORT.md, migration-map.json). Remove them from the team's system, never the release.
for (const f of ship) {
  const name = basename(f);
  if (/^skill([._-].*)?\.md$/i.test(name) || /^(migration-report\.md|migration-map\.json)$/i.test(name)) {
    problems.push(`${f} is an agent-instruction file or a converter's report: remove it from the team's system`);
  }
}

// The index, as a template with no upload ids. Every asset file has a record and every record a file.
let index = all.includes('design-system.json') ? readJson(join(sys, 'design-system.json'), S) : null;
if (!index) fail(S, 'design-system.json is missing: the release needs the index for title, namespace, libraries and asset groups');
const keep = ['v', 'layout', 'title', 'namespace', 'libraries', 'groups', 'assetGroups'];
const template = Object.fromEntries(keep.filter((k) => k in index).map((k) => [k, index[k]]));
if (a.name) template.title = a.name;
const assetFiles = new Set(ship.filter(isAssetFile));
const recorded = new Set();
for (const [group, g] of Object.entries(template.assetGroups || {})) {
  for (const [key, rec] of Object.entries(g.files || {})) {
    delete rec.blob;
    const path = `assets/${group}/${rec.name}`;
    recorded.add(path);
    if (!assetFiles.has(path)) problems.push(`index names ${path} but the file is not in the system`);
  }
}
for (const p of assetFiles) if (!recorded.has(p)) problems.push(`${p} is in the system but not in the index's assetGroups`);

if (problems.length) fail(S, `not built:\n- ${problems.join('\n- ')}`);

// Stage, record, zip.
const name = `uds-design-system-${a.version}`;
const out = resolve(a.out);
const stage = join(out, name);
rmSync(stage, { recursive: true, force: true });
mkdirSync(stage, { recursive: true });
const files = {};
for (const f of ship) {
  const dest = join(stage, 'system', f);
  mkdirSync(dirname(dest), { recursive: true });
  if (f === 'design-system.json') continue;
  copyFileSync(join(sys, f), dest);
}
writeFileSync(join(stage, 'system', 'design-system.json'), `${JSON.stringify(template, null, 2)}\n`);
copyFileSync(resolve(a.changelog), join(stage, 'CHANGELOG.md'));
for (const f of walk(stage)) files[f] = sha256File(join(stage, f));

const release = {
  schema: 1,
  name: template.title,
  version: a.version,
  previous: a.previous || null,
  date: new Date().toISOString().slice(0, 10),
  source: { repo: 'IONOS-Web-Design-System/uds', commit: a.commit, package: `@ionos-web-design-system/react@${a.version.replace(/-r\d+$/, '')}` },
  builtWith: { plugin: plugin.name, version: plugin.version },
  storybook: { url: a.storybook, mcp: a.mcp },
  fonts,
  counts: { ...countSystem(tokens, ship), files: Object.keys(files).length },
  files,
};
writeFileSync(join(stage, 'release.json'), `${JSON.stringify(release, null, 2)}\n`);

const zip = join(out, `${name}.zip`);
rmSync(zip, { force: true });
const list = walk(stage).join('\n');
try {
  execFileSync('zip', ['-X', '-q', '-@', zip], { cwd: stage, input: list });
} catch (e) {
  fail(S, `zip failed (is the zip command installed?): ${e.message}`);
}
const digest = sha256File(zip);
writeFileSync(`${zip}.sha256`, `${digest}  ${basename(zip)}\n`);
rmSync(stage, { recursive: true, force: true });

process.stdout.write(
  `${JSON.stringify({ zip, sha256: digest, version: a.version, previous: release.previous, counts: release.counts, fontsWithoutChecksum: fonts.filter((f) => !f.sha256).map((f) => f.file) }, null, 2)}\n`,
);
