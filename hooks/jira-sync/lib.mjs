// Shared helpers for the jira-sync hooks.
//
// The hooks read the repo's `.jira-sync.json`, work out which ticket a branch belongs to, and
// move that ticket's status themselves (jira.mjs): In Progress when work starts, Resolved once
// the work is merged into the default branch and pushed. Anything with words (creating or
// editing a ticket, a comment) is Claude's, through the Jira MCP tools, and only after the
// person approves a draft (skills/jira-sync/SKILL.md).

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve, sep } from 'node:path';

export const CONFIG_FILE = '.jira-sync.json';

export async function readHookInput() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

/** Print one hook result as JSON and stop. */
export function emit(result) {
  process.stdout.write(JSON.stringify(result));
  process.exit(0);
}

/** Run a hook body; any unexpected error ends the hook quietly instead of breaking the session. */
export async function runHook(body) {
  try {
    await body();
  } catch {
    // A sync helper must never block real work. Fail open.
  }
  process.exit(0);
}

export function isDisabled() {
  return ['off', '0', 'false', 'no'].includes(String(process.env.JIRA_SYNC ?? '').trim().toLowerCase());
}

function git(args, cwd) {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

export function repoRoot(cwd) {
  return git(['rev-parse', '--show-toplevel'], cwd) || null;
}

/**
 * Read `.jira-sync.json` at the repo root.
 * Returns null when the repo is not linked, `{ error }` when the file is broken, else the config.
 */
export function loadConfig(root) {
  const file = join(root, CONFIG_FILE);
  if (!existsSync(file)) return null;
  let raw;
  try {
    raw = JSON.parse(readFileSync(file, 'utf8'));
  } catch (err) {
    return { error: `${CONFIG_FILE} is not valid JSON (${err.message}).` };
  }
  if (!raw || typeof raw.project !== 'string' || !/^[A-Z][A-Z0-9_]+$/.test(raw.project)) {
    return { error: `${CONFIG_FILE} needs "project" set to a Jira project key, such as "UDS".` };
  }
  return {
    project: raw.project,
    component: typeof raw.component === 'string' && raw.component ? raw.component : null,
    epic: typeof raw.epic === 'string' && raw.epic ? raw.epic : null,
    // Comments are off unless the repo opts in; even then, only with the person's yes on a draft.
    comments: raw.comments === 'ask' ? 'ask' : 'off',
    // The branch work merges into, when it is not the repo's default (git-flow's develop). A value
    // git could not name a branch with is ignored.
    baseBranch: typeof raw.baseBranch === 'string' && /^[A-Za-z0-9][\w./-]*$/.test(raw.baseBranch) && !raw.baseBranch.includes('..') ? raw.baseBranch : null,
  };
}

// ── Per-session state: what this session already did, which tickets it started work on, and
//    status moves still to retry. One JSON file per session id under the OS temp folder.
function stateFile(sessionId) {
  const safe = String(sessionId || `pid-${process.ppid}`).replace(/[^\w.-]/g, '_');
  return join(tmpdir(), 'jira-sync', `${safe}.json`);
}

export function readState(sessionId) {
  try {
    const s = JSON.parse(readFileSync(stateFile(sessionId), 'utf8'));
    return { done: s.done ?? {}, started: s.started ?? [] };
  } catch {
    return { done: {}, started: [] };
  }
}

export function writeState(sessionId, state) {
  try {
    const f = stateFile(sessionId);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, JSON.stringify(state));
  } catch {
    // State is a convenience: without it a message may repeat, nothing breaks.
  }
}

export function hasRun(sessionId, tag) {
  return Boolean(readState(sessionId).done[tag]);
}

export function markRun(sessionId, tag) {
  const s = readState(sessionId);
  s.done[tag] = true;
  writeState(sessionId, s);
}

/** True the first time `tag` is asked for in this session, false after. */
export function once(sessionId, tag) {
  if (hasRun(sessionId, tag)) return false;
  markRun(sessionId, tag);
  return true;
}

export function noteStarted(sessionId, key) {
  const s = readState(sessionId);
  if (!s.started.includes(key)) s.started.push(key);
  writeState(sessionId, s);
}

export const startedKeys = (sessionId) => readState(sessionId).started;

// ── Resolved moves still owed, per repository (not per session): a merge pushed while Jira was
//    down is retried by the next hook in any session, SessionStart included. Kept in git's own
//    directory, so it never shows up as a change in the work tree.
function pendingFile(root) {
  const dir = git(['rev-parse', '--git-common-dir'], root);
  return dir ? resolve(root, dir, 'jira-sync-pending.json') : null;
}

