# Step 28: Pay down the debt (notes)

**Done when:** *(founder writes the step's "Done when" sentence)*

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

## Still to do

- Her marks on D3 to D18, then the plan's sprints 2 and 3.
- Record the eval once on her laptop, then commit `evals/recorded/tool-selection.json`. CI stays red until she does.
- After her first push: in GitHub, Settings > Branches > protect `main`, and require the `checks` job.
- Her "Done when" line, the practice questions, the talk-through and her reflection.
