#!/usr/bin/env node
// Fixture checks for the jira-sync hooks (hooks/jira-sync/*.mjs).
//
//   node scripts/check-jira-sync-hooks.mjs [--verbose]    # exit 0 green, 1 a check failed
//
// Builds a throwaway git repo per case, feeds each hook the JSON Claude Code would send on
// stdin, and checks what the hook prints. Needs only node and git. Wired into CI
// (.github/workflows/skills-guards.yml, job jira-sync-hooks).

import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOOKS = join(dirname(fileURLToPath(import.meta.url)), '..', 'hooks', 'jira-sync');
const verbose = process.argv.includes('--verbose');
const CONFIG = { project: 'FAKE', component: 'Loreley', epic: 'FAKE-273' };
const STATE_STOP = mkdtempSync(join(tmpdir(), 'jira-sync-stop-'));
let failures = 0;
const temps = [STATE_STOP];
process.on('exit', () => rmSync(STATE_RUN, { recursive: true, force: true }));

function gitIn(dir) {
  return (...args) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: dir, encoding: 'utf8' }).trim();
}

function makeRepo({ branch = 'FAKE-267-rename-to-loreley', config = CONFIG, link } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'jira-sync-'));
  temps.push(dir);
  const g = gitIn(dir);
  g('init', '-q', '-b', 'main');
  writeFileSync(join(dir, 'README.md'), 'x\n');
  g('add', '.');
  g('commit', '-q', '-m', 'init');
  if (branch) g('checkout', '-q', '-b', branch);
  if (config !== null) {
    writeFileSync(join(dir, '.jira-sync.json'), typeof config === 'string' ? config : JSON.stringify(config));
  }
  if (link) g('config', `branch.${branch}.jira`, link);
  return dir;
}

/** Commit on the current branch; returns the new hash. */
function commitFile(dir, file, message) {
  const g = gitIn(dir);
  writeFileSync(join(dir, file), `${file} ${Math.random()}\n`);
  g('add', file);
  g('commit', '-q', '-m', message);
  return g('rev-parse', 'HEAD');
}

/** Transcript entries: [name, input] for a tool call, or [name, input, result] with its output. */
function transcript(dir, uses) {
  const file = join(dirname(dir), `${basename(dir)}-${temps.length}.jsonl`);
  temps.push(file);
  const lines = [];
  uses.forEach(([name, input, result], i) => {
    const id = `t${i}`;
    lines.push(JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', id, name, input }] } }));
    if (result !== undefined) {
      lines.push(JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, content: result }] } }));
    }
  });
  writeFileSync(file, lines.join('\n') + '\n');
  return file;
}

// Every hook run gets this environment: never the Jira of whoever runs the suite (the README puts
// JIRA_URL and JIRA_PERSONAL_TOKEN in Claude Code's settings, so every command inherits them), and
// never a non-loopback JIRA_URL, even if a check asks for one.
const STATE_RUN = mkdtempSync(join(tmpdir(), 'jira-sync-run-'));
function childEnv(extra = {}) {
  const env = { ...process.env, JIRA_SYNC: '', JIRA_URL: '', JIRA_PERSONAL_TOKEN: '', JIRA_AUTOMATION_TOKEN: '', TMPDIR: STATE_RUN, ...extra };
  if (env.JIRA_URL && !/^http:\/\/127\.0\.0\.1[:/]/.test(env.JIRA_URL)) {
    throw new Error(`refusing to give a hook JIRA_URL=${env.JIRA_URL}: the suite only talks to its own fake Jira`);
  }
  return env;
}

function run(hook, input, env = {}) {
  const res = spawnSync('node', [join(HOOKS, hook)], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    env: childEnv(env),
  });
  const out = res.stdout.trim();
  return { code: res.status, out, json: out ? JSON.parse(out) : null };
}

function check(name, cond, detail) {
  if (cond) {
    if (verbose) console.log(`  ok   ${name}`);
  } else {
    failures += 1;
    console.log(`  FAIL ${name}${detail ? `\n       ${detail}` : ''}`);
  }
}

const ctx = (r) => r.json?.hookSpecificOutput?.additionalContext ?? '';
const edit = (dir, file = 'README.md') => ['Edit', { file_path: join(dir, file), old_string: 'x', new_string: 'y' }];
const getIssue = (key = 'FAKE-267') => ['mcp__jira__jira_get_issue', { issue_key: key }];
const transition = (key = 'FAKE-267', id = '91') => ['mcp__jira__jira_transition_issue', { issue_key: key, transition_id: id }];
const pushLine = (from, to, dest = 'main') => `To github.com:org/repo.git\n   ${from.slice(0, 7)}..${to.slice(0, 7)}  ${dest} -> ${dest}\n`;
const post = (dir, command, response) => run('post-tool-use.mjs', { cwd: dir, tool_name: 'Bash', tool_input: { command }, tool_response: response });

