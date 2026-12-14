#!/usr/bin/env node
// Audits a live UDS design system against its version record (references/release-format.md).
// Reads only checksums: nothing is downloaded.
//
// Usage: node audit-system.mjs --record <uds-release.json> --live <listing>
//   <listing>: the system's file listing saved as a file, as the Artifact tool printed it (Claude Code's `list` with
//   scope "files", checksum prefixes and all), claude.ai's `list_files` JSON, or a {path: sha256} map (lib parseLive).
// Prints a JSON report. Exit 0 always when both inputs read; 2 when they don't.

import { args, fail, isFont, isGenerated, readJson, readLive, sameSha } from './lib.mjs';

const S = 'audit-system';
const a = args(process.argv.slice(2));
if (!a.record || !a.live) fail(S, 'usage: node audit-system.mjs --record <uds-release.json> --live <listing>', 2);
const rec = readJson(a.record, S);
if (rec.schema !== 1 || !rec.files || !rec.installed) fail(S, `${a.record} is not a uds-release.json this plugin reads`, 2);

const live = readLive(a.live, S);

const changed = [];
const missing = [];
let unchanged = 0;
for (const [f, sum] of Object.entries(rec.files)) {
  if (!(f in live)) missing.push(f);
  else if (sameSha(live[f], sum) === false) changed.push(f);
  else unchanged++;
}
const added = Object.keys(live)
  .filter((f) => !(f in rec.files) && !isFont(f) && !isGenerated(f))
  .sort();

const fonts = (rec.fonts || []).map((f) => ({
  file: f.file,
  family: f.family,
  weight: f.weight,
  style: f.style,
  present: f.file in live,
  matchesUds: f.file in live ? sameSha(live[f.file], f.sha256) : null,
}));
const last = rec.history?.[rec.history.length - 1] || null;

const report = {
  installed: rec.installed.version,
  releaseDate: rec.installed.date,
  source: rec.installed.source,
  storybook: rec.installed.storybook,
  lastChange: last && { action: last.action, at: last.at, by: last.by, plugin: last.plugin },
  historyEntries: rec.history?.length || 0,
  files: { recorded: Object.keys(rec.files).length, unchanged, changedOnPage: changed.sort(), missing: missing.sort(), addedOnPage: added },
  fonts: {
    expected: fonts.length,
    present: fonts.filter((f) => f.present).length,
    missing: fonts.filter((f) => !f.present),
    differentFromUds: fonts.filter((f) => f.matchesUds === false).map((f) => f.file),
  },
  clean: changed.length === 0 && missing.length === 0,
};
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
