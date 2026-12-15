// What the hooks say about a status move, and the retry of Resolved moves still owed. Shared by
// post-tool-use.mjs and session-start.mjs.
import { readPending, removePending } from './lib.mjs';
import { moveStatus } from './jira.mjs';

/** Outcomes worth trying again: Jira didn't answer, or refused the token. */
export const RETRY = new Set(['unreachable', 'unauthorized']);

/** One line about a status move, or null when there is nothing to say. */
export function aboutMove(key, target, r) {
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
      return `[jira-sync] ${key}'s move to Resolved needs a resolution with no default and nothing like "Done", so it was left as it is. Tell the person.`;
    case 'no-such-issue':
      return `[jira-sync] ${key} isn't in Jira (or the token can't see it), so its status wasn't moved.`;
    case 'unauthorized':
      return `[jira-sync] Jira refused the token (check JIRA_AUTOMATION_TOKEN or JIRA_PERSONAL_TOKEN), so ${key} wasn't moved to ${target}; it will try again.`;
    default:
      return `[jira-sync] Jira couldn't be reached (${r.error ?? 'no answer'}), so ${key} wasn't moved to ${target}; it will try again.`;
  }
}

/**
 * Retry every Resolved move this repository still owes. A key leaves the list once Jira gave any
 * answer other than "unreachable" / "token refused". Returns the lines worth telling Claude:
 * each outcome, and, when `sayStillOwed`, the keys still waiting.
 */
export async function retryPending(root, client, { sayStillOwed = false } = {}) {
  const lines = [];
  const still = [];
  for (const key of readPending(root)) {
    const r = await moveStatus(client, key, 'Resolved');
    if (RETRY.has(r.reason)) {
      still.push(key);
      continue;
    }
    removePending(root, key);
    const line = aboutMove(key, 'Resolved', r);
    if (line) lines.push(line.replace(`] ${key} `, `] ${key} (merged and pushed earlier) `));
  }
  if (sayStillOwed && still.length) {
    lines.push(`[jira-sync] ${still.join(', ')} ${still.length > 1 ? 'were' : 'was'} merged and pushed earlier but ${still.length > 1 ? "aren't" : "isn't"} Resolved yet: Jira still can't be reached. It will try again.`);
  }
  return lines;
}