console.log('jira-sync hooks');

// ── SessionStart ────────────────────────────────────────────────────────────
{
  const plain = makeRepo({ config: null });
  check('session-start: repo without config stays silent', run('session-start.mjs', { cwd: plain }).out === '');

  const dir = makeRepo();
  const r = run('session-start.mjs', { cwd: dir, source: 'startup' });
  check('session-start: key in branch name resolves the ticket', ctx(r).includes('belongs to FAKE-267'), ctx(r));
  check('session-start: says the status moves by itself', ctx(r).includes('In Progress') && ctx(r).includes('Resolved') && ctx(r).includes('by itself'), ctx(r));
  check('session-start: says creating or editing a ticket shows a draft first', /draft/.test(ctx(r)) && /yes/.test(ctx(r)), ctx(r));
  check('session-start: comments off (the default) means no comments', ctx(r).includes('No comments') && !/comment only with/.test(ctx(r)), ctx(r));
  const ask = makeRepo({ config: { ...CONFIG, comments: 'ask' } });
  const ra = run('session-start.mjs', { cwd: ask });
  check("session-start: comments ask means a comment only with the person's yes", /comment only with/.test(ctx(ra)) && !ctx(ra).includes('No comments'), ctx(ra));
  check('session-start: names component and epic', ctx(r).includes('"Loreley"') && ctx(r).includes('FAKE-273'), ctx(r));

  const lower = makeRepo({ branch: 'feat/fake-12-lowercase' });
  check('session-start: lowercase key in a prefixed branch', ctx(run('session-start.mjs', { cwd: lower })).includes('FAKE-12 '));

  const linked = makeRepo({ branch: 'feat/strato-stage', link: 'FAKE-271' });
  const rl = run('session-start.mjs', { cwd: linked });
  check('session-start: git config link resolves the ticket', ctx(rl).includes('FAKE-271') && ctx(rl).includes('git config'), ctx(rl));

  const none = makeRepo({ branch: 'feat/no-ticket' });
  check('session-start: branch without ticket asks to find one', ctx(run('session-start.mjs', { cwd: none })).includes('no Jira ticket'));

  const longer = makeRepo({ branch: 'FAKE-2670-other' });
  check('session-start: FAKE-2670 is not read as FAKE-267', ctx(run('session-start.mjs', { cwd: longer })).includes('FAKE-2670'));

  const broken = makeRepo({ config: '{ not json' });
  check('session-start: broken config is reported', ctx(run('session-start.mjs', { cwd: broken })).includes('not valid JSON'));

  check('session-start: JIRA_SYNC=off silences it', run('session-start.mjs', { cwd: dir }, { JIRA_SYNC: 'off' }).out === '');
}

// ── Config ──────────────────────────────────────────────────────────────────
{
  const { loadConfig } = await import(join(HOOKS, 'lib.mjs'));
  const cfg = (c) => loadConfig(makeRepo({ config: c }));
  check('config: comments defaults to off', cfg(CONFIG).comments === 'off');
  check('config: comments ask is kept', cfg({ ...CONFIG, comments: 'ask' }).comments === 'ask');
  check('config: unknown comments values are off', cfg({ ...CONFIG, comments: 'always' }).comments === 'off');
  check('config: retired fields are ignored', !('enforce' in cfg({ ...CONFIG, enforce: 'block' })) && !('autoCreate' in cfg({ ...CONFIG, autoCreate: 'confirm' })));
}

