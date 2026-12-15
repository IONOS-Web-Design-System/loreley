#!/usr/bin/env node
// Stop: the one thing the other hooks can't do. Status moves happen in post-tool-use.mjs by
// themselves; a branch with changes but no ticket needs words, so this asks Claude, once per
// session, to find the matching ticket or draft one, and to link or create it only after the
// person says yes. It never blocks twice in a row (stop_hook_active) or twice in a session.
import {
  changesRepo,
  currentBranch,
  emit,
  isDisabled,
  loadConfig,
  once,
  readHookInput,
  readToolUses,
  repoRoot,
  resolveTicket,
  runHook,
} from './lib.mjs';

await runHook(async () => {
  const input = await readHookInput();
  if (isDisabled() || input.stop_hook_active) return;
  const root = repoRoot(input.cwd || process.cwd());
  if (!root) return;
  const cfg = loadConfig(root);
  if (!cfg || cfg.error) return;

  const branch = currentBranch(root);
  if (resolveTicket(root, branch, cfg.project)) return;
  const uses = readToolUses(input.transcript_path);
  if (!uses.some((u) => changesRepo(u, root))) return;
  if (uses.some((u) => /jira_[a-z_]+$/.test(u.name))) return;
  if (!once(input.session_id, 'stop:no-ticket')) return;

  emit({
    decision: 'block',
    reason: `[jira-sync] You changed files in this Jira-linked repo, but branch "${branch ?? 'detached HEAD'}" has no ticket. Use the jira-sync skill: find the matching open ticket or draft a new one, show it to the person, and link or create it only after they say yes. If the change is too small for a ticket, or the person said to skip Jira, say so in one line and finish.`,
  });
});
