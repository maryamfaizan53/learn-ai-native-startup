# Ledger Desk against the five tests (step 51): draft

> Drafted by the co-founder from the code and tests. "Built and tested" means automated tests pass; "shown live" needs her screen recording.

| Test | Evidence | Status |
| --- | --- | --- |
| 1. Works where customers work (Claude and ChatGPT) | On staging, 17 Dec 2026 (founder's screenshots): **ChatGPT** signed in and ran all four checks: balances (Test Customer Rs 1,100), a new Rs 200 entry left pending and not posted, the day's dashboard widget, and no other shop's data. **Claude** ran balances, the day's list, the waiting entries and the other-shop refusal; confirming showed the old no-form error in a chat started before the fix, and the per-entry link (founder's "a") is deployed but not yet tried. `npm run connector-eval` not run | **Mostly passed**: both apps work; still to see: the confirm link opened, signed in and answered in Claude |
| 2. Works on its own | the WhatsApp worker with approvals by signed link (steps 18 to 20) | **Built and tested**; the pilot itself ran by hand |
| 3. One core | both faces call the same tools, door and database (`product/src/mcp/`, `product/src/channels/`) | **Built and tested** |
| 4. You own it | Cloudflare, Neon, GitHub on her accounts; model behind a swappable call; rules and case files in her database | **Passed in design**; a model switch reruns the evals |
| 5. Safe for every company, in every channel | the cross-tenant suite in CI (step 30), OAuth tokens re-checked against roles on every call | **Built and tested** |

**Plan for test 1:** her "haan staging" deploy, then add the connector in Claude and in ChatGPT with an empty Client ID, sign in, choose the shop, Allow, and ask "kis par kitna udhaar hai"; record both.