// ── Stop: only a branch with changes and no ticket ──────────────────────────
{
  const dir = makeRepo();
  const none = makeRepo({ branch: 'feat/no-ticket' });
  const stopIn = (d, uses, extra = {}) => run('stop.mjs', { cwd: d, session_id: extra.session_id ?? `stop-${Math.random()}`, transcript_path: transcript(d, uses), ...extra }, { TMPDIR: STATE_STOP });

  check('stop: no changes, no block', stopIn(none, [['Read', { file_path: join(none, 'README.md') }]]).out === '');
  check('stop: changed files with a ticket stay silent (the hooks move its status)', stopIn(dir, [edit(dir)]).out === '');
  const s = `stop-once-${process.pid}`;
  const rn = stopIn(none, [edit(none)], { session_id: s });
  check('stop: changed files, no ticket → a block asking to find or draft one', rn.json?.decision === 'block' && rn.json.reason.includes('no ticket') && /draft/.test(rn.json.reason) && /yes/.test(rn.json.reason), rn.out);
  check('stop: ... only once per session', stopIn(none, [edit(none)], { session_id: s }).out === '');
  check('stop: a Jira call already made this session counts', stopIn(none, [edit(none), getIssue('FAKE-1')]).out === '');
  check('stop: edits outside the repo are ignored', stopIn(none, [['Write', { file_path: '/tmp/elsewhere.txt', content: 'x' }]]).out === '');
  check('stop: stop_hook_active never blocks twice', stopIn(none, [edit(none)], { stop_hook_active: true }).out === '');
  check('stop: missing transcript is harmless', run('stop.mjs', { cwd: none, transcript_path: '/nope.jsonl' }).out === '');
}

// ── Merged into main and pushed → Resolved ──────────────────────────────────
{
  // Merge commit: the feature branch merged into main with --no-ff, then pushed.
  const dir = makeRepo();
  const g = gitIn(dir);
  commitFile(dir, 'a.txt', 'feat!: rename the plugin\n\nRefs: FAKE-267');
  g('checkout', '-q', 'main');
  const before = g('rev-parse', 'HEAD');
  g('merge', '-q', '--no-ff', '-m', "Merge branch 'FAKE-267-rename-to-loreley'", 'FAKE-267-rename-to-loreley');
  const after = g('rev-parse', 'HEAD');
  const push = ['Bash', { command: 'git push origin main' }, pushLine(before, after)];
  const stop = (uses) => run('stop.mjs', { cwd: dir, transcript_path: transcript(dir, uses) });

  check('merge: a pushed merge never blocks the turn (the hook resolves it)', stop([push]).out === '');

  const p1 = post(dir, 'git push origin main', { stdout: '', stderr: pushLine(before, after) });
  check('merge: post-tool-use reports it right after the push', ctx(p1).includes('FAKE-267') && ctx(p1).includes('Resolved'), p1.out);

  const toFeature = post(dir, 'git push', { stderr: pushLine(before, after, 'FAKE-267-rename-to-loreley') });
  check('merge: pushing a feature branch is not a merge', toFeature.out === '', toFeature.out);

  check('merge: a merge that is not pushed yet stays silent', stop([['Bash', { command: 'git merge --no-ff FAKE-267-rename-to-loreley' }, 'Merge made by the ort strategy.']]).out === '');
}
{
  // Fast-forward: no merge commit, key only in the body footer; caught through the merged branch.
  const dir = makeRepo();
  const g = gitIn(dir);
  commitFile(dir, 'b.txt', 'feat: something\n\nRefs: FAKE-267');
  g('checkout', '-q', 'main');
  const before = g('rev-parse', 'HEAD');
  g('merge', '-q', '--ff-only', 'FAKE-267-rename-to-loreley');
  const after = g('rev-parse', 'HEAD');
  const r = post(dir, 'git push', { stderr: pushLine(before, after) });
  check('merge: a fast-forward push is caught through the merged branch', ctx(r).includes('FAKE-267'), r.out);
}
{
  // Partial work: a commit on main that only mentions a ticket in its body is not a finish.
  const dir = makeRepo({ branch: null });
  const g = gitIn(dir);
  const before = g('rev-parse', 'HEAD');
  const after = commitFile(dir, 'c.txt', 'fix: small thing\n\nRefs: FAKE-12');
  const r = post(dir, 'git push', { stderr: pushLine(before, after) });
  check('merge: a key only in a commit body does not resolve the ticket', r.out === '', r.out);

  // Squash merge: the PR title is the subject line.
  const after2 = commitFile(dir, 'd.txt', 'FAKE-280: add the thing (#71)');
  const r2 = post(dir, 'git push', { stderr: pushLine(after, after2) });
  check('merge: a squash commit subject with the key counts', ctx(r2).includes('FAKE-280'), r2.out);
}
{
  // gh pr merge on the remote.
  const dir = makeRepo();
  const merged = post(dir, 'gh pr merge --merge', { stdout: '✓ Merged pull request #67 (Rename the plugin)\n' });
  check('merge: a bare gh pr merge (this branch\'s PR) resolves the branch ticket', ctx(merged).includes('FAKE-267') && /Resolved/.test(ctx(merged)), merged.out);
  const auto = post(dir, 'gh pr merge 67 --auto', { stdout: 'Pull request #67 will be automatically merged when all requirements are met\n' });
  check('merge: gh pr merge --auto (not merged yet) stays silent', auto.out === '', auto.out);
}

