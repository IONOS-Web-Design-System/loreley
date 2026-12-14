---
description: "Set up, update, check or release the UDS design system in your Claude organization (from a UDS release ZIP)"
argument-hint: "[setup|update|check|sync|release] [path/to/uds-design-system-<version>.zip]"
allowed-tools: ["Bash", "Read", "Write", "Glob", "Grep"]
---

# /design-system

Get the UDS design system into the user's Claude organization, so Claude designs, decks and prototypes use UDS, its usage rules and the IONOS and STRATO visual language. Works from a UDS release ZIP; no access to the UDS source is needed.

## Arguments

`$ARGUMENTS` — an optional mode, then an optional path to a release ZIP:

- `setup <zip>` — create the organization's UDS system from a release.
- `update <zip>` — bring an existing UDS system to a newer release.
- `check` — audit the system: installed version, changes made on the page, missing fonts.
- `sync` — UDS team only: refresh the team's system from the internal source.
- `release` — UDS team only: publish a release ZIP from the team's system.

With only a ZIP path, or nothing, pick the mode as the skill describes.

## Instructions

1. Read `skills/uds-design-system/SKILL.md` and `skills/uds-design-system/references/release-format.md`.
2. Check the prerequisite (SKILL.md section 1), pick the mode (section 2), and follow the reference it names.
3. Finish with the plain-language summary from SKILL.md section 4, including the fonts the organization still has to add.
