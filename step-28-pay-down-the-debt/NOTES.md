# Step 28: Pay down the debt (notes)

**Done when:** *(founder writes the step's "Done when" sentence)*

> Prepared 14 Dec 2026 by the co-founder, before the MVP gate (the founder's card choice: this step helps whatever the verdict says).

## Done

- **The audit:** `venture/product/docs/debt-audit.md`, with 18 findings, each with its file, line and what happens at 10×. Nothing is fixed. The founder marks each one agree or reject first.
- **Type check:** `tsconfig.json` (strict) and `tsconfig.screens.json`, `npm run typecheck`. It passes on `src/`.
- **CI:** `.github/workflows/ledger-desk.yml` runs the type check, the cross-tenant suite, all tests (191) and the tool-selection eval from recorded answers, with no key.
- **Recorded eval:** `npm run tool-selection` now saves its answers. `--replay` scores them in CI, with a minimum of 17.

## Still to do

- Her marks on D1 to D18. Then `debt-plan.md` (fix now, fix in parallel, or acceptable debt with a date), and sprint 1 with a failing test first for each fix.
- Record the eval once on her laptop, then commit `evals/recorded/tool-selection.json`. CI stays red until she does.
- After her first push: in GitHub, Settings > Branches > protect `main`, and require the `checks` job.
- The CLAUDE.md drift (D14), once she approves the new wording.
- Her "Done when" line, the practice questions, the talk-through and her reflection.