// ── PostToolUse: branches and other commands ────────────────────────────────
{
  const dir = makeRepo();
  check('post-tool-use: opening a PR stays silent (no status change)', post(dir, 'gh pr create --fill', { stdout: 'https://github.com/o/r/pull/99\n' }).out === '');
  check('post-tool-use: unrelated commands stay silent', post(dir, 'ls -la', { stdout: '' }).out === '');

  const nb = makeRepo({ branch: 'feat/x' });
  const rb = post(nb, 'git checkout -b feat/x', {});
  check('post-tool-use: new branch without ticket suggests a name', ctx(rb).includes('FAKE-123-short-slug'), rb.out);
  check('post-tool-use: other tools are ignored', run('post-tool-use.mjs', { cwd: dir, tool_name: 'Edit', tool_input: {} }).out === '');
}


// ── The suite never hands a hook your Jira ──────────────────────────────────
// With JIRA_URL and JIRA_PERSONAL_TOKEN in your Claude Code settings (the README's setup), every
// command inherits them. The fixtures push merges of real-looking tickets, so a hook that saw them
// would move a real ticket. run() must clear them (and the fixtures use FAKE, a key no Jira has).
{
  const saved = { url: process.env.JIRA_URL, token: process.env.JIRA_PERSONAL_TOKEN };
  process.env.JIRA_URL = 'http://127.0.0.1:9';
  process.env.JIRA_PERSONAL_TOKEN = 'leak-probe';
  const dir = makeRepo();
  const g = gitIn(dir);
  commitFile(dir, 'a.txt', 'feat: the work');
  g('checkout', '-q', 'main');
  const before = g('rev-parse', 'HEAD');
  g('merge', '-q', '--no-ff', '-m', "Merge branch 'FAKE-267-rename-to-loreley'", 'FAKE-267-rename-to-loreley');
  const r = post(dir, 'git push origin main', { stderr: pushLine(before, g('rev-parse', 'HEAD')) });
  check("isolation: the suite's own JIRA_URL never reaches a hook", !/reach|refused/i.test(ctx(r)), r.out);
  process.env.JIRA_URL = saved.url ?? '';
  process.env.JIRA_PERSONAL_TOKEN = saved.token ?? '';
  if (saved.url === undefined) delete process.env.JIRA_URL;
  if (saved.token === undefined) delete process.env.JIRA_PERSONAL_TOKEN;
}

// ── The hooks move the status themselves (fake Jira) ────────────────────────
const STATE = mkdtempSync(join(tmpdir(), 'jira-sync-state-'));
temps.push(STATE);
let sid = 0;
const session = () => `s${process.pid}-${++sid}`;

/** A fake Jira Server: issues by key; every request recorded. */
function fakeJira(issues, { token = 't' } = {}) {
  const requests = [];
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      requests.push({ method: req.method, path: req.url.split('?')[0], body: body ? JSON.parse(body) : null });
      const send = (code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(obj === undefined ? '' : JSON.stringify(obj)); };
      if (req.headers.authorization !== `Bearer ${token}`) return send(401, { errorMessages: ['nope'] });
      if (req.url.startsWith('/rest/api/2/myself')) return send(200, { name: 'me', key: 'me' });
      const m = /^\/rest\/api\/2\/issue\/([A-Z]+-\d+)(\/transitions|\/comment)?/.exec(req.url);
      const issue = m && issues[m[1]];
      if (!issue) return send(404, { errorMessages: ['no such issue'] });
      if (!m[2]) return send(200, { key: m[1], fields: { status: { name: issue.status, statusCategory: { key: issue.category } }, assignee: issue.assignee ? { name: issue.assignee, key: issue.assignee } : null } });
      if (m[2] === '/transitions' && req.method === 'GET') return send(200, { transitions: issue.transitions });
      if (m[2] === '/transitions' && req.method === 'POST') {
        const tr = issue.transitions.find((x) => x.id === JSON.parse(body).transition.id);
        issue.status = tr.to.name;
        return send(204);
      }
      return send(201, {});
    });
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ server, requests, url: `http://127.0.0.1:${server.address().port}` })));
}

