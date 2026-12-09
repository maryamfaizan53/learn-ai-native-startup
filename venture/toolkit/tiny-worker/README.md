# Tiny worker (step 2)

The smallest true AI Worker for Ledger Desk: one model call in a loop, one tool (`lookupCategories`, a made-up kiryana shop's chart of accounts), a five-turn cap, a five-cent cap and a trace of every call. All data is made up.

| File | What it is for |
| --- | --- |
| `src/tools.ts` | The tool: its description and schema (what the model sees) and the code that runs it |
| `src/worker.ts` | The agent loop and the two caps |
| `src/cost.ts` | Price list and the cost of one call |
| `src/run.ts` | One real run: writes `trace.json` and saves the answers to `test/fixtures/recorded-run.json` |
| `test/worker.test.ts` | Tests that replay saved answers: no key, no network, no cost |

```powershell
npm install
Copy-Item .env.example .env   # then put your key in .env
npm start                     # one real run, costs well under five cents
npm test                      # no key needed
```

The chart of accounts is a teaching draft, not an accounting rule: a qualified accountant checks any chart a real customer relies on.
