# UDS Jira conventions (for jira-sync)

The standard every new UDS ticket follows. The team's full version, with board admin notes,
lives in the "My JIRA management" project docs; keep both in step.

## Which repo belongs to which component

| Repo | Component |
|---|---|
| `loreley` (the Loreley plugins; formerly `uds-orchestrator`) | **Loreley** |
| `uds` | **Essential component** |
| `uds-moderator`, `agent-svc`, `agent-svc-ionos-large`, `image-svc`, `remotion-starter`, `dbam` | **Agen visual pipeline** |

Each repo's `.jira-sync.json` holds its component and default epic.

## Components: exactly one per ticket

| Component | Owns | Typical work |
|---|---|---|
| **Essential component** | The UDS design system | Figma design updates; new component requirements and designs; tokens, themes and brand integrations; the `uds` mono-repo (React and web components, Storybook, docs site, packages, releases/CI) |
| **Loreley** | The creative AI platform plugin `loreley` (formerly `uds-orchestrator`): all brands' style guides, the asset pipelines' rule sets, creative skills and commands for AI agents | New skills; ruleset and guideline updates, including brand and illustration rules; project-setup rules; tools and integrations for AI automation |
| **Agen visual pipeline** | Assets and the AI asset generation pipeline | Figma asset libraries (icons, logos, illustrations); the DBAM Figma plugin; Agen services (`uds-moderator`, `agent-svc`, `image-svc`, …), generation pipelines, the Agen dashboard |
| **Governance** | Process outside the three directions | Decision records, contribution and review process, intake requests (draft) |

Routing:
1. Children inherit: a Story, Task or Bug takes its Epic's component; a Sub-task its parent's.
   Work that belongs to another direction gets linked to an epic of that component instead.
2. An Epic sits under an Initiative of the same direction.
3. Boundary cases:
   - Asset *content* in Figma → Agen visual pipeline. The *code* that ships it in `uds` → Essential component.
   - A Claude skill or rule that *describes* UDS components or brands → Loreley. The component itself → Essential component.
   - An Agen feature that needs a new UDS atom: the atom → Essential component, the integration → Agen visual pipeline.
4. Still unclear → ask. Never leave the component empty.

## Hierarchy and fields

`Initiative → Epic → Story / Task / Bug / Feature / Improvement → Sub-task`

| Link | Field |
|---|---|
| Epic → Initiative | Parent Link `customfield_11201` |
| Story / Task / Bug → Epic | Epic Link `customfield_10002` |
| Epic name (required on Epics) | Epic Name `customfield_10004` |
| Component | `components` |

## Statuses

Open, Reopened → Waiting → Preparing → Selected → **In Progress** → **In Review** (also In Test,
Awaiting Feedback) → Resolved, Closed, Rejected. Look transitions up with `jira_get_transitions`;
their ids differ between workflows.

## Description templates

Fill in what's known; write **TBD** for gaps instead of inventing detail.

### Epic
```
## Summary
## Background / problem
## Objective
## Scope
- In:
- Out:
## Planned stories / deliverables
-
## Acceptance criteria (epic done when)
- [ ]
## Links
Figma: · Repo / PR: · Docs:
## Notes
```

### Story / Feature / Improvement
```
## User story
As a <role>, I want <capability>, so that <benefit>.
## Background
## Scope
-
## Acceptance criteria
- [ ]
## Design & references
Figma: · Storybook:
## Technical notes
## Out of scope
```

### Task
```
## Summary
## Context
## To do
- [ ]
## Done when
## References
```

### Bug
```
## Summary
## Environment
Package / version: · Brand: · Browser / Figma / platform:
## Steps to reproduce
1.
## Expected
## Actual
## Impact
## Evidence
## Suspected cause / notes
```

### Sub-task
```
## What
## Done when
```

### Extra section per component (Story, Task, Bug)
- **Essential component:** `## Affected`: brands, Figma file/node, `uds` package(s).
- **Loreley:** `## Affected`: skill(s), ruleset or tool, plugin version.
- **Agen visual pipeline:** `## Affected`: service(s), pipeline module, Figma library.

## Creating a ticket: checklist

1. Issue type and component.
2. Link: Epic → Initiative (Parent Link); child → Epic (Epic Link) of the same component. No
   fitting epic → say so and propose one; don't create it silently.
3. Description from the template, plus the component's `## Affected` section.
4. Epics: set Epic Name.
5. Tell the user the new key, its component and its parent.