const T_PROGRESS = { id: '11', name: 'Start Progress', to: { name: 'In Progress' } };
const T_RESOLVE = (resolution) => ({ id: '21', name: 'Resolve Issue', to: { name: 'Resolved' }, ...(resolution ? { fields: { resolution } } : {}) });
const openIssue = (extra = {}) => ({ status: 'Open', category: 'new', assignee: 'me', transitions: [T_PROGRESS], ...extra });

function runAsync(hook, input, env = {}) {
  return new Promise((ok) => {
    const child = spawn('node', [join(HOOKS, hook)], { env: childEnv({ TMPDIR: STATE, ...env }) });
    let out = '';
    child.stdout.on('data', (c) => (out += c));
    child.on('close', (code) => { out = out.trim(); ok({ code, out, json: out ? JSON.parse(out) : null }); });
    child.stdin.end(JSON.stringify(input));
  });
}
const editIn = (dir, s, env) => runAsync('post-tool-use.mjs', { cwd: dir, session_id: s, tool_name: 'Edit', tool_input: { file_path: join(dir, 'README.md') } }, env);
const posts = (reqs, what = 'transitions') => reqs.filter((r) => r.method === 'POST' && r.path.endsWith(`/${what}`));

{
  const jira = await fakeJira({ 'FAKE-267': openIssue() });
  const env = { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' };
  const dir = makeRepo();
  const s = session();
  const r1 = await editIn(dir, s, env);
  check('work start: first edit moves an Open ticket assigned to me to In Progress',
    posts(jira.requests).length === 1 && posts(jira.requests)[0].body.transition.id === '11' && posts(jira.requests, 'comment').length === 0, JSON.stringify(jira.requests));
  check('work start: says it moved, in one line', ctx(r1).includes('FAKE-267') && ctx(r1).includes('In Progress') && !ctx(r1).includes('\n'), r1.out);
  const before = jira.requests.length;
  await editIn(dir, s, env);
  check('work start: a second edit in the same session makes no Jira call', jira.requests.length === before, JSON.stringify(jira.requests.slice(before)));
  jira.server.close();
}
{
  const jira = await fakeJira({ 'FAKE-267': openIssue({ assignee: 'colleague' }) });
  const r = await editIn(makeRepo(), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('work start: a ticket assigned to someone else is left; one line says so', posts(jira.requests).length === 0 && /someone else/.test(ctx(r)), r.out);
  jira.server.close();
}
{
  const jira = await fakeJira({ 'FAKE-267': openIssue({ status: 'Waiting', transitions: [{ id: '31', name: 'Reopen', to: { name: 'Open' } }] }) });
  const r = await editIn(makeRepo(), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('work start: Waiting has no direct In Progress transition → left, one line', posts(jira.requests).length === 0 && /no direct/.test(ctx(r)) && ctx(r).includes('Waiting'), r.out);
  jira.server.close();
}
{
  const jira = await fakeJira({ 'FAKE-267': openIssue({ status: 'In Review', category: 'indeterminate' }) });
  const r = await editIn(makeRepo(), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('work start: a ticket already past In Progress is left silently', posts(jira.requests).length === 0 && r.out === '', r.out);
  jira.server.close();
}

/** A repo whose FAKE-267 branch is merged into main with --no-ff; returns the push to report. */
function mergedRepo(extraSubject) {
  const dir = makeRepo();
  const g = gitIn(dir);
  commitFile(dir, 'a.txt', 'feat: the work');
  g('checkout', '-q', 'main');
  const before = g('rev-parse', 'HEAD');
  if (extraSubject) commitFile(dir, 'x.txt', extraSubject);
  g('merge', '-q', '--no-ff', '-m', "Merge branch 'FAKE-267-rename-to-loreley'", 'FAKE-267-rename-to-loreley');
  return { dir, push: { stdout: '', stderr: pushLine(before, g('rev-parse', 'HEAD')) } };
}
const pushIn = (m, s, env) => runAsync('post-tool-use.mjs', { cwd: m.dir, session_id: s, tool_name: 'Bash', tool_input: { command: 'git push origin main' }, tool_response: m.push }, env);
const resolvable = (resolution) => ({ status: 'In Progress', category: 'indeterminate', assignee: 'me', transitions: [T_RESOLVE(resolution)] });

{
  const jira = await fakeJira({ 'FAKE-267': resolvable({ required: true, defaultValue: { name: 'Fixed' }, allowedValues: [{ name: 'Fixed' }, { name: 'Done' }] }) });
  const r = await pushIn(mergedRepo(), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  const p = posts(jira.requests);
  check('merge: pushed merge resolves the branch ticket with the default resolution', p.length === 1 && p[0].body.fields?.resolution?.name === 'Fixed' && posts(jira.requests, 'comment').length === 0, JSON.stringify(p));
  check('merge: says it resolved, without asking for a comment', ctx(r).includes('Resolved') && !/comment/i.test(ctx(r)), r.out);
  jira.server.close();
}
{
  const jira = await fakeJira({ 'FAKE-267': resolvable(null) });
  const m = mergedRepo();
  writeFileSync(join(m.dir, '.jira-sync.json'), JSON.stringify({ ...CONFIG, comments: 'ask' }));
  const r = await pushIn(m, session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('merge: comments ask → an offer to draft one, never a posted comment', /draft/.test(ctx(r)) && /comment/.test(ctx(r)) && /yes/.test(ctx(r)) && posts(jira.requests, 'comment').length === 0, r.out);
  jira.server.close();
}
{
  const jira = await fakeJira({ 'FAKE-267': resolvable({ required: true, allowedValues: [{ name: "Won't Fix" }, { name: 'Done' }] }) });
  await pushIn(mergedRepo(), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('merge: no default resolution → "Done"', posts(jira.requests)[0]?.body.fields?.resolution?.name === 'Done', JSON.stringify(jira.requests));
  jira.server.close();
}
{
  // UDS's Jira names its done resolution "Done/Fixed", with no default: the exact list it offers.
  const uds = ['Done/Fixed', 'Duplicate', "Won't Fix", 'Incomplete', 'Cannot Reproduce', 'Not An Issue', 'Canceled', 'Rejected'];
  const jira = await fakeJira({ 'FAKE-267': resolvable({ required: true, allowedValues: uds.map((name) => ({ name })) }) });
  await pushIn(mergedRepo(), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('merge: no default, "Done/Fixed" offered → "Done/Fixed"', posts(jira.requests)[0]?.body.fields?.resolution?.name === 'Done/Fixed', JSON.stringify(posts(jira.requests)));
  jira.server.close();
  const jira2 = await fakeJira({ 'FAKE-267': resolvable({ required: true, allowedValues: [{ name: 'Fixed' }, { name: 'Done' }] }) });
  await pushIn(mergedRepo(), session(), { JIRA_URL: jira2.url, JIRA_PERSONAL_TOKEN: 't' });
  check('merge: "Done" still wins when it is offered too', posts(jira2.requests)[0]?.body.fields?.resolution?.name === 'Done', JSON.stringify(posts(jira2.requests)));
  jira2.server.close();
}
{
  const jira = await fakeJira({ 'FAKE-267': resolvable({ required: true, allowedValues: [{ name: "Won't Fix" }] }) });
  const r = await pushIn(mergedRepo(), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('merge: no "Done" → left, one line', posts(jira.requests).length === 0 && /resolution/.test(ctx(r)), r.out);
  jira.server.close();
}
{
  const jira = await fakeJira({ 'FAKE-267': resolvable(null), 'FAKE-500': resolvable(null) });
  const r = await pushIn(mergedRepo('FAKE-500: a colleague fix'), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  const keys = posts(jira.requests).map((x) => x.path.split('/')[5]);
  check("merge: a colleague's key in a pushed subject is not resolved", keys.includes('FAKE-267') && !keys.includes('FAKE-500') && ctx(r).includes('FAKE-500') && /ask/i.test(ctx(r)), `${JSON.stringify(keys)} ${r.out}`);
  jira.server.close();
}
{
  // Unreachable: a port with nothing listening, then a wrong token (401). Never blocks; retries.
  const probe = await fakeJira({});
  const deadUrl = probe.url;
  probe.server.close();
  const dir = makeRepo();
  const s = session();
  const r = await editIn(dir, s, { JIRA_URL: deadUrl, JIRA_PERSONAL_TOKEN: 't' });
  check('unreachable: connection refused → exit 0, one line, no block', r.code === 0 && /reach/i.test(ctx(r)) && r.json?.decision === undefined, r.out);
  const jira = await fakeJira({ 'FAKE-267': openIssue() }, { token: 'right' });
  const r401 = await editIn(dir, s, { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 'wrong' });
  check('unreachable: 401 → exit 0, one line naming the token', r401.code === 0 && /token/i.test(ctx(r401)) && posts(jira.requests).length === 0, r401.out);
  await editIn(dir, s, { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 'right' });
  check('unreachable: the next trigger tries again', posts(jira.requests).length === 1, JSON.stringify(jira.requests));
  jira.server.close();
}
{
  const dir = makeRepo();
  const s = session();
  const r1 = await editIn(dir, s, {});
  const r2 = await editIn(dir, s, {});
  check('no JIRA_URL/token: no call, one line once per session pointing at the README', /JIRA_URL/.test(ctx(r1)) && /README/.test(ctx(r1)) && r2.out === '', `${r1.out} | ${r2.out}`);
}

// ── Review fixes: slow Jira, lost Resolves, the wrong ticket ────────────────
/** A server that accepts and never answers. */
function silentJira() {
  const server = createServer(() => {});
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ server, url: `http://127.0.0.1:${server.address().port}` })));
}
{
  const slow = await silentJira();
  const t0 = Date.now();
  const r = await editIn(makeRepo(), session(), { JIRA_URL: slow.url, JIRA_PERSONAL_TOKEN: 't' });
  const ms = Date.now() - t0;
  check('slow Jira: a server that never answers → the hook ends in under 8 s and says so', ms < 8000 && /reach/i.test(ctx(r)), `${ms} ms ${r.out}`);
  slow.server.closeAllConnections?.();
  slow.server.close();
}
{
  // Jira down for the whole session: the edit's line spends the "unreachable" warning, and the
  // push must still say, by key, that the Resolve didn't happen.
  const probe = await fakeJira({});
  const dead = probe.url;
  probe.server.close();
  const m = mergedRepo();
  const s = session();
  await editIn(m.dir, s, { JIRA_URL: dead, JIRA_PERSONAL_TOKEN: 't' });
  const r = await pushIn(m, s, { JIRA_URL: dead, JIRA_PERSONAL_TOKEN: 't' });
  check('lost Resolve: a failed Resolve is always named in a line', ctx(r).includes('FAKE-267') && /Resolved/.test(ctx(r)), r.out);
  // The next session, Jira up: SessionStart retries it.
  const jira = await fakeJira({ 'FAKE-267': resolvable(null) });
  const s2 = await runAsync('session-start.mjs', { cwd: m.dir, session_id: session(), source: 'startup' }, { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('lost Resolve: the next session retries it and says so', posts(jira.requests).length === 1 && ctx(s2).includes('FAKE-267'), `${JSON.stringify(jira.requests)} ${s2.out}`);
  const again = await runAsync('session-start.mjs', { cwd: m.dir, session_id: session(), source: 'startup' }, { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('lost Resolve: retried once, then forgotten', posts(jira.requests).length === 1, `${JSON.stringify(jira.requests)} ${again.out}`);
  jira.server.close();
}
{
  // On this ticket's branch, merging someone else's PR by number.
  const jira = await fakeJira({ 'FAKE-267': resolvable(null) });
  const dir = makeRepo();
  const r = await runAsync('post-tool-use.mjs', { cwd: dir, session_id: session(), tool_name: 'Bash', tool_input: { command: 'gh pr merge 456 --squash' }, tool_response: { stdout: '✓ Squashed and merged pull request #456 (Colleague work)\n' } }, { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check("wrong ticket: gh pr merge <another PR> doesn't resolve this branch's ticket", posts(jira.requests).length === 0 && /#456/.test(ctx(r)), `${JSON.stringify(jira.requests)} ${r.out}`);
  jira.server.close();
}
{
  // Merge FAKE-267 into main locally, start FAKE-268's branch on those unpushed commits, push main.
  const jira = await fakeJira({ 'FAKE-267': resolvable(null), 'FAKE-268': resolvable(null) });
  const m = mergedRepo();
  gitIn(m.dir)('branch', 'FAKE-268-next-task');
  const r = await pushIn(m, session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  const keys = posts(jira.requests).map((x) => x.path.split('/')[5]);
  check('wrong ticket: an empty ticket branch on unpushed commits is not resolved', keys.includes('FAKE-267') && !keys.includes('FAKE-268'), `${JSON.stringify(keys)} ${r.out}`);
  jira.server.close();
}

{
  // Errors say what to fix: an http address that redirects, a Jira that never answers.
  const redirecting = createServer((req, res) => { res.writeHead(301, { location: 'https://127.0.0.1/' }); res.end(); });
  await new Promise((ok) => redirecting.listen(0, '127.0.0.1', ok));
  const r = await editIn(makeRepo(), session(), { JIRA_URL: `http://127.0.0.1:${redirecting.address().port}`, JIRA_PERSONAL_TOKEN: 't' });
  check('errors: a redirecting JIRA_URL is told to use the https address', /https/.test(ctx(r)) && !/TypeError/.test(ctx(r)), r.out);
  redirecting.close();
  const slow = await silentJira();
  const r2 = await editIn(makeRepo(), session(), { JIRA_URL: slow.url, JIRA_PERSONAL_TOKEN: 't' });
  check('errors: a Jira that never answers says it timed out', /timed out/.test(ctx(r2)), r2.out);
  slow.server.closeAllConnections?.();
  slow.server.close();
}

{
  // JIRA_AUTOMATION_TOKEN: a token made for this automation, preferred over JIRA_PERSONAL_TOKEN.
  const saved = process.env.JIRA_AUTOMATION_TOKEN;
  process.env.JIRA_AUTOMATION_TOKEN = 'runner-secret';
  check("isolation: the runner's JIRA_AUTOMATION_TOKEN never reaches a hook", !childEnv().JIRA_AUTOMATION_TOKEN, JSON.stringify(childEnv().JIRA_AUTOMATION_TOKEN));
  if (saved === undefined) delete process.env.JIRA_AUTOMATION_TOKEN; else process.env.JIRA_AUTOMATION_TOKEN = saved;
  const jira = await fakeJira({ 'FAKE-267': openIssue() }, { token: 'auto' });
  const r = await editIn(makeRepo(), session(), { JIRA_URL: jira.url, JIRA_AUTOMATION_TOKEN: 'auto' });
  check('env: JIRA_AUTOMATION_TOKEN alone moves the ticket', posts(jira.requests).length === 1, r.out);
  const jira2 = await fakeJira({ 'FAKE-267': openIssue() }, { token: 'auto' });
  const r2 = await editIn(makeRepo(), session(), { JIRA_URL: jira2.url, JIRA_PERSONAL_TOKEN: 'old', JIRA_AUTOMATION_TOKEN: 'auto' });
  check('env: JIRA_AUTOMATION_TOKEN wins over JIRA_PERSONAL_TOKEN', posts(jira2.requests).length === 1, r2.out);
  jira.server.close();
  jira2.server.close();
}

{
  // baseBranch: the branch work merges into, when it is not the repo's default (git-flow's develop).
  const developRepo = (baseBranch) => {
    const dir = makeRepo({ config: { ...CONFIG, baseBranch } });
    const g = gitIn(dir);
    commitFile(dir, 'a.txt', 'feat: the work');
    g('branch', 'develop', 'main');
    return { dir, g };
  };
  const mergeAndPush = ({ dir, g }, into) => {
    g('checkout', '-q', into);
    const before = g('rev-parse', 'HEAD');
    g('merge', '-q', '--no-ff', '-m', "Merge branch 'FAKE-267-rename-to-loreley'", 'FAKE-267-rename-to-loreley');
    return { cwd: dir, tool_name: 'Bash', tool_input: { command: `git push origin ${into}` }, tool_response: { stdout: '', stderr: pushLine(before, g('rev-parse', 'HEAD'), into) } };
  };
  let jira = await fakeJira({ 'FAKE-267': resolvable({ required: false }) });
  let r = await runAsync('post-tool-use.mjs', { ...mergeAndPush(developRepo('develop'), 'develop'), session_id: session() }, { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('baseBranch: develop — a pushed merge into develop resolves the ticket', posts(jira.requests).length === 1 && ctx(r).includes('Resolved'), r.out);
  jira.server.close();
  jira = await fakeJira({ 'FAKE-267': resolvable({ required: false }) });
  r = await runAsync('post-tool-use.mjs', { ...mergeAndPush(developRepo('develop'), 'main'), session_id: session() }, { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('baseBranch: develop — a push to main resolves nothing', posts(jira.requests).length === 0, r.out);
  jira.server.close();
  jira = await fakeJira({ 'FAKE-267': resolvable({ required: false }) });
  r = await runAsync('post-tool-use.mjs', { ...mergeAndPush(developRepo('not a branch!'), 'main'), session_id: session() }, { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('baseBranch: an invalid value falls back to the default branch', posts(jira.requests).length === 1, r.out);
  jira.server.close();
  const s = await runAsync('session-start.mjs', { cwd: developRepo('develop').dir, session_id: session(), source: 'startup' }, {});
  check('baseBranch: the session-start line names develop', /merged into develop/.test(ctx(s)), s.out);
}

for (const t of temps) rmSync(t, { recursive: true, force: true });
console.log(failures ? `\n${failures} check(s) failed` : 'all checks passed');
process.exit(failures ? 1 : 0);
