# Step 36 notes

**Done when:** *(founder writes the step's "Done when" sentence)*

> **Status (15 Dec 2026): started early, at the founder's request, before steps 31 to 35 and the MVP verdict.** The window is her choice: 2 to 3 days (decision log, 15 Dec), to be updated with December's real figures around 2 Jan 2027.

## What exists

- `venture/product/reports/contribution.ts`, with tests written first and seen failing ("Cannot find module"), then 5 of 5 passing: Contribution I and II per shop and per worker, in exact PKR (paisa), platform cost split by share of jobs, a negative contribution shown as it is.

## Honest gaps (before it can be run on the pilot)

- **The pilot is run by hand.** Owners send entries to the founder's WhatsApp and the counts are in `venture/evidence/pilots/log.md`. So the product's `usage_events` table has no pilot rows. For now, the statement can only be built from the founder-reported counts, which is weaker than usage rows.
- `usage_events` has no `worker` or runtime column. The worker comes from `kind` (entry, answer → udhaar; close → close), and runtime is Rs 0 on Cloudflare's free plan.
- Revenue is Rs 0 (no shop has paid; the 5 agreements are conditional). Every contribution will be negative, and that is the honest result.
- Review minutes: the founder's own time per shop, which she has to measure or estimate and label as such.
- The bills (Cloudflare, Neon, Groq) are likely Rs 0 on free plans. They still have to be downloaded and checked, not assumed.
