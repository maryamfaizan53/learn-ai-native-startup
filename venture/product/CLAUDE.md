# Ledger Desk product: instructions for Claude Code or Codex

Read `venture/CLAUDE.md` first: its rules apply here too.

## Foundation (founder's choice, step 16, 12 December 2026)
Pi Durable in Cloudflare Durable Objects, one object per conversation. See `venture/docs/foundation-memo.md`.

## Pinned versions: never upgrade without the founder's yes and a dev-branch test
- `agents` 0.35.x (0.35.1 installed)
- `@earendil-works/pi-durable` 1.8.x and `@earendil-works/pi-ai` 1.8.x (pinned to 1.8 in package.json; 1.9 and 1.10 exist)
- Pi 1.8's SQLite storage migrates its schema on open, one way: never move a worker that has stored conversations to another Pi version, except on a Neon `dev` branch and a dev Worker first.

## Before using any Pi Durable or `agents` API
Read the installed docs first: `node_modules/@earendil-works/pi-durable/README.md` and `node_modules/@earendil-works/pi-ai/README.md`. Pi Durable is experimental and changes in minor releases; don't write its API from memory.

## Rules for this code
- Tests first, seen failing; no API key in any test (use the faux provider or a recorded model).
- Tools are read-only unless the founder approves a write tool; a write tool needs an idempotency key saved before the outside call.
- The company comes from the signed-in session the host passes in, never from tool input, a message or the model.
- Made-up records only until the pilot's consent and tenant walls are in place.
- Neon project `ledger-desk` has `production` and `dev` branches; work on `dev`.
