#!/usr/bin/env node
// Builds the design system's "Usage best practices" page (project/usage-best-practices.md)
// from the uds-usage-best-practices skill, so designs, decks and prototypes built from the
// design system follow the same rules as code built with the plugin.
//
// Usage: node usage-page.mjs > <dir>/project/usage-best-practices.md
//
// Takes the skill's "Critical Rules" and "Theme Variants" sections word for word and drops
// only the pointers to the skill's rules/ files, which do not exist in a design system.
// Then adds the IONOS and STRATO visual language from
// skills/uds-style-guide/references/visual-language-ionos-strato.md, word for word.
// Exits 1 if a section is missing or a rules/ pointer survives, so a change to the skill
// that this script does not understand is caught instead of shipped.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pluginRoot = join(here, '..', '..', '..');
const skill = readFileSync(join(pluginRoot, 'skills', 'uds-usage-best-practices', 'SKILL.md'), 'utf8');
const { version } = JSON.parse(readFileSync(join(pluginRoot, '.claude-plugin', 'plugin.json'), 'utf8'));

function fail(msg) {
  process.stderr.write(`usage-page: ${msg}\n`);
  process.exit(1);
}

// Body of a "## N. Title" section, up to the next "## " heading.
function section(title) {
  const re = new RegExp(`^## \\d+\\. ${title}\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm');
  const m = skill.match(re);
  if (!m) fail(`section "${title}" not found in uds-usage-best-practices/SKILL.md`);
  return m[1].trim();
}

const R = '`rules/[^`]+`';
function stripPointers(text) {
  return text
    // The one rule that is itself a pointer: point at this system's component pages instead.
    .replace(
      new RegExp(`Read the component's rule file before using it in code \\(see\\s+${R}\\s+for lookup\\)\\.`),
      "Read the component's guidelines page in this design system before using it.",
    )
    // Blockquotes that only point to rule files.
    .replace(new RegExp(`^> .*(?:\\n> .*)*\\n?`, 'gm'), (q) => (new RegExp(R).test(q) ? '' : q))
    // "See section 6." refers to the skill's Figma workflow section, not part of this page.
    .replace(/\s+See section \d+\./g, '')
    // "(see `rules/...`)" parentheticals.
    .replace(new RegExp(`\\s+\\(see\\s+${R}(?:\\s+and\\s+${R})*\\)`, 'g'), '')
    // "See `rules/...` [and `rules/...`] [(Category N)] [for ...]." sentences.
    .replace(
      new RegExp(`\\s+See\\s+${R}(?:\\s+and\\s+${R})*(?:\\s+\\([^)]*\\))?(?:\\s+for[^.]*)?\\.`, 'g'),
      '',
    )
    // "For other asset types (...), see `rules/...`." sentences.
    .replace(new RegExp(`\\s+For [^.]*?,\\s+see\\s+${R}\\.`, 'g'), '')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n');
}

// The IONOS and STRATO visual language, from the style guide, word for word.
// Its title goes (and any codegen:omit marker lines); its ## sections become ### under this page's heading.
// It lives under references/, not rules/, on purpose: uds-moderator's planner, agent-svc and image-svc read a skill's
// SKILL.md and rules/ only, and this rule is for designs, prototypes and product UI, never a pipeline prompt
// (scripts/design-system-release.test.mjs checks it).
const visualPath = join(pluginRoot, 'skills', 'uds-style-guide', 'references', 'visual-language-ionos-strato.md');
let visual;
try {
  visual = readFileSync(visualPath, 'utf8');
} catch {
  fail('skills/uds-style-guide/references/visual-language-ionos-strato.md not found');
}
visual = visual
  .replace(/^<!-- \/?codegen:omit -->\n/gm, '')
  .replace(/^# .*\n+/, '')
  .replace(/^## /gm, '### ')
  .trim();
if (!/^### /m.test(visual)) fail('visual-language-ionos-strato.md has no sections');

const critical = stripPointers(section("Critical Rules")).trim();
const themes = stripPointers(section("Theme Variants")).trim();

const page = `<!-- Generated from the uds-orchestrator plugin v${version} (skills/uds-usage-best-practices and the uds-style-guide IONOS and STRATO visual language). Re-run /design-system update to refresh it; edits made here are overwritten. -->
# Usage best practices

Follow these rules whenever you build with UDS components, in a design, a deck, a prototype or code. For IONOS and STRATO, also follow the brand visual language below. They come from the UDS team's usage guide. Each component's own guidelines page in this system has its props and examples.

For code, the uds-orchestrator Claude plugin loads these rules with a rule file per component, plus project setup, Figma-to-code and verification. Install it in Claude Code with \`/plugin marketplace add IONOS-Web-Design-System/uds-orchestrator\`, then \`/plugin install uds-orchestrator@ionos-uds\`.

## Critical rules

${critical}

## Theme variants

${themes}

## IONOS and STRATO visual language

${visual}
`;

const left = page.match(/rules\/[\w.-]+/g);
if (left) fail(`pointers to rule files left in the page: ${[...new Set(left)].join(', ')}`);

process.stdout.write(page);
