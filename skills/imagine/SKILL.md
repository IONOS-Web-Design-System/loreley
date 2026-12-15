---
name: imagine
description: >
  Interactively formulate a UDS visual-asset brief (a photo, an illustration or an animation)
  and, with the person's yes, submit it to the Agen pipeline (uds-moderator), wait for it, and
  show the result. Use when the user runs /loreley:imagine, or asks to create, generate or
  request an image, illustration or animation asset for an IONOS Group brand.
argument-hint: "[what the asset should show, and where it will live]"
allowed-tools: ["Read", "Bash", "Write"]
---

# imagine

Help a person get a visual asset (a photo, an illustration or an animation) from the UDS pipeline.
The uds-moderator's planner does the prompt engineering. Your job is to find out where the asset
will live, collect the words, keep them as the person wrote them, and submit.

## Arguments

- `$ARGUMENTS`: what the person wants, in free text. If empty, ask what they want to create and
  where it will live.
- Or a finished brief JSON handed off from another session (`submit this imagine brief: {…}`):
  skip the interview, show it back in one line, and go to **Submit**.

## Steps

1. **Read `../uds-asset-moderator/rules/human-interactive.md`, from this skill's folder** (the plugin's
   `skills/uds-asset-moderator/rules/human-interactive.md`). It is the
   whole interview: destination → canvas and module, the brief shape for each kind of asset, and
   the payload fields. Read nothing else: the planner reads the brand, layout and image rules
   itself.
2. **Restate the request in one sentence, then ask one short batch** with only what the request
   leaves open. Offer defaults the person can accept in one word: where the asset lives (→ canvas
   and module), the copy shown beside it (for any illustration; a photo's subject otherwise), still
   or animated when the destination leaves it open, brand (`ionos`) and market (`de`).
3. **Assemble the payload** (human-interactive.md §3) and pick a kebab-case `requestId` of at most
   56 characters from the subject.
4. **Show it back** (§4) and let the person change anything.
5. **Offer to submit. Never submit without a yes.**

## Submit

`scripts/imagine.mjs` at the plugin's root (two folders up from this skill's folder) makes every
moderator call and prints JSON. Locate it once per session:

```bash
P="${CLAUDE_PLUGIN_ROOT:-}"
[ -f "$P/scripts/imagine.mjs" ] || P=$(find "$HOME/.claude/plugins/cache" -mindepth 3 -maxdepth 3 -type d -path '*/loreley/*' 2>/dev/null | sort -V | tail -1)
[ -f "$P/scripts/imagine.mjs" ] || P=$(git rev-parse --show-toplevel 2>/dev/null)
IM="$P/scripts/imagine.mjs"
```

1. **Reachable?** `node "$IM" health` (once per session). On a non-zero exit, go to
   **Offline hand-off**.
2. **Submit.** Write the payload to a temp file, then
   `node "$IM" submit <file> --id <requestId>`. It wraps the payload in the moderator's envelope
   and prints `{requestId, status}`.
   - Exit 3: no key. See **The moderator key**.
   - Exit 2 with `issues`: the moderator rejected a field. Each issue names the field. Fix it,
     show the corrected JSON, and submit again.
3. **Wait.** Run `node "$IM" wait <requestId>` in the background (`run_in_background: true`) and
   tell the person: *"`<requestId>` is generating. It usually takes 3–10 minutes; I'll show it
   when it's done."* When it finishes, it prints `{status, warnings, files[]}` with the downloaded
   files.
4. **Show the result.** For each file, by its `kind`:
   - `image`: show it inline, `![<key>](<path>)`;
   - `animated-svg`: link it, `[<key>: animation](<path>)`, and say it plays in any browser;
   - `video`: link it, `[<key>: video](<path>)`.

   On `error`, show the `error` field. Mention the `warnings` only if the person asks.

### The moderator key

`imagine.mjs` reads `MODERATOR_TOKEN` and `MODERATOR_BASE` from the environment, which Claude Code
fills from the `env` block of `~/.claude/settings.json`. With no `MODERATOR_BASE` it uses the
public cloud moderator, reachable from any network. The key is never printed and never goes in
this skill. A local dev stack: set `MODERATOR_BASE=http://localhost:8082` and `MODERATOR_TOKEN` to the
stack's own key, and add `--rewrite http://pipeline-agent-svc:8080=http://localhost:8080` to `wait`.

With no key (exit 3), ask the person for the key an operator gave them, then store it:
`MODERATOR_TOKEN="<key>" node "$P/scripts/set-moderator-token.mjs"`. Pass the same key inline
for this run (`MODERATOR_TOKEN="<key>" node "$IM" submit …`). A new session finds it by itself.

### Offline hand-off

When the moderator is unreachable from this session, the brief is still done. Say so plainly,
print the payload plus its `requestId` as one copy-paste ```json block, and tell the person: in a
Claude Code session that can reach the moderator (the desktop app or the CLI), run `/loreley:imagine` and
paste it. Show `curl` only if they ask to run it in a terminal themselves (see **Raw API**).

If the person declines to submit, print the same block for them to keep.

## After the result

Offer only the options that apply, with their cost:

- **Illustration or animation** (re-rendering reuses the composition: fast, no new generation):
  1. **Other languages:** the same animation with translated copy.
     `node "$IM" rerender <requestId> --variant <key> --markets en,fr`, then
     `node "$IM" wait <renderId>`. Use the original `requestId` and the variant key (e.g. `v1`).
  2. **Another format:** add `--format mp4|webm|gif|png` to the same call.
- **Photo:** there is no re-render. Another market is a new photo with a different person, not a
  translation. Say so before regenerating.
- **Change something:** edit the brief, pick a NEW `requestId`, and submit again. It is a full
  generation: minutes, and a new result rather than a copy.

## Raw API

Only for a session without Node, or a person who wants to run it in a terminal. Every call sends
`Authorization: Bearer $MODERATOR_TOKEN`. The cloud base is
`https://uds-moderator.213-165-77-120.sslip.io`.

- `POST /create` with `{"requestId": "<id>", "payload": <the payload>, "callbackUrl": "https://n8nwh.ionos.org/webhook/mock-callback"}`
  → `202 {"requestId", "status": "accepted"}`; `400 {"error": "validation_failed", "issues": […]}`.
- `GET /jobs/<id>` every 15 s until `status` is `done`, `partial` or `error`. The `outputs` maps
  (`images`, `videos`) hold public download URLs.
- `POST /rerender` with `{"requestId", "variant", "markets"?, "format"?}` → `202 {"renderId"}`,
  then poll `GET /jobs/<renderId>`.
