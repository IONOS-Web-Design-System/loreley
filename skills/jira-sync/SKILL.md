---
name: jira-sync
description: >
  Keep the Jira ticket's status in step with Claude Code work in any repo that has a
  .jira-sync.json file at its root: In Progress when work starts, Resolved with one short
  comment once the work is merged into the default branch and pushed. Use when a "[jira-sync]"
  hook message asks for a status change, or when the user asks to find, create, link, start
  or close the ticket for the current work. Triggers on: "jira", "ticket", "UDS-123", "which
  ticket is this", "link this to jira", "close the ticket", "/loreley-agen:jira-sync".
argument-hint: "[status | link <KEY> | start [KEY] | done | new]"
---

# jira-sync

Keeps one Jira ticket's **status** in step with the coding work on one branch. Two moves, and
nothing in between:

1. **Work starts** → the ticket goes to **In Progress**. No comment.
2. **Work is merged into the default branch and pushed** → the ticket goes to **Resolved**
   with one short comment.

No progress comments, no commit or PR updates, no review statuses. The hooks decide **when**;
this skill does the Jira calls.


## Arguments (`/loreley-agen:jira-sync`)

- `$ARGUMENTS` — one of:
  - *(empty)* or `status` — show the ticket for this branch: key, summary, status, component, epic
  - `link <KEY>` — link this branch to a ticket (`git config branch.<branch>.jira <KEY>`), then show it
  - `start [KEY]` — link if a key is given, then move the ticket to In Progress (no comment)
  - `done` — check the work is merged into the default branch and pushed, then move the ticket to Resolved with one short first-person comment
  - `new` — draft a new ticket for the current work, following the conventions, and ask before creating it

### Doing it

1. Read `.jira-sync.json` at the repo root. If it's missing, say this repo isn't linked to Jira,
   show the example config from the `jira-sync` skill, and stop.
2. Work out the branch's ticket: a key in the branch name, else `git config --get branch.<branch>.jira`.
3. Do the step that matches the argument, following its rules on
   what needs the user's confirmation. For `done`, if `git branch -r --contains HEAD` doesn't
   list the default branch on the remote, say the work isn't merged and pushed yet and stop.
4. Finish with one line: the ticket key and its status now.

## How the pieces fit

| Piece | What it does |
|---|---|
| `.jira-sync.json` (repo root) | Opts a repo in and names its Jira project, component and default epic. No file, no Jira. |
| SessionStart hook | Tells you the ticket for the current branch, or that none is linked. |
| PostToolUse hook | After `git checkout -b` / `git switch -c`: the new branch's ticket. After a push that moved the default branch, or `gh pr merge` / `glab mr merge`: the tickets that just got merged. |
| Stop hook | Stops you finishing a turn (once) when files changed but the ticket's status wasn't checked yet, or when merged-and-pushed work's ticket isn't resolved yet. |
| This skill | Every Jira read and write, following `references/conventions.md`. |

**Ticket for a branch**, in this order: a key in the branch name (`UDS-267-rename-to-loreley`,
`feat/UDS-267-x`), then `git config branch.<branch>.jira UDS-267`. Name new branches
`<KEY>-short-slug`. For an existing branch whose name you shouldn't change, link it with
`git config branch.<branch>.jira <KEY>`.

**Merged and pushed** is read from git, not guessed: the push output shows the default branch
moving, and the pushed commits carry the key in a subject line (merge commit, squash commit with
the PR title) or a ticket branch became merged by that push. A key only in a commit body
(`Refs: UDS-12`) marks partial work and doesn't count.

## Jira tools

Use the Jira MCP tools (the `mcp-atlassian` server). Their names end in `jira_search`,
`jira_get_issue`, `jira_get_transitions`, `jira_transition_issue`, `jira_add_comment`,
`jira_create_issue`.

- None of them in this session → say once that the Jira MCP server isn't set up in Claude Code
  (README → "Jira sync" has the setup), carry on with the coding work, and don't retry.
