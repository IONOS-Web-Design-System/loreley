#!/usr/bin/env node
// imagine.mjs — the imagine skill's (/loreley:imagine) moderator client. Zero dependencies (Node >= 18).
// Results go to stdout as JSON; progress goes to stderr.
//
//   node imagine.mjs health
//   node imagine.mjs submit <brief.json> [--id <requestId>] [--callback <url>]
//   node imagine.mjs wait <requestId|renderId> [--out <dir>] [--timeout-min 25] [--interval-sec 15]
//                         [--rewrite <from>=<to>[,<from>=<to>]]
//   node imagine.mjs rerender <requestId> --variant <v1> [--markets en,fr] [--format mp4]
//
// submit accepts a bare brief (the /create `payload`), a hand-off bundle (a brief that also carries
// requestId / callbackUrl, which are lifted to the envelope), or a full {requestId, payload, callbackUrl}
// envelope. wait polls GET /jobs/<id> until the job finishes, then saves job.json and downloads every
// output URL into <out>/<id>/. --rewrite maps an output URL prefix to another, for local dev stacks
// whose outputs name docker-internal hosts (e.g. http://pipeline-agent-svc:8080=http://localhost:8080).
//
// Connection: MODERATOR_BASE and MODERATOR_TOKEN from the environment (Claude Code's settings.json `env`
// block exports them), else the dev secrets in ~/pipeline-local/secrets/, else the public cloud
// moderator. The token is never printed.
//
// Exit codes: 0 ok · 1 usage or local error · 2 moderator unreachable, rejected or job failed · 3 no token.
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const DEFAULT_BASE = 'https://uds-moderator.213-165-77-120.sslip.io';
export const MOCK_CALLBACK = 'https://n8nwh.ionos.org/webhook/mock-callback';
const TERMINAL = new Set(['done', 'partial', 'error', 'failed', 'cancelled', 'canceled']);
const SECRETS = join(homedir(), 'pipeline-local', 'secrets');

/** The last `KEY=value` line for any of `keys` across `files`, in file order (later files win). */
export function fromEnvFiles(keys, files) {
  let value = '';
  for (const f of files) {
    if (!existsSync(f)) continue;
    for (const line of readFileSync(f, 'utf8').split('\n')) {
      const m = line.match(/^([A-Z_]+)=(.*)$/);
      if (m && keys.includes(m[1]) && m[2].trim()) value = m[2].trim();
    }
  }
  return value;
}

export function resolveConnection(env = process.env, secretsDir = SECRETS) {
  const base = (env.MODERATOR_BASE
    || fromEnvFiles(['MODERATOR_BASE'], [join(secretsDir, 'agent-svc.env'), join(secretsDir, 'imagine.env')])
    || DEFAULT_BASE).replace(/\/+$/, '');
  const token = env.MODERATOR_TOKEN
    || fromEnvFiles(['MODERATOR_TOKEN', 'AGENT_AUTH_TOKEN', 'MODERATOR_AUTH_TOKEN'],
      [join(secretsDir, 'imagine.env'), join(secretsDir, 'agent-svc.env')]);
  return { base, token };
}

/** Builds the /create envelope from a bare brief, a hand-off bundle or an envelope. */
export function toEnvelope(input, { id, callback } = {}) {
  if (input && typeof input.payload === 'object' && input.payload !== null) {
    return { requestId: id || input.requestId, payload: input.payload, callbackUrl: callback || input.callbackUrl || MOCK_CALLBACK };
  }
  const { requestId, callbackUrl, ...payload } = input;
  return {
    requestId: id || requestId || `imagine-${Date.now().toString(36)}`,
    payload,
    callbackUrl: callback || callbackUrl || MOCK_CALLBACK,
  };
}

/** File extension of an output URL (from its path), else from the response content type. */
export function extensionOf(url, contentType = '') {
  const m = new URL(url).pathname.match(/\.([a-z0-9]{2,5})$/i);
  if (m) return m[1].toLowerCase();
  const ct = contentType.split(';')[0].trim();
  return { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/svg+xml': 'svg', 'video/mp4': 'mp4', 'video/webm': 'webm', 'image/gif': 'gif' }[ct] || 'bin';
}

/** How the command should show a file: inline image, animated SVG (open in a browser) or video. */
export function kindOf(ext) {
  if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) return 'image';
  if (ext === 'svg') return 'animated-svg';
  if (['mp4', 'webm', 'gif'].includes(ext)) return 'video';
  return 'file';
}

export function applyRewrites(url, rewrites) {
  for (const [from, to] of rewrites) if (url.startsWith(from)) return to + url.slice(from.length);
  return url;
}

function parseArgs(argv) {
  const pos = []; const opt = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) { opt[argv[i].slice(2)] = argv[i + 1] ?? ''; i++; } else pos.push(argv[i]);
  }
  return { pos, opt };
}

const out = (obj) => process.stdout.write(JSON.stringify(obj, null, 2) + '\n');
/** Stops the command: main() prints `obj` and sets the exit code (no process.exit, so piped stdout is never cut). */
class Stop extends Error { constructor(code, obj) { super('stop'); this.code = code; this.obj = obj; } }
const fail = (code, obj) => { throw new Stop(code, obj); };

