# Step 18: Build the durable worker (notes)

**Done when:** *(founder writes the step's "Done when" sentence)*

> Started 13 December 2026 (Karachi time). Slice 2 (udhaar), made-up records only. Nothing here is deployed.

## Progress

- **Tests first** (commit 03e4773, seen failing with "module not found"):
  - the five failure cases from `docs/spec-slice-2.md`;
  - door tests named after the DSoR ideas they check (permission denied by default, refusal recorded, authority re-checked, intent before posting, `OUTCOME_UNKNOWN` never retried, cross-tenant, no company in tool input);
  - a port contract suite in `test/contract/`.
- **Built:**
  - `src/money.ts` (exact decimals as paisa);
  - `src/dsor/` (port, fake adapter, authority, door pipeline);
  - `src/udhaar/names.ts` (Ahmed / Ahmad asks, never merges on its own);
  - `src/tools/udhaar.ts`: three tools defined once (`propose_udhaar`, `confirm_udhaar`, `udhaar_balances`), each with a strict zod schema, annotation and role.
- **Result:** 31/31 tests pass, and strict TypeScript has no errors.
- **Still to do:**
  - the `native-neon` adapter with forced row-level security on the `dev` branch, run through the same contract;
  - the Pi worker in a Durable Object using these tools;
  - crash and two-messages-at-once tests;
  - the decision log and proposals moved into Neon (step 19);
  - fifty made-up jobs and `docs/cost-report.md`, which also needs the cost model rerun for per-entry replies;
  - the founder's 33.8 checklist review, the talk-through, and her Done when and reflection.
- **Not in this slice (scope.md):** receipts in R2 and `record_expense` belong to slice 1, so they wait.
- **Approval decision (founder, "a", 13 Dec 2026):** the owner's yes alone, at any amount; no reviewer threshold. So the signed, expiring reviewer link from the step README is not needed in this slice, and that is recorded as her choice.