- A Jira call fails twice → tell the user what failed, carry on, and don't loop. A 401 means the
  token in the Jira MCP server config has expired.

## The steps

### 1. Work starts → In Progress

When you begin changing files for the branch's ticket:

1. `jira_get_issue` the ticket: summary, status, components. Treat its acceptance criteria as
   the definition of done.
2. Status still before work (Open, Reopened, Waiting, Preparing, Selected) → `jira_get_transitions`,
   pick the one named "In Progress", transition. Already In Progress or later → leave it.
3. **No comment.**
4. The ticket clearly doesn't match the request (other component, much bigger scope, already
   resolved) → point it out to the user before you go on.

### 1b. No ticket linked yet

1. Search open tickets in the repo's component, using words from the task:
   `project = <project> AND component = "<component>" AND statusCategory != Done AND text ~ "<words>"`
2. One fits → show it (key and summary), ask the user to confirm, then link the branch.
3. None fits → draft a ticket from `references/conventions.md`: issue type, the repo's
   component, Epic Link (the config's `epic` unless a better epic fits), description from the
   matching template with **TBD** for anything unknown. Show the draft and **ask before
   creating it**. With `"autoCreate": "never"` in the config, only propose it.
4. Skip all of this for questions, read-only exploration, or a small change the user doesn't
   want tracked. Say so in one line if a hook asked.

### 2. During the work

Nothing goes to Jira. Commits, pull requests and reviews don't change the ticket. Comment only
if the user asks you to.

### 3. Merged into the default branch and pushed → Resolved

1. `jira_get_transitions`, pick the one named "Resolved" (the UDS board counts Resolved, Closed
   and Rejected as done), transition.
2. Post **one** comment in the style below.
3. Ask the user first, instead of resolving, when the merge clearly covers only part of the
   ticket (acceptance criteria plainly not met, or the user said more work follows).

## The resolve comment

The comment is posted under the user's own Jira account, so write it as them:

- **First person singular**, past tense, natural tone: "I renamed …", not "Claude renamed …" or
  "The plugin was renamed …".
- **One to three sentences**, conclusive: what was done and what it means now. Mention a
  leftover only if someone needs to act on it.
- **No** headings, lists, checkboxes, branch names, commit hashes or tool talk.

Examples:

> I renamed the plugin to loreley and merged it into main. Existing users switch with the steps in the README.

> I added the Svelte setup rule to uds-project-setup. A fresh Svelte project now renders UDS web components with the right brand theme.

> I fixed the stale catalog URLs in the moderator. Generated assets pick up new Figma art again after each sync.

To check what Jira stored, read the raw text with `jira_search` (fields `comment` or
`description`); the Markdown view from `jira_get_issue` drops some formatting.

## Ask first / just do it

| Ask the user first | Do without asking |
|---|---|
| Creating a ticket or epic | Moving the branch's ticket to In Progress |
| Resolving a ticket the merge covers only partly | Resolving the ticket with one comment once its work is merged and pushed |
| Any other status (In Review, Closed, Rejected, …) | Linking a branch with `git config branch.<b>.jira` |
| Changing assignee, component, Epic Link, priority, description | |
| Anything on a ticket other than the branch's own or the merged ones | |

Never put secrets, tokens, customer data or internal hostnames in Jira.

## `.jira-sync.json`

```json
{
  "project": "UDS",
  "component": "Loreley",
  "epic": "UDS-273",
  "autoCreate": "confirm",
  "enforce": "block"
}
```

| Field | Required | Meaning |
|---|---|---|
| `project` | yes | Jira project key. |
| `component` | no | Component for new tickets and for searches. One per repo. |
| `epic` | no | Default Epic Link for new tickets when no better epic fits. |
| `autoCreate` | no | `confirm` (default): draft, ask, then create. `never`: only propose. |
| `enforce` | no | `block` (default): the Stop hook makes you do the status move. `remind`: it only warns the user. `off`: no Stop check. |

`JIRA_SYNC=off` in the environment turns every hook off for that session.
