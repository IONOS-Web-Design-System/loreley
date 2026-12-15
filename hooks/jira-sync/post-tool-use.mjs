#!/usr/bin/env node
// PostToolUse (Bash): react to a new branch, or to work merged into the default branch and pushed.
import {
  currentBranch,
  emit,
  isDisabled,
  loadConfig,
  mergedKeys,
  readHookInput,
  repoRoot,
  resolveTicket,
  runHook,
} from './lib.mjs';

const NEW_BRANCH = /\bgit\b.*\b(?:checkout\s+-[bB]|switch\s+(?:-c|--create))\s/;
const MAY_MERGE = /\b(?:git\b.*\bpush|gh\s+pr\s+merge|glab\s+mr\s+merge)\b/;

/** Bash results arrive as { stdout, stderr }; git push reports the updated refs on stderr. */
function responseText(response) {
  if (typeof response === 'string') return response;
  const parts = [response?.stdout, response?.stderr, response?.output].filter((p) => typeof p === 'string' && p);
  return parts.length ? parts.join('\n') : JSON.stringify(response ?? '');
}

await runHook(async () => {
  const input = await readHookInput();
  if (isDisabled() || input.tool_name !== 'Bash') return;
  const command = String(input.tool_input?.command ?? '');
  const branchCreated = NEW_BRANCH.test(command);
  const mayMerge = MAY_MERGE.test(command);
  if (!branchCreated && !mayMerge) return;

  const root = repoRoot(input.cwd || process.cwd());
  if (!root) return;
  const cfg = loadConfig(root);
  if (!cfg || cfg.error) return;

  const branch = currentBranch(root);
  const ticket = resolveTicket(root, branch, cfg.project);
  const say = (text) =>
    emit({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: text } });

  if (mayMerge) {
    const keys = mergedKeys({
      command,
      output: responseText(input.tool_response),
      root,
      project: cfg.project,
      branchKey: ticket?.key ?? null,
    });
    if (keys.length) {
      const list = keys.join(', ');
      say(
        `[jira-sync] Merged into the default branch and pushed: ${list}. Use the jira-sync skill to move ${keys.length > 1 ? 'each' : 'it'} to Resolved with one short first-person comment on what was done.`,
      );
    }
    return;
  }

  if (branch) {
    say(
      ticket
        ? `[jira-sync] Branch "${branch}" belongs to ${ticket.key} (from the ${ticket.source}).`
        : `[jira-sync] New branch "${branch}" has no Jira ticket. If this is ticket work, use a name like ${cfg.project}-123-short-slug, or link it with: git config branch.${branch}.jira ${cfg.project}-123`,
    );
  }
});
