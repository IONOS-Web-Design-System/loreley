---
name: jira-sync
description: >
  The Jira side of Claude Code work in any repo with a .jira-sync.json at its root. The hooks
  move the branch's ticket by themselves (In Progress at the first change, Resolved once the
  work is merged into the base branch and pushed); this skill finds, links and drafts
  tickets, and drafts edits and comments, always showing the person a draft first. Use when a
  "[jira-sync]" hook message asks for it, or when the user asks to find, create, link, start or
  close the ticket for the current work. Triggers on: "jira", "ticket", "UDS-123", "which
  ticket is this", "link this to jira", "close the ticket", "/loreley-agen:jira-sync".
argument-hint: "[status | link <KEY> | start [KEY] | done | new]"
---

# jira-sync

One Jira ticket per branch, and two status moves the hooks make by themselves:

1. **Work starts** (the first change in the repo for the branch's ticket) → **In Progress**.
2. **The work is merged into the base branch and pushed** → **Resolved**. The base branch is `.jira-sync.json`'s `baseBranch`, else the repo's default branch.

They move only the branch's own ticket, only when it is assigned to the person or unassigned,
and only through a transition Jira offers directly. Everything that needs words is yours, and
**every write waits for the person's yes on a draft**: creating a ticket, changing anything in
one, and any comment.

## Arguments (`/loreley-agen:jira-sync`)

- `$ARGUMENTS`, one of:
  - *(empty)* or `status`: show the ticket for this branch (key, summary, status, component, epic).
  - `link <KEY>`: link this branch to a ticket (`git config branch.<branch>.jira <KEY>`), then
    show it. The hooks move it from the next change on.
  - `start [KEY]`: link if a key is given, then say what the hooks will do. If the person wants
    it moved now, show the move and make it after their yes.
  - `done`: check the work is merged into the base branch and pushed
    (`git branch -r --contains HEAD` lists the remote base branch); if a hook didn't resolve
    the ticket (its line says why), tell the person and resolve it only after their yes.
  - `new`: draft a new ticket for the current work (`references/conventions.md`), show it, and
    create it only after the person's yes.

First read `.jira-sync.json` at the repo root; without it, say this repo isn't linked to Jira,
show the example below, and stop. Finish with one line: the ticket key and its status now.

## How the pieces fit

| Piece | What it does |
|---|---|
| `.jira-sync.json` (repo root) | Opts a repo in: Jira project, component, default epic, comments. No file, no Jira. |
| SessionStart hook | Tells you the branch's ticket (or that none is linked) and these rules. |
| PostToolUse hook | Moves the ticket to In Progress at the first change and to Resolved after a merge-and-push, by itself, through Jira's REST API (`JIRA_URL`, `JIRA_AUTOMATION_TOKEN`, else `JIRA_PERSONAL_TOKEN`). Says in one line when it didn't, and why. Names a new branch's ticket. |
| Stop hook | Once per session, when files changed on a branch with no ticket: asks you to find or draft one. |
| This skill | Every Jira read, and every write after the person's yes, through the Jira MCP tools. |

**Ticket for a branch**, in this order: a key in the branch name (`UDS-267-rename-to-loreley`,
`feat/UDS-267-x`), then `git config branch.<branch>.jira UDS-267`. Name new branches
`<KEY>-short-slug`.

**Merged and pushed** is read from git: the push moves the base branch, and the ticket's
branch became merged by it (or the key is in a pushed subject line of work this session
started). A key only in a commit body (`Refs: UDS-12`) marks partial work and moves nothing.

## When a hook line asks for you

| The line says | You |
|---|---|
| Assigned to someone else | Tell the person. Move or resolve it only after their yes. |
| No direct move to In Progress / Resolved from its status (Waiting, In Review, …) | Tell the person what the status is; take another transition only after their yes. |
| Needs a resolution with no default and nothing like "Done" ("Done", "Fixed", "Done/Fixed") | Ask which resolution, then resolve after their yes. |
| The pushed commits also name another ticket | Leave it unless the person says otherwise. |
| Jira couldn't be reached, or refused the token | Say it once; the hook retries. A refused token means it expired: make a new one in Jira (profile → Personal Access Tokens). |
| JIRA_URL and a token (`JIRA_AUTOMATION_TOKEN` or `JIRA_PERSONAL_TOKEN`) aren't set | Point the person at the README's Jira sync setup, once. |
| The branch has no ticket (Stop) | Section 1 below. |

## Jira tools

The Jira MCP tools (the `mcp-atlassian` server): names ending in `jira_search`, `jira_get_issue`,
`jira_get_transitions`, `jira_transition_issue`, `jira_create_issue`, `jira_update_issue`,
`jira_add_comment`.

- None of them in this session → say once that the Jira MCP server isn't set up (README →
  "Jira sync"), carry on with the coding work, and don't retry.
