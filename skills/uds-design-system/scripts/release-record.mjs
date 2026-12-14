#!/usr/bin/env node
// Writes a system's version record, project/uds-release.json (references/release-format.md).
//
// Usage:
//   node release-record.mjs --action setup|update|fonts --by "<name>" \
//     --release <unpacked>/release.json --release-sha256 <hex> \
//     --staged <dir> [--previous <current uds-release.json>] [--live <list.json>] \
//     [--checks '{"release":"pass","shadows":"pass"}'] > uds-release.json
//
// --staged  the folder holding the system exactly as sent (system root: README.md, tokens.json, …),
//           including the plugin's README and usage page. Its checksums become the record's files.
// --live    the system's files as the artifact serves them now (list_files output, or {path: sha256}),
//           used to see which fonts the organization has added.
// --previous the record being replaced. Its history is kept and grows by one entry.
// For --action fonts, --release and --staged may be left out: the record's release and files stay.

import { join, resolve } from 'node:path';
import { args, compareVersions, fail, isFont, isGenerated, readJson, sha256File, walk } from './lib.mjs';
import { readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const S = 'release-record';
const a = args(process.argv.slice(2));
if (!['setup', 'update', 'fonts'].includes(a.action)) fail(S, '--action must be setup, update or fonts', 2);
if (!a.by || a.by === true) fail(S, '--by is required (the person you work for)', 2);

const here = dirname(fileURLToPath(import.meta.url));
const plugin = JSON.parse(readFileSync(join(here, '..', '..', '..', '.claude-plugin', 'plugin.json'), 'utf8'));
const prev = a.previous ? readJson(a.previous, S) : null;
if (a.action !== 'setup' && !prev) fail(S, `--action ${a.action} needs --previous (the current uds-release.json)`, 2);
if (a.action === 'setup' && prev) fail(S, 'a setup starts a new record; for an existing system use --action update', 2);

// The live system's files, normalised to system paths (no "project/" prefix).
function liveFiles(path) {
  if (!path) return null;
  const raw = readJson(path, S);
  const list = Array.isArray(raw.files) ? raw.files : null;
  const map = {};
  if (list) for (const f of list) { if (!f.of_type) map[f.path.replace(/^project\//, '')] = f.sha256 || null; }
  else for (const [p, s] of Object.entries(raw)) map[p.replace(/^project\//, '')] = s;
  return map;
}
const live = liveFiles(a.live);

let installed;
let files;
let fonts;
let fileChanges = { added: 0, changed: 0, removed: 0 };

if (a.action === 'fonts') {
  ({ installed, files, fonts } = prev);
} else {
  if (!a.release || !a.staged || !a['release-sha256']) fail(S, '--release, --staged and --release-sha256 are required', 2);
  const rel = readJson(a.release, S);
  if (a.action === 'update' && compareVersions(rel.version, prev.installed.version) < 0 && !a['allow-downgrade']) {
    fail(S, `release ${rel.version} is older than the installed ${prev.installed.version}; pass --allow-downgrade only after the person agreed`);
  }
  installed = { version: rel.version, date: rel.date, source: rel.source, storybook: rel.storybook };
  fonts = rel.fonts;
  const staged = resolve(a.staged);
  files = {};
  for (const f of walk(staged)) {
    if (isFont(f) || (isGenerated(f) && f !== 'usage-best-practices.md')) continue;
    files[f] = sha256File(join(staged, f));
  }
  const before = prev?.files || {};
  for (const [f, s] of Object.entries(files)) {
    if (!(f in before)) fileChanges.added++;
    else if (before[f] !== s) fileChanges.changed++;
  }
  for (const f of Object.keys(before)) if (!(f in files)) fileChanges.removed++;
}

// Fonts: which the organization has added, and whether each is the UDS team's file.
const fontState = fonts.map((f) => {
  const have = live && f.file in live;
  const same = have && f.sha256 && live[f.file] ? live[f.file] === f.sha256 : null;
  return { file: f.file, present: Boolean(have), matchesUds: same };
});
const checks = a.checks ? JSON.parse(a.checks) : {};
checks.fontsMissing = fontState.filter((f) => !f.present).length;
const differ = fontState.filter((f) => f.present && f.matchesUds === false).map((f) => f.file);
if (differ.length) checks.fontsDifferentFromUds = differ;

const entry = {
  action: a.action,
  version: installed.version,
  from: a.action === 'setup' ? null : prev.installed.version,
  at: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
  by: a.by,
  plugin: plugin.version,
  ...(a['release-sha256'] ? { releaseSha256: a['release-sha256'] } : {}),
  files: fileChanges,
  checks,
};

const record = {
  schema: 1,
  installed,
  files,
  fonts,
  history: [...(prev?.history || []), entry],
};
process.stdout.write(`${JSON.stringify(record, null, 2)}\n`);
