# Step 28: Pay down the debt (notes)

**Done when** (wording suggested by the co-founder after her first line said every debt was "fixed"; she accepted it with "haan ye lines add kardo", 15 Dec 2026): "Step 28 tab done hai jab D3 se D18 tak har kamzori par mera faisla likha ho, aur 6 zaroori fix (connections, token limit, migration record, size limit, summary link, test type-check) ho kar CI green ho."

> Prepared 14 Dec 2026 by the co-founder, before the MVP gate (the founder's card choice: this step helps whatever the verdict says).

## Done

- **The audit:** `venture/product/docs/debt-audit.md`, with 18 findings, each with its file, line and what happens at 10×. Nothing is fixed. The founder marks each one agree or reject first.
- **Type check:** `tsconfig.json` (strict) and `tsconfig.screens.json`, `npm run typecheck`. It passes on `src/`.
- **CI:** `.github/workflows/ledger-desk.yml` runs the type check, the cross-tenant suite, all tests (191) and the tool-selection eval from recorded answers, with no key.
- **Recorded eval:** `npm run tool-selection` now saves its answers. `--replay` scores them in CI, with a minimum of 17.

## Sprint 1 (her "41a", 14 Dec 2026)

- D1, D2 and D14 are fixed, each with a failing test written first (`test/debt/sprint-1.test.ts`, 4 tests). All tests: 200 pass.
- While fixing D2, the co-founder found that the 180,000-token daily cap was **never checked anywhere**. The coordinator had the budget but no caller. It is checked now, per shop too.
- `debt-plan.md`: sprint 1 done, and a draft triage of D3 to D18 waiting for her marks.

## D4 without Meta (her "49a", 14 Dec 2026)

- `npm run summaries` (`src/process/summaries.ts`, `scripts/summaries.ts`) lists each shop's unsent month-end summary with a `wa.me` link. The link opens her own WhatsApp with the text filled in and carries no phone number. She chooses the owner and presses send, then runs `npm run summaries -- --sent <n>`. Nothing is sent automatically.
- Tests: `test/summaries.test.ts` (2), written first and seen failing. All tests: 207 pass.
- This runs on her laptop, so it needs no deploy.
- Her marks so far: D3, D4 and D5 agreed. D6 to D18 come next, in batches of 3.

## D6 fixed (her "50 agree", 14 Dec 2026)

- `npm run migrate` (`src/db/migrate.ts`): `schema_migrations` records each migration with a checksum. Each new migration runs in its own transaction, a failed one changes nothing, and a migration edited after it ran stops the run. `--baseline-through` records hand-applied ones once.
- Tests: `test/debt/migrate.test.ts` (4). **Honest note:** the code and these tests were written in the same go, so the failing-first run wasn't shown for D6. All tests: 211 pass.
- Her one-time step on the dev database: `npm run migrate -- --baseline-through 012_deletion.sql`.

## Still to do

- Her marks on D3 to D18, then the plan's sprints 2 and 3.
- Record the eval once on her laptop, then commit `evals/recorded/tool-selection.json`. CI stays red until she does.
- After her first push: in GitHub, Settings > Branches > protect `main`, and require the `checks` job.
- Her "Done when" line, the practice questions, the talk-through and her reflection.

## Practice questions

*(Answered by me without AI, before opening the answers.)*

- Date:
- Score: __ / 10
- Domains of the ones I missed:

## Reflection (written by the founder, 15 Dec 2026, her words)

- **What I learned:** "is se ye seekha k har shop ki token limit set karna , migration ka record , summary , or test type check,.."
- **What was hard, and how I got past it:** "muahkil ye tha k test pe type check nhi tha wo k hmne usi time fix kia wrna test fail hote or pata na chalta"
- **What I will learn next on my own:** "aage in sub cheezon k sath kese hum ek complete app bnainge"
