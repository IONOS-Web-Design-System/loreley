# Check: audit an organization's UDS design system

Read-only, except for recording fonts. Nothing is downloaded: the audit compares checksums.

1. **Find the system** as `SKILL.md` section 2 says. A release install goes on to step 2. The UDS team's reference system goes to "The reference system" below. With neither, there is no UDS system: say so, and offer `setup` with a release ZIP.
2. **Read the record** (`project/uds-release.json`) and save the system's file listing (`SKILL.md` 3e).
3. **Audit.** Run `node <skill>/scripts/audit-system.mjs --record <record> --live <listing>`.
4. **Record fonts.** If the fonts present differ from the last history entry's count (fonts were added or removed on the page), write a new record with `release-record.mjs --action fonts --previous <record> --live <listing>`, send it at `project/uds-release.json`, then write the index's `lastChange` (read right before, keep every key) with `via` "UDS fonts".
5. **Shadows.** If `components/bundle.css` changed on the page, read it and run `check-shadows.mjs` on it.

## The reference system

It has no record to compare with: it is the system releases are cut from, kept current by `sync`. Report instead:

- the source it was synced from and when: `tokens.json` `meta.repo`, `meta.ref` and `meta.synced`;
- the shadow check: read `components/bundle.css` and run `check-shadows.mjs` on it;
- the fonts: each `tokens.json` `type.fonts[].file` that is not in the file listing (`SKILL.md` 3e);
- anything that would stop a release (`references/uds-team.md`, release step 3), so the UDS team can clean it first.

## Tell the person, in plain words

- The installed UDS version, its release date, and when and by whom it was last set up or updated.
- Whether the system still matches the release. If not, which pages changed since and which files are missing. Changes are allowed; this is so they know, and so an update can ask about them.
- The fonts: how many of the expected ones are present, the missing ones as `SKILL.md` 3c lists them, and any added font that is not the UDS team's file (it may be a different version or cut of the font).
- If they have a newer release, that `/loreley:uds-design-system update <zip>` installs it.
