// Shared helpers for the design-system release scripts. Node built-ins only.

import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export function fail(script, msg, code = 1) {
  process.stderr.write(`${script}: ${msg}\n`);
  process.exit(code);
}

export function sha256File(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

export function readJson(path, script) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    fail(script, `cannot read JSON ${path}: ${e.message}`, 2);
  }
}

// Every file under dir, as POSIX paths relative to dir, sorted. Skips nothing; callers filter.
export function walk(dir) {
  const out = [];
  const visit = (d) => {
    for (const name of readdirSync(d)) {
      const full = join(d, name);
      const st = statSync(full);
      if (st.isDirectory()) visit(full);
      else if (st.isFile()) out.push(relative(dir, full).split(sep).join('/'));
    }
  };
  visit(dir);
  return out.sort();
}

// --flag value pairs; a flag with no value is true.
export function args(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) out[a.slice(2)] = true;
    else out[a.slice(2)] = argv[++i];
  }
  return out;
}

// 1.2.3 or 1.2.3-r2 → [1,2,3,2]; anything else → null.
export function parseVersion(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)(?:-r(\d+))?$/.exec(String(v));
  return m ? [+m[1], +m[2], +m[3], m[4] ? +m[4] : 1] : null;
}

export function compareVersions(a, b) {
  const x = parseVersion(a);
  const y = parseVersion(b);
  for (let i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
  return 0;
}

// Files a design system holds that are never part of a release or of the audit.
export function isGenerated(path) {
  return (
    path === 'tokens.css' ||
    path === 'manifest.json' ||
    path === 'design-system.json' ||
    path === 'uds-release.json' ||
    path === 'usage-best-practices.md' ||
    path.startsWith('api/') ||
    path.startsWith('archived/') ||
    path.split('/').some((p) => p.startsWith('.'))
  );
}

export const isFont = (path) => path.startsWith('fonts/');
export const isAssetFile = (path) => path.startsWith('assets/') && !/\.(md|json)$/i.test(path);

export function countSystem(tokens, files) {
  const color = tokens.color || {};
  const groups = tokens.type?.groups || [];
  const components = new Set(
    files
      .map((f) => /^components\/([^/]+)\/preview\.html$/.exec(f)?.[1])
      .filter((n) => n && n !== 'Cover'),
  );
  return {
    colorThemes: (color.themes || []).length,
    colorTokens: (color.tokens || []).length,
    textStyles: groups.reduce((n, g) => n + (g.styles || []).length, 0),
    fonts: (tokens.type?.fonts || []).length,
    components: components.size,
    assets: files.filter(isAssetFile).length,
  };
}
