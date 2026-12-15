#!/usr/bin/env node
// PostToolUse (Edit, Write, MultiEdit, NotebookEdit, Bash). Moves the branch's ticket itself:
// - to In Progress on the first change in this repo for it (once per session);
// - to Resolved once its work is merged into the default branch and pushed.
// Only the branch's own ticket, only when assigned to the person or unassigned, only by a
// transition Jira offers directly (jira.mjs moveStatus). Never comments, never creates or edits a
// ticket: those are Claude's, after the person approves a draft. Also names a new branch's ticket.
import {
  changesRepo,
  currentBranch,
  emit,
  hasRun,
  isDisabled,
  loadConfig,
  markRun,
  mergeFindings,
  noteStarted,
  once,
  readHookInput,
  readState,
  repoRoot,
  resolveTicket,
  runHook,
  startedKeys,
  writeState,
} from './lib.mjs';
import { jiraFromEnv, moveStatus } from './jira.mjs';

const NEW_BRANCH = /\bgit\b.*\b(?:checkout\s+-[bB]|switch\s+(?:-c|--create))\s/;
const MAY_MERGE = /\b(?:git\b.*\bpush|gh\s+pr\s+merge|glab\s+mr\s+merge)\b/;
const RETRY = new Set(['unreachable', 'unauthorized']);
const NO_ENV = "[jira-sync] JIRA_URL and JIRA_PERSONAL_TOKEN aren't set, so ticket status can't move by itself (README → Jira sync).";

/** Bash results arrive as { stdout, stderr }; git push reports the updated refs on stderr. */
function responseText(response) {
  if (typeof response === 'string') return response;
  const parts = [response?.stdout, response?.stderr, response?.output].filter((p) => typeof p === 'string' && p);
  return parts.length ? parts.join('\n') : JSON.stringify(response ?? '');
}

/** One line about a status move, or null when there is nothing to say. */
function aboutMove(key, target, r) {
  switch (r.reason) {
    case 'moved':
      return `[jira-sync] ${key} moved to ${target}${r.resolution ? ` (resolution ${r.resolution})` : ''}.`;
    case 'already':
      return null;
    case 'not-mine':
      return target === 'Resolved'
        ? `[jira-sync] ${key} was merged and pushed, but it's assigned to someone else, so it wasn't resolved. Ask the person whether it should be.`
        : `[jira-sync] ${key} is assigned to someone else, so its status was left as it is.`;
    case 'no-direct-transition':
      return `[jira-sync] ${key} is ${r.status}, and Jira offers no direct move to ${target}, so it was left as it is. Tell the person.`;
    case 'needs-resolution':
      return `[jira-sync] ${key}'s move to Resolved needs a resolution with no default and no "Done", so it was left as it is. Tell the person.`;
    case 'no-such-issue':
      return `[jira-sync] ${key} isn't in Jira (or the token can't see it), so its status wasn't moved.`;
    case 'unauthorized':
      return `[jira-sync] Jira refused the token (check JIRA_PERSONAL_TOKEN), so ${key}'s status wasn't moved; it will try again.`;
    default:
      return `[jira-sync] Jira couldn't be reached (${r.error ?? 'no answer'}), so ${key}'s status wasn't moved; it will try again on the next change.`;
  }
}

await runHook(async () => {
  const input = await readHookInput();
  if (isDisabled()) return;
  const tool = input.tool_name;
  const sid = input.session_id;
  const root = repoRoot(input.cwd || process.cwd());
  if (!root) return;
  const cfg = loadConfig(root);
  if (!cfg || cfg.error) return;

  const branch = currentBranch(root);
  const ticket = resolveTicket(root, branch, cfg.project);
  const client = jiraFromEnv();
  const lines = [];
  const warnOnce = (r, line) => {
    if (line && (!RETRY.has(r.reason) || once(sid, `warn:${r.reason}`))) lines.push(line);
  };

  // Resolved moves that couldn't reach Jira earlier in this session.
  if (client) {
    const state = readState(sid);
    if (state.pending.length) {
      const still = [];
      for (const key of state.pending) {
        const r = await moveStatus(client, key, 'Resolved');
        if (RETRY.has(r.reason)) still.push(key);
        else if (aboutMove(key, 'Resolved', r)) lines.push(aboutMove(key, 'Resolved', r));
      }
      writeState(sid, { ...readState(sid), pending: still });
    }
  }

  // Work starts: the first change in this repo for the branch's ticket.
  if (ticket && changesRepo({ name: tool, input: input.tool_input ?? {} }, root)) {
    noteStarted(sid, ticket.key);
    const tag = `start:${ticket.key}`;
    if (!hasRun(sid, tag)) {
      if (!client) {
        if (once(sid, 'no-env')) lines.push(NO_ENV);
      } else {
        const r = await moveStatus(client, ticket.key, 'In Progress');
        if (!RETRY.has(r.reason)) markRun(sid, tag);
        warnOnce(r, aboutMove(ticket.key, 'In Progress', r));
      }
    }
  }

  if (tool === 'Bash') {
    const command = String(input.tool_input?.command ?? '');
    if (MAY_MERGE.test(command)) {
      const { fromBranches, fromSubjects } = mergeFindings({
        command,
        output: responseText(input.tool_response),
        root,
        project: cfg.project,
        branchKey: ticket?.key ?? null,
      });
      const started = new Set(startedKeys(sid));
      const own = [...fromBranches, ...fromSubjects.filter((k) => started.has(k))];
      const others = fromSubjects.filter((k) => !started.has(k));
      for (const key of own) {
        if (!client) {
          lines.push(`[jira-sync] ${key} was merged and pushed, but JIRA_URL and JIRA_PERSONAL_TOKEN aren't set, so it can't move to Resolved by itself (README → Jira sync).`);
          continue;
        }
        const r = await moveStatus(client, key, 'Resolved');
        if (RETRY.has(r.reason)) {
          const s = readState(sid);
          if (!s.pending.includes(key)) s.pending.push(key);
          writeState(sid, s);
        }
        warnOnce(r, aboutMove(key, 'Resolved', r));
        if (r.moved && cfg.comments === 'ask') {
          lines.push(`[jira-sync] This repo allows a comment on ${key} with the person's yes: offer a short draft (first person, one to three plain sentences on what changed and what it means now) and post it only if they say yes.`);
        }
      }
      if (others.length) {
        const many = others.length > 1;
        lines.push(`[jira-sync] The pushed commits also name ${others.join(', ')}: not this branch's ticket, so ${many ? 'their status was' : 'its status was'} left. Ask the person before changing ${many ? 'them' : 'it'}.`);
      }
    } else if (NEW_BRANCH.test(command) && branch) {
      lines.push(
        ticket
          ? `[jira-sync] Branch "${branch}" belongs to ${ticket.key} (from the ${ticket.source}).`
          : `[jira-sync] New branch "${branch}" has no Jira ticket. If this is ticket work, use a name like ${cfg.project}-123-short-slug, or link it with: git config branch.${branch}.jira ${cfg.project}-123`,
      );
    }
  }

  if (lines.length) emit({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: lines.join('\n') } });
});
