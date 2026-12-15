#!/usr/bin/env node
// Prints the marketplace.json for the organization's internal marketplace repository.
//
// Usage: node scripts/org-marketplace.mjs [--ref <git ref>] > marketplace.json
//
// claude.ai's organization plugin sync (an Owner adding plugins for everyone, Cowork included)
// only reads a private or internal marketplace repository, and this one is public. The internal
// repository's .claude-plugin/marketplace.json is generated from this repo's: the same name,
// renames and plugin entries (skills, MCP servers, hooks), with each entry's source pointing at
// this repository on GitHub instead of "./". Regenerate and push it whenever this repo's
// marketplace.json changes, so the two never drift.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = 'IONOS-Web-Design-System/uds-orchestrator';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const i = process.argv.indexOf('--ref');
const ref = i > 0 && process.argv[i + 1] ? process.argv[i + 1] : 'main';

const pub = JSON.parse(readFileSync(join(root, '.claude-plugin', 'marketplace.json'), 'utf8'));
const org = {
  ...pub,
  plugins: pub.plugins.map((p) => ({ ...p, source: { source: 'github', repo: REPO, ref } })),
};
process.stdout.write(`${JSON.stringify(org, null, 2)}\n`);
