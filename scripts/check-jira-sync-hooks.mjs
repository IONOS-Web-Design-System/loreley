#!/usr/bin/env node
// Fixture checks for the jira-sync hooks (hooks/jira-sync/*.mjs).
//
//   node scripts/check-jira-sync-hooks.mjs [--verbose]    # exit 0 green, 1 a check failed
//
// Builds a throwaway git repo per case, feeds each hook the JSON Claude Code would send on
// stdin, and checks what the hook prints. Needs only node and git. Not wired into CI: this
// repo has no test harness (see CLAUDE.md, "Checked scripts").

import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOOKS = join(dirname(fileURLToPath(import.meta.url)), '..', 'hooks', 'jira-sync');
const verbose = process.argv.includes('--verbose');
const CONFIG = { project: 'UDS', component: 'Loreley', epic: 'UDS-273' };
let failures = 0;
const temps = [];

function gitIn(dir) {
  return (...args) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: dir, encoding: 'utf8' }).trim();
}

function makeRepo({ branch = 'UDS-267-rename-to-loreley', config = CONFIG, link } = {}) {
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

function run(hook, input, env = {}) {
  const res = spawnSync('node', [join(HOOKS, hook)], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    env: { ...process.env, JIRA_SYNC: '', ...env },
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
const getIssue = (key = 'UDS-267') => ['mcp__jira__jira_get_issue', { issue_key: key }];
const transition = (key = 'UDS-267', id = '91') => ['mcp__jira__jira_transition_issue', { issue_key: key, transition_id: id }];
const pushLine = (from, to, dest = 'main') => `To github.com:org/repo.git\n   ${from.slice(0, 7)}..${to.slice(0, 7)}  ${dest} -> ${dest}\n`;
const post = (dir, command, response) => run('post-tool-use.mjs', { cwd: dir, tool_name: 'Bash', tool_input: { command }, tool_response: response });

console.log('jira-sync hooks');

// ── SessionStart ────────────────────────────────────────────────────────────
{
  const plain = makeRepo({ config: null });
  check('session-start: repo without config stays silent', run('session-start.mjs', { cwd: plain }).out === '');

  const dir = makeRepo();
  const r = run('session-start.mjs', { cwd: dir, source: 'startup' });
  check('session-start: key in branch name resolves the ticket', ctx(r).includes('belongs to UDS-267'), ctx(r));
  check('session-start: asks for In Progress and no progress comments', ctx(r).includes('In Progress') && ctx(r).includes("Don't comment"), ctx(r));
  check('session-start: names component and epic', ctx(r).includes('"Loreley"') && ctx(r).includes('UDS-273'), ctx(r));

  const lower = makeRepo({ branch: 'feat/uds-12-lowercase' });
  check('session-start: lowercase key in a prefixed branch', ctx(run('session-start.mjs', { cwd: lower })).includes('UDS-12 '));

  const linked = makeRepo({ branch: 'feat/strato-stage', link: 'UDS-271' });
  const rl = run('session-start.mjs', { cwd: linked });
  check('session-start: git config link resolves the ticket', ctx(rl).includes('UDS-271') && ctx(rl).includes('git config'), ctx(rl));

  const none = makeRepo({ branch: 'feat/no-ticket' });
  check('session-start: branch without ticket asks to find one', ctx(run('session-start.mjs', { cwd: none })).includes('no Jira ticket'));

  const longer = makeRepo({ branch: 'UDS-2670-other' });
  check('session-start: UDS-2670 is not read as UDS-267', ctx(run('session-start.mjs', { cwd: longer })).includes('UDS-2670'));

  const broken = makeRepo({ config: '{ not json' });
  check('session-start: broken config is reported', ctx(run('session-start.mjs', { cwd: broken })).includes('not valid JSON'));

  check('session-start: JIRA_SYNC=off silences it', run('session-start.mjs', { cwd: dir }, { JIRA_SYNC: 'off' }).out === '');
}

// ── Stop: start of work → In Progress ───────────────────────────────────────
{
  const dir = makeRepo();
  const stop = (uses, extra = {}) => run('stop.mjs', { cwd: dir, transcript_path: transcript(dir, uses), ...extra });

  check('stop: no changes, no block', stop([['Read', { file_path: join(dir, 'README.md') }]]).out === '');

  const a = stop([edit(dir)]);
  check('stop: edits before the ticket is checked block', a.json?.decision === 'block' && a.json.reason.includes('In Progress'), a.out);
  check('stop: the start reminder asks for no comment', Boolean(a.json?.reason.includes('no comment')), a.out);

  check('stop: a status check is enough (already In Progress)', stop([edit(dir), getIssue()]).out === '');
  check('stop: moving it to In Progress passes', stop([edit(dir), transition('UDS-267', '51')]).out === '');
  check(
    'stop: later edits, commits and PRs never ask for comments',
    stop([
      edit(dir),
      getIssue(),
      edit(dir),
      ['Bash', { command: 'git commit -m x' }, '[UDS-267 1a2b3c4] x'],
      ['Bash', { command: 'gh pr create --fill' }, 'https://github.com/o/r/pull/9'],
    ]).out === '',
  );
  check('stop: checking another ticket does not count', stop([edit(dir), getIssue('UDS-1')]).json?.decision === 'block');
  check('stop: edits outside the repo are ignored', stop([['Write', { file_path: '/tmp/elsewhere.txt', content: 'x' }]]).out === '');
  check('stop: stop_hook_active never blocks twice', stop([edit(dir)], { stop_hook_active: true }).out === '');

  const remind = makeRepo({ config: { ...CONFIG, enforce: 'remind' } });
  const rr = run('stop.mjs', { cwd: remind, transcript_path: transcript(remind, [edit(remind)]) });
  check('stop: enforce=remind warns instead of blocking', Boolean(rr.json?.systemMessage) && !rr.json.decision, rr.out);

  const off = makeRepo({ config: { ...CONFIG, enforce: 'off' } });
  check('stop: enforce=off is silent', run('stop.mjs', { cwd: off, transcript_path: transcript(off, [edit(off)]) }).out === '');

  const none = makeRepo({ branch: 'feat/no-ticket' });
  const rn = run('stop.mjs', { cwd: none, transcript_path: transcript(none, [edit(none)]) });
  check('stop: no ticket asks to find or propose one', rn.json?.decision === 'block' && rn.json.reason.includes('no ticket'), rn.out);

  check('stop: missing transcript is harmless', run('stop.mjs', { cwd: dir, transcript_path: '/nope.jsonl' }).out === '');
}

// ── Merged into main and pushed → Resolved ──────────────────────────────────
{
  // Merge commit: the feature branch merged into main with --no-ff, then pushed.
  const dir = makeRepo();
  const g = gitIn(dir);
  commitFile(dir, 'a.txt', 'feat!: rename the plugin\n\nRefs: UDS-267');
  g('checkout', '-q', 'main');
  const before = g('rev-parse', 'HEAD');
  g('merge', '-q', '--no-ff', '-m', "Merge branch 'UDS-267-rename-to-loreley'", 'UDS-267-rename-to-loreley');
  const after = g('rev-parse', 'HEAD');
  const push = ['Bash', { command: 'git push origin main' }, pushLine(before, after)];
  const stop = (uses) => run('stop.mjs', { cwd: dir, transcript_path: transcript(dir, uses) });

  const s1 = stop([push]);
  check('merge: a pushed merge asks to resolve', s1.json?.decision === 'block' && s1.json.reason.includes('UDS-267') && s1.json.reason.includes('Resolved'), s1.out);
  check('merge: the resolve reminder asks for a first-person comment', Boolean(s1.json?.reason.includes('first-person')), s1.out);
  check('merge: resolving after the push passes', stop([push, transition()]).out === '');
  check('merge: a transition before the push does not count', stop([transition('UDS-267', '51'), push]).json?.decision === 'block');

  const p1 = post(dir, 'git push origin main', { stdout: '', stderr: pushLine(before, after) });
  check('merge: post-tool-use reports it right after the push', ctx(p1).includes('UDS-267') && ctx(p1).includes('Resolved'), p1.out);

  const toFeature = post(dir, 'git push', { stderr: pushLine(before, after, 'UDS-267-rename-to-loreley') });
  check('merge: pushing a feature branch is not a merge', toFeature.out === '', toFeature.out);

  check('merge: a merge that is not pushed yet stays silent', stop([['Bash', { command: 'git merge --no-ff UDS-267-rename-to-loreley' }, 'Merge made by the ort strategy.']]).out === '');
}
{
  // Fast-forward: no merge commit, key only in the body footer; caught through the merged branch.
  const dir = makeRepo();
  const g = gitIn(dir);
  commitFile(dir, 'b.txt', 'feat: something\n\nRefs: UDS-267');
  g('checkout', '-q', 'main');
  const before = g('rev-parse', 'HEAD');
  g('merge', '-q', '--ff-only', 'UDS-267-rename-to-loreley');
  const after = g('rev-parse', 'HEAD');
  const r = post(dir, 'git push', { stderr: pushLine(before, after) });
  check('merge: a fast-forward push is caught through the merged branch', ctx(r).includes('UDS-267'), r.out);
}
{
  // Partial work: a commit on main that only mentions a ticket in its body is not a finish.
  const dir = makeRepo({ branch: null });
  const g = gitIn(dir);
  const before = g('rev-parse', 'HEAD');
  const after = commitFile(dir, 'c.txt', 'fix: small thing\n\nRefs: UDS-12');
  const r = post(dir, 'git push', { stderr: pushLine(before, after) });
  check('merge: a key only in a commit body does not resolve the ticket', r.out === '', r.out);

  // Squash merge: the PR title is the subject line.
  const after2 = commitFile(dir, 'd.txt', 'UDS-280: add the thing (#71)');
  const r2 = post(dir, 'git push', { stderr: pushLine(after, after2) });
  check('merge: a squash commit subject with the key counts', ctx(r2).includes('UDS-280'), r2.out);
}
{
  // gh pr merge on the remote.
  const dir = makeRepo();
  const merged = post(dir, 'gh pr merge 67 --merge', { stdout: '✓ Merged pull request #67 (Rename the plugin)\n' });
  check('merge: gh pr merge resolves the branch ticket', ctx(merged).includes('UDS-267'), merged.out);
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
  check('post-tool-use: new branch without ticket suggests a name', ctx(rb).includes('UDS-123-short-slug'), rb.out);
  check('post-tool-use: other tools are ignored', run('post-tool-use.mjs', { cwd: dir, tool_name: 'Edit', tool_input: {} }).out === '');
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
    const child = spawn('node', [join(HOOKS, hook)], { env: { ...process.env, JIRA_SYNC: '', TMPDIR: STATE, JIRA_URL: '', JIRA_PERSONAL_TOKEN: '', ...env } });
    let out = '';
    child.stdout.on('data', (c) => (out += c));
    child.on('close', (code) => { out = out.trim(); ok({ code, out, json: out ? JSON.parse(out) : null }); });
    child.stdin.end(JSON.stringify(input));
  });
}
const editIn = (dir, s, env) => runAsync('post-tool-use.mjs', { cwd: dir, session_id: s, tool_name: 'Edit', tool_input: { file_path: join(dir, 'README.md') } }, env);
const posts = (reqs, what = 'transitions') => reqs.filter((r) => r.method === 'POST' && r.path.endsWith(`/${what}`));

{
  const jira = await fakeJira({ 'UDS-267': openIssue() });
  const env = { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' };
  const dir = makeRepo();
  const s = session();
  const r1 = await editIn(dir, s, env);
  check('work start: first edit moves an Open ticket assigned to me to In Progress',
    posts(jira.requests).length === 1 && posts(jira.requests)[0].body.transition.id === '11' && posts(jira.requests, 'comment').length === 0, JSON.stringify(jira.requests));
  check('work start: says it moved, in one line', ctx(r1).includes('UDS-267') && ctx(r1).includes('In Progress') && !ctx(r1).includes('\n'), r1.out);
  const before = jira.requests.length;
  await editIn(dir, s, env);
  check('work start: a second edit in the same session makes no Jira call', jira.requests.length === before, JSON.stringify(jira.requests.slice(before)));
  jira.server.close();
}
{
  const jira = await fakeJira({ 'UDS-267': openIssue({ assignee: 'colleague' }) });
  const r = await editIn(makeRepo(), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('work start: a ticket assigned to someone else is left; one line says so', posts(jira.requests).length === 0 && /someone else/.test(ctx(r)), r.out);
  jira.server.close();
}
{
  const jira = await fakeJira({ 'UDS-267': openIssue({ status: 'Waiting', transitions: [{ id: '31', name: 'Reopen', to: { name: 'Open' } }] }) });
  const r = await editIn(makeRepo(), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('work start: Waiting has no direct In Progress transition → left, one line', posts(jira.requests).length === 0 && /no direct/.test(ctx(r)) && ctx(r).includes('Waiting'), r.out);
  jira.server.close();
}
{
  const jira = await fakeJira({ 'UDS-267': openIssue({ status: 'In Review', category: 'indeterminate' }) });
  const r = await editIn(makeRepo(), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('work start: a ticket already past In Progress is left silently', posts(jira.requests).length === 0 && r.out === '', r.out);
  jira.server.close();
}

/** A repo whose UDS-267 branch is merged into main with --no-ff; returns the push to report. */
function mergedRepo(extraSubject) {
  const dir = makeRepo();
  const g = gitIn(dir);
  commitFile(dir, 'a.txt', 'feat: the work');
  g('checkout', '-q', 'main');
  const before = g('rev-parse', 'HEAD');
  if (extraSubject) commitFile(dir, 'x.txt', extraSubject);
  g('merge', '-q', '--no-ff', '-m', "Merge branch 'UDS-267-rename-to-loreley'", 'UDS-267-rename-to-loreley');
  return { dir, push: { stdout: '', stderr: pushLine(before, g('rev-parse', 'HEAD')) } };
}
const pushIn = (m, s, env) => runAsync('post-tool-use.mjs', { cwd: m.dir, session_id: s, tool_name: 'Bash', tool_input: { command: 'git push origin main' }, tool_response: m.push }, env);
const resolvable = (resolution) => ({ status: 'In Progress', category: 'indeterminate', assignee: 'me', transitions: [T_RESOLVE(resolution)] });

{
  const jira = await fakeJira({ 'UDS-267': resolvable({ required: true, defaultValue: { name: 'Fixed' }, allowedValues: [{ name: 'Fixed' }, { name: 'Done' }] }) });
  const r = await pushIn(mergedRepo(), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  const p = posts(jira.requests);
  check('merge: pushed merge resolves the branch ticket with the default resolution', p.length === 1 && p[0].body.fields?.resolution?.name === 'Fixed' && posts(jira.requests, 'comment').length === 0, JSON.stringify(p));
  check('merge: says it resolved, without asking for a comment', ctx(r).includes('Resolved') && !/comment/i.test(ctx(r)), r.out);
  jira.server.close();
}
{
  const jira = await fakeJira({ 'UDS-267': resolvable({ required: true, allowedValues: [{ name: "Won't Fix" }, { name: 'Done' }] }) });
  await pushIn(mergedRepo(), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('merge: no default resolution → "Done"', posts(jira.requests)[0]?.body.fields?.resolution?.name === 'Done', JSON.stringify(jira.requests));
  jira.server.close();
}
{
  const jira = await fakeJira({ 'UDS-267': resolvable({ required: true, allowedValues: [{ name: "Won't Fix" }] }) });
  const r = await pushIn(mergedRepo(), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  check('merge: no "Done" → left, one line', posts(jira.requests).length === 0 && /resolution/.test(ctx(r)), r.out);
  jira.server.close();
}
{
  const jira = await fakeJira({ 'UDS-267': resolvable(null), 'UDS-500': resolvable(null) });
  const r = await pushIn(mergedRepo('UDS-500: a colleague fix'), session(), { JIRA_URL: jira.url, JIRA_PERSONAL_TOKEN: 't' });
  const keys = posts(jira.requests).map((x) => x.path.split('/')[5]);
  check("merge: a colleague's key in a pushed subject is not resolved", keys.includes('UDS-267') && !keys.includes('UDS-500') && ctx(r).includes('UDS-500') && /ask/i.test(ctx(r)), `${JSON.stringify(keys)} ${r.out}`);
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
  const jira = await fakeJira({ 'UDS-267': openIssue() }, { token: 'right' });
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

for (const t of temps) rmSync(t, { recursive: true, force: true });
console.log(failures ? `\n${failures} check(s) failed` : 'all checks passed');
process.exit(failures ? 1 : 0);
