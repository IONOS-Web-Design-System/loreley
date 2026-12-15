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

// The plugin's name and version as installed: the `loreley` entry of the repo's marketplace (the
// plugins have no plugin.json; both entries share the repo root). `root` is the repo root.
export function pluginInfo(root) {
  const m = JSON.parse(readFileSync(join(root, '.claude-plugin', 'marketplace.json'), 'utf8'));
  const e = (m.plugins || []).find((p) => p.name === 'loreley');
  if (!e) throw new Error('marketplace.json has no loreley entry');
  return { name: e.name, version: e.version };
}

export function readJson(path, script) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    fail(script, `cannot read JSON ${path}: ${e.message}`, 2);
  }
}

// A design system's files as an Artifact tool lists them, read into {systemPath: sha256 | null}. Takes any of:
//   - the file listing Claude Code's Artifact tool prints (`list`, scope "files"): one `- "<path>" … sha256 <hex>…`
//     line per file, where the checksum is only a prefix;
//   - claude.ai's `list_files` output as JSON ({files: [{path, sha256, of_type}]});
//   - a {path: sha256} map.
// A listing also holds the Design System type's own files (SKILL.md, index.html, artifact-type/…): when any path is
// under project/, only those are the system's, and they come back without the project/ prefix.
export function parseLive(text) {
  const entries = [];
  let raw = null;
  try {
    raw = JSON.parse(text);
  } catch {
    // Not JSON: Claude Code's listing.
  }
  if (raw && Array.isArray(raw.files)) {
    for (const f of raw.files) if (!f.of_type) entries.push([f.path, f.sha256 ?? null]);
  } else if (raw && typeof raw === 'object') {
    entries.push(...Object.entries(raw));
  } else {
    for (const line of text.split('\n')) {
      const m = /^\s*-\s+"([^"]+)"(.*)$/.exec(line);
      if (m) entries.push([m[1], /\bsha256\s+([0-9a-f]{8,64})/i.exec(m[2])?.[1].toLowerCase() ?? null]);
    }
  }
  const scoped = entries.some(([p]) => p.startsWith('project/'));
  const live = {};
  for (const [p, s] of entries) {
    if (scoped && !p.startsWith('project/')) continue;
    live[p.replace(/^project\//, '')] = s;
  }
  return live;
}

export function readLive(path, script) {
  try {
    return parseLive(readFileSync(path, 'utf8'));
  } catch (e) {
    fail(script, `cannot read the file listing ${path}: ${e.message}`, 2);
  }
}

// Whether two checksums name the same file when either may be only a prefix (Claude Code lists 32 hex digits).
// null when it cannot tell: a checksum is missing, or the shorter one is under 16 hex digits.
export function sameSha(a, b) {
  const hex = (s) => (typeof s === 'string' ? (/^[0-9a-f]+/i.exec(s)?.[0] ?? '').toLowerCase() : '');
  const [x, y] = [hex(a), hex(b)].sort((p, q) => p.length - q.length);
  if (x.length < 16) return null;
  return y.startsWith(x);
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
