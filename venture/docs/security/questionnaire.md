# Security questionnaire (short form, the questions accountants and shops ask)

> Answers as of 16 Dec 2026, each with its evidence. **Gap** means we can't support it yet; it is never marked done. Framework: none formal yet (the founder's choice, `framework-review.md`).

| Question | Answer | Evidence |
|---|---|---|
| Is each customer's data kept apart? | Yes: company from the sign-in only, forced row-level security, cross-tenant tests in CI | `test/tenant/`, `test/cross-tenant/`, `.github/workflows/ledger-desk.yml` |
| Role-based access? | Yes: owner, staff and system, one table, re-checked each call | `src/auth/roles.ts` |
| Access reviews? | Yes, monthly to each owner | `src/audit/access-review.ts`, `test/audit/` |
| Audit logging? | Yes for sign-ins, access changes, approvals and admin actions (owner-only, append-only); actions on the books in the door's records. **Gap:** who changed a role | `migrations/014_audit.sql`, `test/audit/` |
| Data retention and deletion? | Yes, per data class, daily job; whole-company deletion with lineage. **Gap:** legal period for books to be confirmed | `migrations/015_retention.sql`, `test/retention/`, `test/cross-tenant/deletion.test.ts` |
| Data export for the customer? | **Gap.** Promise: a CSV with every entry, its date and the balance, within 7 days of the request. Made by hand until an export script exists | — |
| Encryption in transit? | Yes (TLS) | `sslmode=require`; HTTPS on Workers |
| Encryption at rest? | **Gap:** relies on the providers; their statements not yet linked | `subprocessors.md` |
| Backups and restore? | Neon point-in-time restore, 6 hours | Neon project settings |
| Subprocessors listed? | Yes | `subprocessors.md` |
| Is customer data sent to AI, and used for training? | Sent to Groq with known names and identifiers masked. **Gap:** Groq's terms on training and retention not yet read | `src/privacy/privacy.ts`, `subprocessors.md` |
| Two-factor sign-in for staff accounts? | **Gap:** not written down | — |
| Secrets management? | Secrets only in Cloudflare's secret store and the founder's local `.env`, never in the repo; one leaked credential rotated (16 Dec) | `venture/product/docs/deploy.md` |
| Vulnerability scanning? | `npm audit` before each deploy (0 high or critical in production dependencies) | `docs/deploy.md` |
| Incident response? | **Gap:** no written steps or contact | — |
| Pen test or certification? | No | — |
