#!/usr/bin/env node
// PostToolUse (Edit, Write, MultiEdit, NotebookEdit, Bash). Moves the branch's ticket itself:
// - to In Progress on the first change in this repo for it (once per session);
// - to Resolved once its work is merged into the base branch (.jira-sync.json `baseBranch`, else the
//   repo's default branch) and pushed.
// Only the branch's own ticket, only when assigned to the person or unassigned, only by a
// transition Jira offers directly (jira.mjs moveStatus). Never comments, never creates or edits a
// ticket: those are Claude's, after the person approves a draft. Also names a new branch's ticket.
// Every Jira call ends by DEADLINE_MS, well inside the hook's timeout, so a slow Jira costs at most
// that once and the line saying so still arrives. Resolved moves Jira didn't take are kept per
// repository and retried by the next hook, in any session.
import {
  addPending,
  changesRepo,
  currentBranch,
  emit,
  hasRun,
  isDisabled,
  baseBranch,
  loadConfig,
  markRun,
  mergeFindings,
  noteStarted,
  once,
  readHookInput,
  removePending,
  repoRoot,
  resolveTicket,
  runHook,
  startedKeys,
} from './lib.mjs';
import { jiraFromEnv, moveStatus } from './jira.mjs';
import { RETRY, aboutMove, retryPending } from './moves.mjs';

const DEADLINE_MS = 6_500;
const NEW_BRANCH = /\bgit\b.*\b(?:checkout\s+-[bB]|switch\s+(?:-c|--create))\s/;
const MAY_MERGE = /\b(?:git\b.*\bpush|gh\s+pr\s+merge|glab\s+mr\s+merge)\b/;
const NO_ENV = "[jira-sync] JIRA_URL and a token (JIRA_AUTOMATION_TOKEN or JIRA_PERSONAL_TOKEN) aren't set, so ticket status can't move by itself (README → Jira sync).";

/** Bash results arrive as { stdout, stderr }; git push reports the updated refs on stderr. */
function responseText(response) {
  if (typeof response === 'string') return response;
  const parts = [response?.stdout, response?.stderr, response?.output].filter((p) => typeof p === 'string' && p);
  return parts.length ? parts.join('\n') : JSON.stringify(response ?? '');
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
  const client = jiraFromEnv(process.env, { deadline: Date.now() + DEADLINE_MS });
  const lines = [];
  const warnOnce = (r, line) => {
    if (line && (!RETRY.has(r.reason) || once(sid, `warn:${r.reason}`))) lines.push(line);
  };

  // Resolved moves this repository still owes (a merge pushed while Jira was down).
  if (client) lines.push(...(await retryPending(root, client)));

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
      const { fromBranches, fromSubjects, otherPr } = mergeFindings({
        command,
        output: responseText(input.tool_response),
        root,
        project: cfg.project,
        branch,
        branchKey: ticket?.key ?? null,
        base: baseBranch(root, cfg),
      });
      const started = new Set(startedKeys(sid));
      const own = [...fromBranches, ...fromSubjects.filter((k) => started.has(k))];
      const others = fromSubjects.filter((k) => !started.has(k));
      for (const key of own) {
        if (!client) {
          lines.push(`[jira-sync] ${key} was merged and pushed, but JIRA_URL and a token (JIRA_AUTOMATION_TOKEN or JIRA_PERSONAL_TOKEN) aren't set, so it can't move to Resolved by itself (README → Jira sync).`);
          continue;
        }
        // Owed before asking, so a hook cut short still leaves it for the next one.
        addPending(root, key);
        const r = await moveStatus(client, key, 'Resolved');
        if (!RETRY.has(r.reason)) removePending(root, key);
        // A Resolve that didn't happen is always said, by key: it is the last chance in this turn.
        const line = aboutMove(key, 'Resolved', r);
        if (line) lines.push(line);
        if (r.moved && cfg.comments === 'ask') {
          lines.push(`[jira-sync] This repo allows a comment on ${key} with the person's yes: offer a short draft (first person, one to three plain sentences on what changed and what it means now) and post it only if they say yes.`);
        }
      }
      if (others.length) {
        const many = others.length > 1;
        lines.push(`[jira-sync] The pushed commits also name ${others.join(', ')}: not this branch's ticket, so ${many ? 'their status was' : 'its status was'} left. Ask the person before changing ${many ? 'them' : 'it'}.`);
      }
      if (otherPr) {
        lines.push(`[jira-sync] Pull request ${/^\d+$/.test(otherPr) ? `#${otherPr}` : otherPr} was merged; the command doesn't say which ticket it closes, so nothing moved.${ticket ? ` If it closes ${ticket.key}, ask the person before resolving it.` : ''}`);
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
