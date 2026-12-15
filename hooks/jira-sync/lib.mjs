// Shared helpers for the jira-sync hooks.
//
// The hooks read the repo's `.jira-sync.json`, work out which ticket a branch belongs to, and
// move that ticket's status themselves (jira.mjs): In Progress when work starts, Resolved once
// the work is merged into the default branch and pushed. Anything with words (creating or
// editing a ticket, a comment) is Claude's, through the Jira MCP tools, and only after the
// person approves a draft (skills/jira-sync/SKILL.md).

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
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
    autoCreate: raw.autoCreate === 'never' ? 'never' : 'confirm',
    enforce: ['block', 'remind', 'off'].includes(raw.enforce) ? raw.enforce : 'block',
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
    return { done: s.done ?? {}, started: s.started ?? [], pending: s.pending ?? [] };
  } catch {
    return { done: {}, started: [], pending: [] };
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

export function currentBranch(root) {
  const branch = git(['rev-parse', '--abbrev-ref', 'HEAD'], root);
  return branch && branch !== 'HEAD' ? branch : null;
}

/** The branch work is merged back into: origin's HEAD if known, else main or master. */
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

/** Any Jira MCP call (read or write) that names this ticket. */
export function touchesTicket(use, key) {
  return /jira_[a-z_]+$/.test(use.name) && JSON.stringify(use.input).toUpperCase().includes(key);
}

/** A Jira status change for this ticket. */
export function transitionsTicket(use, key) {
  const named = JSON.stringify(use.input).toUpperCase().includes(key);
  if (!named) return false;
  if (/jira_transition_issue$/.test(use.name)) return true;
  return /jira_update_issue$/.test(use.name) && Boolean(use.input.transition);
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
/**
 * What a command merged into the default branch: `fromBranches`, the tickets of branches the push
 * merged (or, for `gh pr merge` / `glab mr merge`, the current branch's), and `fromSubjects`, keys
 * in the subject lines of the pushed commits (or of the merge output). A key only in a commit
 * body (`Refs: UDS-12`) is partial work and counts for neither.
 */
export function mergeFindings({ command, output, root, project, branchKey }) {
  const fromBranches = new Set();
  const fromSubjects = new Set();
  const text = String(output ?? '');
  if (GIT_PUSH.test(command)) {
    const target = defaultBranch(root);
    for (const [, from, to, , dest] of text.matchAll(PUSH_LINE)) {
      if (dest.replace(/^refs\/heads\//, '') !== target) continue;
      for (const k of keysIn(git(['log', '--format=%s', `${from}..${to}`], root), project)) fromSubjects.add(k);
      const before = new Set(branches(root, from));
      for (const b of branches(root, to)) {
        if (b === target || before.has(b)) continue;
        const ticket = resolveTicket(root, b, project);
        if (ticket) fromBranches.add(ticket.key);
      }
    }
  } else if (PR_MERGE.test(command) && PR_MERGED_OUTPUT.test(text)) {
    for (const k of keysIn(text, project)) fromSubjects.add(k);
    if (branchKey) fromBranches.add(branchKey);
  }
  return { fromBranches: [...fromBranches], fromSubjects: [...fromSubjects].filter((k) => !fromBranches.has(k)) };
}

/** Every key `mergeFindings` finds, from branches and subjects alike. */
export function mergedKeys(args) {
  const { fromBranches, fromSubjects } = mergeFindings(args);
  return [...fromBranches, ...fromSubjects];
}

export function lastIndex(items, predicate) {
  for (let i = items.length - 1; i >= 0; i -= 1) if (predicate(items[i])) return i;
  return -1;
}
