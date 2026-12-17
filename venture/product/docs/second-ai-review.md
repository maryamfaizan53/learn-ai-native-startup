# Second AI code review (step 35), 17 Dec 2026

**Reviewer:** ChatGPT, run by the founder on the GitHub `main` branch, read-only, without Claude's grades. Scope she gave it: security, owner approval, tenant isolation, secrets and load failures. **Weighed by:** Claude (co-founder), against the code. **What gets fixed is the founder's decision**, except where a rail is broken.

| # | Finding (reviewer's severity) | Checked against the code | Verdict | Action |
| --- | --- | --- | --- | --- |
| 1 | `door.ts` `confirmUdhaar`: "pending" is checked, then posted, with no atomic step (High) | True. Two answers at the same moment both saw "pending". The movement's idempotency key stopped a double posting, but two "yes" could create the customer twice, and a "yes" and a "no" together could both act. A new test (`test/dsor/answer-race.test.ts`) failed on the old code | **Confirmed.** Breaks the rail "a side effect never happens twice or without approval" | **Fixed** (rail): each answer moves the entry out of "pending" in one database step (`claim`, `UPDATE … WHERE state = 'pending'`); the losing answer gets the result. Contract test for every store |
| 2 | `entry-link.ts`: the one-time check is per link, not per entry, so two links for one entry both pass (High) | Partly. Each link checks the entry is still waiting, so a second link is refused after the first answer; only the "at the same moment" case remained, which is finding 1 | **Same root as 1**; fixed by 1 | None more |
| 3 | `native-neon.ts`: customer creation before the idempotency check (Medium) | True, part of 1 | Fixed by 1 | None more |
| 4 | `/admin/payment` and `/admin/export` take a company id from the request (Medium) | True, by design: founder-only routes behind `ADMIN_TOKEN` (32+ characters, constant-time compare), never reachable from a shop's sign-in or the model, and every use is audited | **Accepted risk**, already documented | Founder's choice whether to add more (for example a second factor) |
| 5 | Error messages written to logs raw (Medium) | True: a WhatsApp or database error message can quote a phone number or a value | **Confirmed** (privacy rule) | **Fixed:** logs keep the error's name only (`errName` in the worker; the door's lesson log) |
| 6 | Logs carry company ids and correlation ids (Low) | True, intended: ids only, no names, amounts or message text | Accepted | None |
| 7 | No literal secrets in the code; `.env`, `.dev.vars` and logs ignored | True | Agreed | None |
| 8 | `listMovements` reads a shop's whole history; `balances` and `dailyList` filter it in code (High) | True. At pilot size (hundreds of entries a shop) it is cheap; it grows with every month. Load run 2 (146 of 150) did not show it yet | **Confirmed, not urgent** | **Founder's decision:** sums in SQL and a date range for the day's list (a port change for every adapter and its contract tests) |
| 9 | Review screens fetch everything, then show 50 (Medium) | True, same root as 8 | Confirmed | With 8 |
| 10 | Each conversation (Durable Object) keeps its own Neon pool; `forget` doesn't close it (Medium) | True; untested with many conversations | **Plausible**, not measured | Founder's decision: close the pool on `forget` and after idle time |
| 11 | The night jobs loop over shops one by one (Medium) | True; fine for 5 shops, slow for hundreds | Confirmed, not urgent | Later (fan out with Queues) |

**Reviewer's own limits (its words, summarised):** static reading only; no live Neon, concurrency or load run; "not proof that every possible exploit has been ruled out". Claude's checks add the race test and the full suite (448 passed), not a proof either.

**What I changed because of the review:** findings 1 to 3 and 5. Tests: `test/dsor/answer-race.test.ts` (fails on the old code), `claim` in `test/contract/door-store.contract.ts`.