export function readPending(root) {
  try {
    const keys = JSON.parse(readFileSync(pendingFile(root), 'utf8'));
    return Array.isArray(keys) ? keys : [];
  } catch {
    return [];
  }
}

function writePending(root, keys) {
  const f = pendingFile(root);
  if (!f) return;
  try {
    if (keys.length) writeFileSync(f, JSON.stringify([...new Set(keys)]));
    else rmSync(f, { force: true });
  } catch {
    // Best effort: without it, a Resolve that failed is only named in the moment.
  }
}

export const addPending = (root, key) => writePending(root, [...readPending(root), key]);
export const removePending = (root, key) => writePending(root, readPending(root).filter((k) => k !== key));

export function currentBranch(root) {
  const branch = git(['rev-parse', '--abbrev-ref', 'HEAD'], root);
  return branch && branch !== 'HEAD' ? branch : null;
}

/** The branch work is merged back into: the repo's `baseBranch` setting, else the default branch. */
export const baseBranch = (root, cfg) => cfg?.baseBranch ?? defaultBranch(root);

/** The repo's default branch: origin's HEAD if known, else main or master. */
export function defaultBranch(root) {
  const head = git(['symbolic-ref', '--quiet', '--short', 'refs/remotes/origin/HEAD'], root);
  if (head) return head.replace(/^[^/]+\//, '');
  for (const name of ['main', 'master']) {
    if (git(['rev-parse', '--verify', '--quiet', `refs/heads/${name}`], root)) return name;
  }
  return 'main';
}

/**
 * Work out the ticket for a branch: a key in the branch name wins (UDS-267-short-slug,
 * feat/UDS-267-x), then a link stored with `git config branch.<name>.jira UDS-267`.
 */
export function resolveTicket(root, branch, project) {
  if (!branch) return null;
  const inName = branch.match(new RegExp(`(?:^|[^A-Za-z0-9])(${project}-\\d+)(?!\\d)`, 'i'));
  if (inName) return { key: inName[1].toUpperCase(), source: 'branch name' };
  const linked = git(['config', '--get', `branch.${branch}.jira`], root);
  if (linked && new RegExp(`^${project}-\\d+$`, 'i').test(linked)) {
    return { key: linked.toUpperCase(), source: `git config branch.${branch}.jira` };
  }
  return null;
}

function resultText(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) return content.map((part) => (typeof part === 'string' ? part : part?.text ?? '')).join('\n');
  return '';
}