async function call(base, token, method, path, body) {
  const headers = { accept: 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  if (body !== undefined) headers['content-type'] = 'application/json';
  let res;
  try {
    res = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(20000) });
  } catch (err) {
    return { http: 0, body: { error: 'unreachable', detail: err.cause?.code || err.message } };
  }
  const text = await res.text();
  let parsed; try { parsed = JSON.parse(text); } catch { parsed = { raw: text.slice(0, 500) }; }
  return { http: res.status, body: parsed };
}

function needToken(token) {
  if (!token) {
    fail(3, { error: 'no_token', detail: 'MODERATOR_TOKEN is not set. Run set-moderator-token.mjs (next to this script) or add {"env":{"MODERATOR_TOKEN":"<key>"}} to ~/.claude/settings.json, then restart the session.' });
  }
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const { pos, opt } = parseArgs(rest);
  const { base, token } = resolveConnection();

  if (cmd === 'health') {
    const r = await call(base, '', 'GET', '/health');
    return r.http === 200 ? out({ base, reachable: true }) : fail(2, { base, reachable: false, http: r.http, detail: r.body.detail });
  }

  if (cmd === 'submit') {
    if (!pos[0]) fail(1, { error: 'usage', detail: 'submit <brief.json> [--id <requestId>] [--callback <url>]' });
    let input;
    try { input = JSON.parse(readFileSync(pos[0], 'utf8')); } catch (err) { fail(1, { error: 'bad_json', detail: err.message }); }
    const env = toEnvelope(input, { id: opt.id, callback: opt.callback });
    if (env.requestId.length > 56) fail(1, { error: 'request_id_too_long', detail: `${env.requestId.length} chars; the limit is 56` });
    needToken(token);
    const r = await call(base, token, 'POST', '/create', env);
    if (r.http === 202) return out({ base, requestId: env.requestId, status: r.body.status ?? 'accepted' });
    const issues = Array.isArray(r.body.issues) ? r.body.issues.map((i) => `${(i.path ?? []).join('.') || '(root)'}: ${i.message}`) : undefined;
    return fail(2, { base, requestId: env.requestId, http: r.http, error: r.body.error ?? 'rejected', issues, detail: issues ? undefined : r.body });
  }

  if (cmd === 'wait') {
    const id = pos[0];
    if (!id) fail(1, { error: 'usage', detail: 'wait <requestId|renderId> [--out <dir>] [--timeout-min 25] [--interval-sec 15] [--rewrite from=to]' });
    const intervalMs = Number(opt['interval-sec'] || 15) * 1000;
    const deadline = Date.now() + Number(opt['timeout-min'] || 25) * 60000;
    const rewrites = (opt.rewrite || '').split(',').filter(Boolean).map((p) => p.split('='));
    let job; let last = ''; let polls = 0;
    for (;;) {
      const r = await call(base, token, 'GET', `/jobs/${encodeURIComponent(id)}`);
      polls++;
      const status = r.http === 200 ? r.body.status : r.http === 404 ? 'not-found-yet' : `http-${r.http}`;
      if (status !== last || polls % 4 === 0) process.stderr.write(`[${new Date().toISOString().slice(11, 19)}] ${id}: ${status}\n`);
      last = status;
      if (r.http === 200 && TERMINAL.has(r.body.status)) { job = r.body; break; }
      if (r.http === 404 && polls > 8) fail(2, { requestId: id, error: 'not_found', detail: 'the moderator has no job with this id' });
      if (Date.now() > deadline) fail(2, { requestId: id, error: 'timeout', lastStatus: status });
      await new Promise((ok) => setTimeout(ok, intervalMs));
    }
    const dir = join(opt.out || join(tmpdir(), 'imagine'), id);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'job.json'), JSON.stringify(job, null, 2));
    const files = [];
    for (const [group, map] of Object.entries(job.outputs ?? {})) {
      if (!map || typeof map !== 'object') continue;
      for (const [key, url] of Object.entries(map)) {
        if (typeof url !== 'string') continue;
        try {
          const res = await fetch(applyRewrites(url, rewrites), { signal: AbortSignal.timeout(60000) });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const ext = extensionOf(url, res.headers.get('content-type') ?? '');
          const path = join(dir, `${group}-${key}.${ext}`);
          writeFileSync(path, Buffer.from(await res.arrayBuffer()));
          files.push({ group, key, url, path, kind: kindOf(ext) });
        } catch (err) {
          files.push({ group, key, url, error: `download failed: ${err.message}` });
        }
      }
    }
    const summary = { requestId: id, status: job.status, error: job.error ?? null, warnings: job.warnings ?? [], dir, files };
    return job.status === 'done' || job.status === 'partial' ? out(summary) : fail(2, summary);
  }

  if (cmd === 'rerender') {
    if (!pos[0] || !opt.variant) fail(1, { error: 'usage', detail: 'rerender <requestId> --variant <v1> [--markets en,fr] [--format mp4]' });
    needToken(token);
    const body = { requestId: pos[0], variant: opt.variant };
    if (opt.markets) body.markets = opt.markets.split(',').map((m) => m.trim()).filter(Boolean);
    if (opt.format) body.format = opt.format;
    const r = await call(base, token, 'POST', '/rerender', body);
    return r.http === 202 ? out({ base, renderId: r.body.renderId }) : fail(2, { base, http: r.http, ...r.body });
  }

  fail(1, { error: 'usage', detail: 'commands: health | submit | wait | rerender (see the header of this file)' });
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    await main();
  } catch (err) {
    if (!(err instanceof Stop)) throw err;
    out(err.obj);
    process.exitCode = err.code;
  }
}
