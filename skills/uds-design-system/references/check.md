# Check: audit an organization's UDS design system

Read-only, except for recording fonts. Nothing is downloaded: the audit compares checksums.

1. **Find the system**: the Design System artifact holding `project/uds-release.json`. If there is none, the system was not set up from a release (or there is no UDS system): say so, and offer `setup` with a release ZIP.
2. **Read the record** (`project/uds-release.json`) and save the artifact's `list_files` output as JSON.
3. **Audit.** Run `node <skill>/scripts/audit-system.mjs --record <record> --live <list.json>`.
4. **Record fonts.** If the fonts present differ from the last history entry's count (fonts were added or removed on the page), write a new record with `release-record.mjs --action fonts --previous <record> --live <list.json>`, send it at `project/uds-release.json`, then write the index's `lastChange` (read right before, keep every key) with `via` "UDS fonts".
5. **Shadows.** If `components/bundle.css` changed on the page, read it and run `check-shadows.mjs` on it.

## Tell the person, in plain words

- The installed UDS version, its release date, and when and by whom it was last set up or updated.
- Whether the system still matches the release. If not, which pages changed since and which files are missing. Changes are allowed; this is so they know, and so an update can ask about them.
- The fonts: how many of the expected ones are present, the missing ones as `SKILL.md` 3c lists them, and any added font that is not the UDS team's file (it may be a different version or cut of the font).
- If they have a newer release, that `/design-system update <zip>` installs it.
