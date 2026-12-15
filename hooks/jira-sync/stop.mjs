#!/usr/bin/env node
// Stop: before Claude finishes a turn, make sure the ticket's status matches the work.
//
// Only two status moves, no progress comments. Blocks once per stop (stop_hook_active) when:
//   A. files in this repo changed this session and the branch's ticket hasn't been checked yet,
//      so it can be moved to In Progress (or the branch has no ticket at all);
//   B. work was merged into the default branch and pushed, and its ticket wasn't moved since,
//      so it can be moved to Resolved with one short comment.
import {
  changesRepo,
  currentBranch,
  emit,
  isDisabled,
  loadConfig,
  mergedKeys,
  readHookInput,
  readToolUses,
  repoRoot,
  resolveTicket,
  runHook,
  touchesTicket,
  transitionsTicket,
} from './lib.mjs';

await runHook(async () => {
  const input = await readHookInput();
  if (isDisabled() || input.stop_hook_active) return;
  const root = repoRoot(input.cwd || process.cwd());
  if (!root) return;
  const cfg = loadConfig(root);
  if (!cfg || cfg.error || cfg.enforce === 'off') return;

  const uses = readToolUses(input.transcript_path);
  if (!uses.length) return;
  const branch = currentBranch(root);
  const key = resolveTicket(root, branch, cfg.project)?.key ?? null;

  // B. merged and pushed, not yet resolved
  const toResolve = new Set();
  uses.forEach((use, i) => {
    if (use.name !== 'Bash') return;
    const keys = mergedKeys({
      command: String(use.input.command ?? ''),
      output: use.result,
      root,
      project: cfg.project,
      branchKey: key,
    });
    for (const k of keys) if (!uses.slice(i + 1).some((later) => transitionsTicket(later, k))) toResolve.add(k);
  });

  let reason = null;
  if (toResolve.size) {
    const list = [...toResolve].join(', ');
    reason = `[jira-sync] ${list} ${toResolve.size > 1 ? 'were' : 'was'} merged into the default branch and pushed. Use the jira-sync skill to move ${toResolve.size > 1 ? 'each' : 'it'} to Resolved with one short first-person comment on what was done. Then finish your reply.`;
  } else if (uses.some((u) => changesRepo(u, root))) {
    // A. work started, status not checked yet
    if (key && !uses.some((u) => touchesTicket(u, key))) {
      reason = `[jira-sync] You changed files for ${key}. Use the jira-sync skill to move ${key} to In Progress if it isn't there yet (no comment), then finish your reply.`;
    } else if (!key && !uses.some((u) => /jira_[a-z_]+$/.test(u.name))) {
      reason = `[jira-sync] You changed files in this Jira-linked repo, but branch "${branch ?? 'detached HEAD'}" has no ticket. Use the jira-sync skill to find the matching ticket or propose one (ask before creating it) and link it to the branch. If the change is too small for a ticket, or the user said to skip Jira, say so in one line and finish.`;
    }
  }
  if (!reason) return;

  if (cfg.enforce === 'remind') emit({ systemMessage: reason });
  emit({ decision: 'block', reason });
});
