# Load report (step 35)

> **Run 1 done (17 Dec 2026); the cause is not confirmed yet.** The founder runs `npm run load-test` on staging (10x pilot volume: 150 entries in one burst, 5 at a time, made-up shop only), pastes the output here, and notes what broke first and what was changed. Cost: no model calls (the API path), so Groq tokens are 0; Neon and Cloudflare free plans.

| Run | Entries | Time | p50 | p95 | Failures | What broke first | What changed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 (17 Dec, 11:15 UTC, staging, founder's run) | 26 of 150 posted, 5 at a time | 133.8 s (0.2 a second) | 11,732 ms | 12,509 ms (max 12,682) | 124 × HTTP 503; the balances read afterwards was also 503 | **Cloudflare answered 503 from the 1st minute.** Most likely the Free plan's CPU limit per request; not yet confirmed with `wrangler tail` | Nothing yet. Next: rerun with `wrangler tail --env staging` open to see the reason, and with 1 at a time to compare |

## What run 1 means (17 Dec 2026)

- **At ten times pilot volume, the product does not hold.** 83% of the entries failed and even the ones that worked took about 12 s each. This is a real finding, recorded as it happened; it does not pass the step 35 load target yet.
- Nothing was posted wrongly: a failed propose or confirm posts nothing, and the one-time message ids stop a retry from posting twice.
- The 503 comes from Cloudflare, not from Ledger Desk's code (it never answers 503 on these routes). On the Free plan, a Worker that uses too much CPU in one request gets 503 ("exceeded resource limits"). Each entry signs the bearer token, opens a Neon connection and runs the door's checks, which may pass the limit when 5 arrive together.
- Options, to decide after the cause is confirmed (the founder's choice): (a) make each request lighter (one Neon connection per request, cache the session check); (b) Workers Paid (USD 5 a month, much higher CPU limit), which ends "everything stays free"; (c) accept a lower load target for the pilot, written with its reason.