/** Every tool call Claude made in this session, in order, with its result text, from the transcript JSONL. */
export function readToolUses(transcriptPath) {
  if (!transcriptPath || !existsSync(transcriptPath)) return [];
  const uses = [];
  const byId = new Map();
  for (const line of readFileSync(transcriptPath, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    const content = entry?.message?.content;
    if (!Array.isArray(content)) continue;
    for (const block of content) {
      if (entry.type === 'assistant' && block?.type === 'tool_use') {
        const use = { id: block.id, name: String(block.name ?? ''), input: block.input ?? {}, result: '' };
        uses.push(use);
        if (block.id) byId.set(block.id, use);
      } else if (entry.type === 'user' && block?.type === 'tool_result') {
        const use = byId.get(block.tool_use_id);
        if (use) use.result = resultText(block.content);
      }
    }
  }
  return uses;
}

const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const GIT_COMMIT = /\bgit\b(?:\s+-[cC]\s+\S+)*\s+commit\b/;
const GIT_PUSH = /\bgit\b(?:\s+-[cC]\s+\S+)*\s+push\b/;
const PR_MERGE = /\b(?:gh\s+pr\s+merge|glab\s+mr\s+merge)\b/;
const PR_MERGED_OUTPUT = /\bMerged pull request\b|\bwas already merged\b|\bMerged!?\s*$|\bmerge request\b.*\bmerged\b/im;
const PUSH_LINE = /\b([0-9a-f]{7,40})\.{2,3}([0-9a-f]{7,40})\s+(\S+)\s+->\s+(\S+)/g;

/** A file edit inside this repo, or a git commit. */
/** `p` with symlinks resolved (macOS /var -> /private/var, a repo under a linked folder), so it
 *  compares with `git rev-parse --show-toplevel`, which reports the real path. A path that doesn't
 *  exist yet resolves through its nearest existing parent. */
function realPath(p) {
  let head = p;
  const tail = [];
  while (true) {
    try {
      return join(realpathSync(head), ...tail.reverse());
    } catch {
      const up = dirname(head);
      if (up === head) return p;
      tail.push(basename(head));
      head = up;
    }
  }
}

export function changesRepo(use, root) {
  if (EDIT_TOOLS.has(use.name)) {
    const path = use.input.file_path ?? use.input.notebook_path;
    if (typeof path !== 'string' || !path) return false;
    const abs = realPath(resolve(root, path));
    const top = realPath(root);
    return abs === top || abs.startsWith(top + sep);
  }
  return use.name === 'Bash' && GIT_COMMIT.test(String(use.input.command ?? ''));
}

export function keysIn(text, project) {
  const re = new RegExp(`(?<![A-Za-z0-9])${project}-\\d+(?!\\d)`, 'gi');
  return [...new Set((String(text).match(re) ?? []).map((k) => k.toUpperCase()))];
}

function branches(root, mergedInto) {
  return git(['branch', '--format=%(refname:short)', '--merged', mergedInto], root).split('\n').filter(Boolean);
}

/**
 * Tickets whose work this Bash command merged into the default branch and pushed.
 *
 * - `git push` that moved the default branch (output line `a1b2c3d..e4f5a6b  main -> main`):
 *   keys in the subject lines of the pushed commits (merge commits name the branch, squash
 *   commits carry the PR title), plus every local ticket branch that became merged by that
 *   push (covers fast-forward merges). Keys only in commit bodies (`Refs: UDS-12`) don't count:
 *   they mark partial work.
 * - `gh pr merge` / `glab mr merge` that reports a merge: keys in its output, plus the
 *   current branch's ticket.
 */
const VALUE_FLAGS = new Set(['-b', '--body', '-F', '--body-file', '-t', '--subject', '-A', '--author-email', '--match-head-commit', '-R', '--repo', '-m', '--message']);

/** What `gh pr merge` / `glab mr merge` names (a number, URL or branch), or null for the current branch's. */
export function prSelector(command) {
  const tokens = String(command).trim().split(/\s+/);
  const at = tokens.findIndex((tok, i) => tok === 'merge' && ['pr', 'mr'].includes(tokens[i - 1]));
  for (let i = at + 1; at >= 0 && i < tokens.length; i++) {
    const tok = tokens[i].replace(/^["']|["']$/g, '');
    if (/^(&&|\||;|\|\|)$/.test(tok)) break;
    if (tok.startsWith('-')) {
      if (VALUE_FLAGS.has(tok)) i++;
      continue;
    }
    return tok;
  }
  return null;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * What a command merged into the base branch (`base`, else the repo's default branch).
 * - `fromBranches`: tickets whose work this command certainly merged: a branch the pushed commits'
 *   merge subjects name ("Merge branch 'X'", "Merge pull request #N from owner/X"), or, for a
 *   `gh pr merge` / `glab mr merge` with no other PR named, the current branch's.
 * - `fromSubjects`: other candidates: keys in the pushed subject lines, and branches that became
 *   merged without a merge subject naming them (a fast-forward, or a new branch made on the pushed
 *   commits). The caller counts these only for tickets this session worked on.
 * - `otherPr`: the PR a `gh pr merge` named when it is not the current branch's.
 * A key only in a commit body (`Refs: UDS-12`) is partial work and counts for neither.
 */
export function mergeFindings({ command, output, root, project, branch, branchKey, base }) {
  const fromBranches = new Set();
  const candidates = new Set();
  let otherPr = null;
  const text = String(output ?? '');
  if (GIT_PUSH.test(command)) {
    const target = base ?? defaultBranch(root);
    for (const [, from, to, , dest] of text.matchAll(PUSH_LINE)) {
      if (dest.replace(/^refs\/heads\//, '') !== target) continue;
      const subjects = git(['log', '--format=%s', `${from}..${to}`], root);
      for (const k of keysIn(subjects, project)) candidates.add(k);
      const before = new Set(branches(root, from));
      for (const b of branches(root, to)) {
        if (b === target || before.has(b)) continue;
        const ticket = resolveTicket(root, b, project);
        if (!ticket) continue;
        const named = new RegExp(`^Merge (?:remote-tracking )?branch '(?:[^']*/)?${escapeRe(b)}'|^Merge pull request #\\d+ from \\S+/${escapeRe(b)}$`, 'm');
        (named.test(subjects) ? fromBranches : candidates).add(ticket.key);
      }
    }
  } else if (PR_MERGE.test(command) && PR_MERGED_OUTPUT.test(text)) {
    for (const k of keysIn(text, project)) candidates.add(k);
    const sel = prSelector(command);
    if (!sel || sel === branch) {
      if (branchKey) fromBranches.add(branchKey);
    } else {
      otherPr = sel;
    }
  }
  return { fromBranches: [...fromBranches], fromSubjects: [...candidates].filter((k) => !fromBranches.has(k)), otherPr };
}

/** Every key `mergeFindings` finds, from branches and subjects alike. */
export function mergedKeys(args) {
  const { fromBranches, fromSubjects } = mergeFindings(args);
  return [...fromBranches, ...fromSubjects];
}
