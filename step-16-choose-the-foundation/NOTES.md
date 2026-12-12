# Step 16: Choose the Foundation

**Done when:** *(founder writes the step's "Done when" sentence)*

> **Context:** started 12 December 2026, after the Idea gate decision "start as a service first". This step is build work that serves the pilot. Made-up records only.

## Progress

- **Spec** (`venture/product/spec.md`), written by the founder one question at a time: the one question "Aaj kitni entries hui?"; all five failure cases ("sab"); "aaj" means the business day, shop opening to closing (b), with a default cut-off of 4 AM Karachi time.
- **Failure tests first:** 7 tests in `venture/product/test/`, seen failing ("Cannot find module"), then `src/count-entries-today.ts`. 7/7 pass.
- **Neon** (founder's yes, 12 Dec 2026): Claude created the project `ledger-desk` (`solitary-truth-63739071`) through the Neon connector, on the free plan in Singapore (`aws-ap-southeast-1`, the closest region Claude chose), Postgres 17, database `ledger_desk`. It has two branches: `production` (the default) and `dev`. No connection string or password went into chat or the repo.
- **Still to do:** the worker on Pi Durable and on the OpenAI Agents SDK, each killed mid-run; the economy model scored on five golden questions; `venture/product/CLAUDE.md` with the pinned versions; `foundation-memo.md` with the founder's choice in her words; the Cloudflare budget alert (open since step 5).