- A call fails twice → tell the person what failed and carry on. A 401 means the token in the
  MCP server's config has expired.

## 1. No ticket linked yet

1. Search open tickets in the repo's component, with words from the task:
   `project = <project> AND component = "<component>" AND statusCategory != Done AND text ~ "<words>"`
2. One fits → show it (key and summary) and link the branch after the person's yes.
3. None fits → draft one from `references/conventions.md`: issue type, the repo's component,
   Epic Link (the config's `epic` unless a better epic fits), description from the matching
   template with **TBD** for anything unknown. Show the draft; create it only after their yes.
4. Skip all of this for questions, read-only work, or a change the person doesn't want tracked.
   Say so in one line.

## 2. During the work

Nothing goes to Jira. Commits, pull requests and reviews don't change the ticket.

## 3. Comments

None by default. In a repo with `"comments": "ask"`, the hook tells you when the ticket was
resolved: offer one comment as a draft, and post it only after the person's yes. A comment the
person asks for themselves follows the same rules.

The comment is posted under the person's own Jira account, so write it as them:

- **First person singular**, past tense, the way they'd say it: "I renamed …", never
  "Claude renamed …" or "The plugin was renamed …".
- **One to three plain sentences**: what changed and what it means now. Mention a leftover only
  if someone needs to act on it.
- **No** headings, lists, checkboxes, branch names, commit hashes or tool talk, and none of the
  usual machine tells: no "successfully", no "comprehensive", no summary of a summary.

> I renamed the plugin to loreley and merged it into main. Existing users switch with the steps in the README.

> I fixed the stale catalog URLs in the moderator. Generated assets pick up new Figma art again after each sync.

To check what Jira stored, read the raw text with `jira_search` (field `comment`); the Markdown
view from `jira_get_issue` drops some formatting.

## What waits for the person, and what doesn't

| Always a draft first, then the person's yes | Automatic (the hooks) |
|---|---|
| Creating a ticket or epic | The branch's ticket to In Progress at the first change |
| Changing a ticket's summary, description, assignee, component, Epic Link, priority or links | The branch's ticket to Resolved after its merge-and-push |
| Any comment | |
| Any other status move, or one the hook left | |
| Anything on a ticket other than the branch's own | |
| Linking the branch to a ticket you found | |

Never put secrets, tokens, customer data or internal hostnames in Jira.

## `.jira-sync.json`

```json
{
  "project": "UDS",
  "component": "Loreley",
  "epic": "UDS-273"
}
```

| Field | Required | Meaning |
|---|---|---|
| `project` | yes | Jira project key. |
| `component` | no | Component for new tickets and for searches. One per repo. |
| `epic` | no | Default Epic Link for new tickets when no better epic fits. |
| `comments` | no | `off` (default): no comments. `ask`: after Resolved, offer one comment as a draft. |
| `baseBranch` | no | The branch work merges into, when it is not the repo's default (`develop` in git-flow). Tickets resolve when their work is pushed there. |

`JIRA_SYNC=off` in the environment turns every hook off for that session.
