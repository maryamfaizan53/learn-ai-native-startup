# Step 33: Security and compliance as product work (notes)

**Done when** (founder, 16 Dec 2026, her words): "Kaam tab mukammal hai jab 3 controls tests ke saath audit log, monthly access review, purana data remove karna, aur 4 documents jis me framework review, security page, subprocessors list, questionnaire ye sub shamil hai."

## Built so far (16 Dec 2026, co-founder, while her three decisions are pending)

Tests first, each seen failing before the code existed (`test/audit/audit.test.ts`, 7 tests):

- **Audit log** (`migrations/014_audit.sql`, `src/audit/audit.ts`): sign-ins, members added or removed, role changes, approvals by signed link, exports, deletions and administrator actions; who, which company, what, when. Append-only for the app role (no UPDATE or DELETE grant, tested), forced row-level security (a shop never sees another's rows, tested), readable by the company's owner only through `read_audit` in the role contract (staff and outsiders refused, tested), at `GET /api/v1/audit`. Details that look like a phone number, email or CNIC are refused. Actions on the books are **not** copied: the door's `door_decisions` already audit them.
- Wired in: Better Auth hooks (sign-in, member added or removed, role changed), the approval link, both founder-only admin routes. **Known gap:** Better Auth's member hooks don't say who made the change, so those rows name `auth:organization` as the actor. An audit write that fails is logged, not thrown, so a broken log can't lock an owner out.
- **Access review** (`src/audit/access-review.ts`): on the 1st of each month at 8 AM Karachi, each company's owner gets the list of member ids and roles to confirm ("sahi hai?"), queued once per company and month, and recorded in the audit log. A second run doesn't queue a second message, but it does add a second audit row.
- **Deletion** (step 30): the audit log is **kept** with `door_decisions` under her "40a" (1 year), with a lineage row.
- Full suite: 249 passed, 18 skipped (the live Neon tests); typecheck clean; tool selection 19/20 (tools unchanged).

## Waiting for the founder

1. ~~Done when~~ (written). 2. ~~Framework~~: (d), no formal standard yet, only the questions accountants ask (her answer).
3. A retention period for each data class (then the retention job and its test). How long the books must be kept by law is for an accountant or tax adviser to confirm.
4. Run `014_audit.sql` on dev and production (`npm run migrate`), then a deploy: **her yes given** ("han chala jai", 16 Dec).

Then: `security-page.md`, `subprocessors.md`, `questionnaire.md`, the deploy.md line, the procurement rehearsal.
