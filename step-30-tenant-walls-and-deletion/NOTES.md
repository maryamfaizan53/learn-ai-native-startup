# Step 30: Tenant walls and deletion (notes)

**Done when:** *(founder writes the step's "Done when" sentence)*

> Prepared 14 Dec 2026 by the co-founder, before the MVP gate (the founder's card choice: deletion is promised in the permission message, so it is needed whatever the verdict).

## Done (tests: 196 pass, 18 live Neon tests skipped here)

- `venture/product/docs/stores.md`: every store, what it holds, its tenant key and how it is deleted. Seven are flagged ⚠️ (no tenant key, or out of the script's reach).
- **Deletion** (`src/deletion/delete-company.ts`, `npm run delete-company`, migration `012_deletion.sql`):
  - one transaction as the database owner, with the company id typed twice;
  - a lineage row per store, and a check afterwards. If anything is left, the whole deletion is rolled back;
  - the case file's content is erased and an erasure record appended. The door's decisions are kept (draft default);
  - people who also belong to another shop keep their sign-in;
  - stores outside Postgres are listed as "not deletable here", with why.
- **Tests** in `test/cross-tenant/deletion.test.ts` (5):
  - A is removed from every store while B stays whole;
  - a shared person keeps their sign-in;
  - running it twice is safe;
  - the app role can't read the lineage;
  - a bad id is refused.
  - CI runs `test/cross-tenant` with the tenant suite.
- `venture/product/docs/deletion.md`: a draft. A lawyer should read it.

## Still to do

- **Her retention decision first** (the step asks for it before the script's defaults count): how long each kept record stays after a shop leaves, and why.
- A Worker call that deletes a member's conversation Durable Object (`delete-conversation`); not built.
- The injected-invoice attack test with a recorded model answer, plus Workflow and webhook crossings in `test/cross-tenant/`. The existing suites cover the API, MCP, WhatsApp links and approval links.
- Per-company connector credentials: none exist yet (no bank feed or wallet per shop beyond the one made-up mapping, D15).
- Run the script on a made-up company on a Neon branch from staging, with her yes, and keep the lineage output.
- Migration 012 isn't applied to dev yet.
- Her "Done when" line, the practice questions, the security-reviewer talk-through and her reflection.
