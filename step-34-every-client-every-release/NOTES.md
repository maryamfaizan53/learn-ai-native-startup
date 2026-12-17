Done when: ⏳ (your sentence, in your words: what is true when this step is done)

Production: https://ledger-desk-prod.kiryana-ai.workers.dev   Staging: https://ledger-desk-staging.kiryana-ai.workers.dev
Route: On my own
Hours: ⏳ (yours)

# Step 34: Every Client, Every Release: Connector Evals and Cross-Client Tests notes

> **Scaffold by the co-founder, 17 Dec 2026.** Facts and links come from the repo. Every ⏳ and every section marked *yours* must be written by the founder in her own words; the co-founder's grade is labelled as the co-founder's.

## What I did *(yours: rewrite from these facts)*

- Eval set: `venture/product/evals/connector.jsonl` (42 requests) + `evals/intents.jsonl` (20, from step 38) = 62; scored by code in `src/evals/connector-score.ts` (tool, arguments, screen, confirmation).
- Run: `npm run connector-eval` (Groq free plan, made-up shop). First run 17 Dec: 51 calls refused by Groq's rate limit (429), nothing recorded; the script now waits and resumes (commit 0617ffb).
- Client matrix: `venture/product/docs/client-matrix.md`. Real check: the connector worked in Claude and ChatGPT on 17 Dec (`venture/evidence/connector/`).
- Gap against the checklist: the step asks for the Claude API's MCP connector; we use Groq (free), a default kept from step 21 and logged.

## Dr. Gilsdorf rounds

Round 1 (co-founder's grade, 17 Dec 2026): **6/10**: no recorded live score yet; the eval runs on Groq, not the Claude API's MCP connector; real-client tests in Claude and ChatGPT are a plus. Round 2: ⏳ after you close a gap.

## Latest eval score

**60/62 (97%), target 90%: passed.** Live run by the founder, 17 Dec 2026, Groq free plan, made-up shop; her terminal output, report at `venture/product/evals/reports/connector-2026-12-17.md` (on her machine until she commits it).

The two misses, both "Aaj kitni entries hui?" (#42, and #119 "... screen par"): the model wrote a broken tool call every time (Groq answered 400 `tool_use_failed`). Since commit bf98cf6 the script counts that as a miss (`invalid_tool_call`) instead of a script failure, so the score isn't flattered. Not yet fixed: the tool descriptions for a "how many entries today" question.

## Practice

Practice: 8 of 11 (founder, without AI, 14 to 15 Dec 2026; `venture/docs/practice-scores.md`)
Missed: 1, 2, 3 (D4, D4, D4)

## What I would do differently *(yours)*

⏳

## Reflection *(yours, three lines, your own words)*

Questions to help you write them (delete these when done):
- Which of the 62 requests surprised you most, and why?
- Why does the score come from code checks, not from a model judging?
- What did the 429 failure teach you about free plans?

- What I learned: ⏳
- What was hard, and how I got past it: ⏳
- What I will learn next on my own: ⏳
