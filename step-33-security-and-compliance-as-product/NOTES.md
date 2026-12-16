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
3. ~~Retention periods~~: the co-founder's draft, which she accepted ("i agree for all"): books while a customer, then step 30's deletion (1 year after leaving, her 40a); AI conversations 90 days idle; queued messages 30 days after sending; audit 1 year; feedback 1 year. **Built** (`migrations/015_retention.sql`, `src/retention/retention.ts`, 4 tests, seen failing first): a daily job at 8 AM Karachi; the periods are fixed in the database function so the app can't ask it to delete more; only the company set in the transaction; the books untouched. Conversations: the Durable Object sets an alarm 90 days after the last message and deletes itself. ⚠️ How long the books must be kept by law: an accountant or tax adviser must confirm. **Decision proofs** (`door_decisions`, `case_records`): **kept with the books** (her choice, 16 Dec: "Saboot kitaab ke saath rakhein. Abhi yahi hai, aur meri raaye bhi yahi hai.").
4. Run `014_audit.sql` and `015_retention.sql` on dev and production (`npm run migrate`), then a deploy: **her yes given** ("han chala jai", 16 Dec).

Then: `security-page.md`, `subprocessors.md`, `questionnaire.md`, the deploy.md line, the procurement rehearsal.

## Migrations and deploys (16 Dec)

- Dev: `npm run migrate` ran 001 to 014 ("Ran now"; dev had never recorded its hand-applied migrations, so all ran again; they are written to be safe to re-run). Checked by the co-founder through the Neon connection afterwards: 14 recorded, `audit_log` exists, the dev data is intact (102 movements, 1 shop).
- Production: the migrate failed (the placeholder text was typed instead of the connection string), so production has 13 migrations and **no `audit_log`** while the new code is deployed (`6978117e`). Production has no shop signed up yet, so nothing is affected; the sign-in hook only logs its failure. **Update (16 Dec, checked by the co-founder in Neon):** production now has all 15 migrations recorded (the last applied 10:26 UTC), `audit_log` and `retention_purge` exist; dev has both too. Her later `npm run migrate` runs on both said "Ran now: none", as expected. The production password was pasted into the chat afterwards, so it must be rotated (see deploy.md).
- Staging deployed `2f219bb3`.

## Procurement rehearsal (talk it through)

1. *Co-founder as an accountant's purchase officer:* "If one of my clients leaves and asks for all their data, in how many days and in what form?" **Her answer:** "mai 7 days me file ki shakal me dungi".
2. *Follow-up:* "Which file (Excel, CSV or PDF)? Only the balance, or every entry with its date? The product doesn't export yet, so who makes the file? And if 20 clients ask at once, still 7 days?" **Her answer:** "csv behter rahegi / entry tareekh balance sub / file script se banti rahegi hr client ki / ji 7 din is enough".
   - *Co-founder's honest check:* CSV with every entry, date and balance is a strong answer. But no export script exists yet, so today the file would be made by hand; this is listed as a gap in `questionnaire.md`, not as a feature.
   - **Her decision (16 Dec):** "script abhi bana lo taake gap khatam hojai". Built the same day, tests first: `src/export/csv.ts`, `src/export/admin.ts`, `scripts/export-books.ts` (`npm run export-books -- <companyId> "<request ref>"`), `GET /api/v1/export.csv` for the owner, `export_books` in the role contract (owner, plus the one named identity `system:export` used only by her admin route), every export audited as `export`, `exports/` git-ignored. 8 tests in `test/export/export.test.ts`; full suite 261 passed, 18 skipped; typecheck clean. Not deployed yet.
3. *Co-founder as the purchase officer:* "Who at Ledger Desk can see my client's entries? And does your AI learn or train on my data?" **Her answer:** "sirf owner dekh sakta hai / nahi train nahi hoga".
   - *Co-founder's honest check:* in the product, yes, only the owner (staff see balances). But the founder herself can see the data (database console, the admin export, and her own WhatsApp during the pilot), so the questionnaire says so. On training: our own code trains nothing, but Groq's terms on training and retention have **not been read yet**, so "nahi train hoga" can't be promised until they are; the questionnaire keeps that row as a Gap.
4. *Co-founder as the purchase officer:* "Do your staff accounts have 2-step sign-in? And if data leaks, within how many hours will you tell me?" **Her answer:** "han, 1 ghantay me".
   - *Co-founder's honest check:* the sign-in code has no two-factor yet, so "han" can't go in the questionnaire; it stays a Gap until built. "1 ghantay me" is recorded as her promise; it isn't written as a procedure yet (who checks, how she finds out at night).
- **Groq terms, read 16 Dec 2026 at her request ("websearch krlain"), by the co-founder:** Services Agreement (last modified 22 June 2026) s.4.2, "Groq is not permitted to use Inputs or Outputs for training or fine-tuning any AI Model Services"; "Your Data" page, "By default, Groq does not retain customer data for inference requests", abuse and reliability logs "up to 30 days", stored in Google Cloud in the US; Zero Data Retention is a console setting. Her "nahi train nahi hoga" now has a source. The DPA is still unread.
- **Her follow-ups (16 Dec):** two-factor later ("abhi sign in ko bilkul simple rkha jai bacuse abhi sub cheezain nw hain to then hum is me 2 step bhi add kardenge aage chal kar"); leak notice changed to "24 ghantay"; production password rotated ("ji badal diya hai"). Both decisions are in the decision log. Groq Zero Data Retention: her answer "no" (left off). Worker secret re-set after the rotation: "haan".
