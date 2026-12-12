# Step 16: Choose the Foundation

**Done when:** *(founder writes the step's "Done when" sentence)*

> **Context:** started 12 December 2026, after the Idea gate decision "start as a service first". This step is build work that serves the pilot. Made-up records only.

## Progress

- **Spec** (`venture/product/spec.md`), written by the founder one question at a time: the one question "Aaj kitni entries hui?"; all five failure cases ("sab"); "aaj" means the business day, shop opening to closing (b), with a default cut-off of 4 AM Karachi time.
- **Failure tests first:** 7 tests in `venture/product/test/`, seen failing ("Cannot find module"), then `src/count-entries-today.ts`. 7/7 pass.
- **Neon** (founder's yes, 12 Dec 2026): Claude created the project `ledger-desk` (`solitary-truth-63739071`) through the Neon connector, on the free plan in Singapore (`aws-ap-southeast-1`, the closest region Claude chose), Postgres 17, database `ledger_desk`. It has two branches: `production` (the default) and `dev`. No connection string or password went into chat or the repo.
- **Foundation A, Pi Durable** (`agents` 0.35.1, `pi-durable` and `pi-ai` 1.8): `src/pi/worker.ts`, with one read-only tool declared replay-safe and the company passed in from the session. Tests on recorded (faux) model answers, no key: it answers with the signed-in shop's count. **Killed mid-run:** the process was closed while the tool was running. The first ask got "Harness is closed" and no answer. Reopened on the same SQLite file and resumed, the tool ran again (2 calls in total, which is allowed because it's read-only) and the question was answered **once**. 9/9 tests pass. The Durable Object wrapper and the live Groq run are still to come.
- **Foundation B, OpenAI Agents SDK** (0.23): `src/openai/worker.ts`, with the same tool and instructions, and tests on a recorded model (no key). **Killed mid-run:** the run was aborted during the tool call. Nothing was stored, so asking again started from the beginning: 3 model calls instead of 2, and the first call was paid for twice. The SDK keeps the run in memory, and resuming would need our own store.
- **Live run on Groq** (`npm run live`, both foundations, tokens printed): written and wired; it reached the network step here without a key. The founder runs it on her laptop with her key in `.env`.
- **Live run 1 (founder's laptop, 12 Dec 2026, Groq free, gpt-oss-20b):** 11/11 tests pass on Windows. Pi Durable answered with the right number but garbled text, "Tirif. (3)". It used 452 tokens in and 41 out, $0.0000916 at list price (paid $0 on the free tier). The OpenAI Agents SDK run failed: Groq rejected the empty tool schema ("'required' present but 'properties' is missing"). **Fixes:** the instructions now ask for the exact sentence "Aaj N entries hui."; the Agents SDK tool now sends a schema without `required`. Run 2 is next.
- **Still to do:** each killed mid-run; the economy model scored on five golden questions; `venture/product/CLAUDE.md` with the pinned versions; `foundation-memo.md` with the founder's choice in her words; the Cloudflare budget alert (open since step 5).
