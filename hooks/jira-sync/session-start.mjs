#!/usr/bin/env node
// SessionStart: tell Claude which Jira ticket this session's branch belongs to.
import { baseBranch, currentBranch, emit, isDisabled, loadConfig, readHookInput, repoRoot, resolveTicket, runHook } from './lib.mjs';
import { jiraFromEnv } from './jira.mjs';
import { retryPending } from './moves.mjs';

// Well inside the hook's timeout, so a slow Jira can't hold up the session's start.
const DEADLINE_MS = 6_500;

await runHook(async () => {
  const input = await readHookInput();
  if (isDisabled()) return;
  const root = repoRoot(input.cwd || process.cwd());
  if (!root) return;
  const cfg = loadConfig(root);
  if (!cfg) return;

  const say = (text) =>
    emit({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } });

  if (cfg.error) {
    say(`[jira-sync] ${cfg.error} Jira sync is paused in this repo until the file is fixed.`);
    return;
  }

  const branch = currentBranch(root);
  const ticket = resolveTicket(root, branch, cfg.project);
  const scope = [
    `Jira project ${cfg.project}`,
    cfg.component && `component "${cfg.component}"`,
    cfg.epic && `default epic ${cfg.epic}`,
  ]
    .filter(Boolean)
    .join(', ');

  const lines = [`[jira-sync] This repo is linked to ${scope}.`];
  if (ticket) {
    lines.push(
      `Branch "${branch}" belongs to ${ticket.key} (from the ${ticket.source}).`,
      `Its status moves by itself: to In Progress at your first change, to Resolved once the work is merged into ${baseBranch(root, cfg)} and pushed. Don't move it yourself.`,
    );
  } else if (branch) {
    lines.push(
      `Branch "${branch}" has no Jira ticket linked.`,
      'Before real work, use the jira-sync skill to find the matching open ticket or draft a new one; link or create it only after the person says yes.',
    );
  } else {
    lines.push('HEAD is detached, so no ticket can be worked out from the branch.');
  }
  lines.push(
    "Creating or editing a ticket always means showing the person a draft first and waiting for their yes.",
    cfg.comments === 'ask'
      ? "A comment only with the person's yes on a draft: first person, one to three plain sentences."
      : 'No comments on tickets.',
    'Skip Jira for questions and read-only work. JIRA_SYNC=off turns these hooks off for a session.',
  );
  // Resolved moves this repository still owes from an earlier session.
  const client = jiraFromEnv(process.env, { deadline: Date.now() + DEADLINE_MS });
  if (client) lines.push(...(await retryPending(root, client, { sayStillOwed: true })));
  say(lines.join('\n'));
});
