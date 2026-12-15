#!/usr/bin/env node
// SessionStart: tell Claude which Jira ticket this session's branch belongs to.
import { currentBranch, emit, isDisabled, loadConfig, readHookInput, repoRoot, resolveTicket, runHook } from './lib.mjs';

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
      `When you start changing files for it, use the jira-sync skill to move ${ticket.key} to In Progress if it isn't there yet. Don't comment on progress.`,
    );
  } else if (branch) {
    lines.push(
      `Branch "${branch}" has no Jira ticket linked.`,
      `Before changing files for real work, use the jira-sync skill to find the matching ticket or propose a new one (ask before creating it), then link it to this branch.`,
    );
  } else {
    lines.push('HEAD is detached, so no ticket can be worked out from the branch.');
  }
  lines.push(
    'Once a ticket\'s work is merged into the default branch and pushed, it moves to Resolved with one short first-person comment.',
    'Skip Jira for questions and read-only work. JIRA_SYNC=off turns these reminders off for a session.',
  );
  say(lines.join('\n'));
});
