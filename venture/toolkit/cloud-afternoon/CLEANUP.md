# Cleanup: every resource step 5 makes, and how to delete it

> Prepared by Claude at the founder's request. The founder deletes each resource, one at a time, and ticks it here with the date. Nothing below has been created yet: Claude built and tested everything locally and did not touch any Cloudflare or Neon account.

| # | Resource | Where | Created on | How to delete | Deleted on (founder ticks) |
|---|---|---|---|---|---|
| 1 | Worker `ledger-desk-toolkit` | Cloudflare dashboard, Workers & Pages | _date_ | In `venture/toolkit/cloud-afternoon/`: `npx wrangler delete` (asks to confirm), or dashboard → the Worker → Settings → Delete | [ ] _date_ |
| 2 | Durable Object class `CompanyCounter` and its stored counters | Inside the Worker | _date_ | Deleted with the Worker in row 1. Check: dashboard → Storage & Databases → Durable Objects no longer lists `CompanyCounter` | [ ] _date_ |
| 3 | Worker secret `DATABASE_URL` | Inside the Worker | _date_ | Deleted with the Worker. (On its own: `npx wrangler secret delete DATABASE_URL`) | [ ] _date_ |
| 4 | Neon role `ledger_desk_worker` | Neon project, SQL Editor | _date_ | `DROP OWNED BY ledger_desk_worker; DROP ROLE ledger_desk_worker;` (or delete the whole project, row 6) | [ ] _date_ |
| 5 | Neon table `notes` (made-up rows only) | Neon project | _date_ | `DROP TABLE notes;` (or row 6) | [ ] _date_ |
| 6 | Neon project `ledger-desk-toolkit` (only if you made a project just for this step) | Neon console → Project settings → Delete project | _date_ | Deleting the project removes rows 4 and 5 too | [ ] _date_ |
| 7 | Local `.dev.vars` with the connection string | Your laptop only (git-ignored) | _date_ | Delete the file: `Remove-Item .dev.vars` | [ ] _date_ |
| 8 | Cloudflare billing notification | Cloudflare dashboard, Notifications | _date_ | **Keep it.** It protects every later step. | keep |

## How to check each one is gone

- `npx wrangler deployments list` → should say the Worker does not exist.
- `https://ledger-desk-toolkit.<your-subdomain>.workers.dev/hello` → should no longer answer.
- In Neon SQL Editor: `SELECT rolname FROM pg_roles WHERE rolname = 'ledger_desk_worker';` → 0 rows; `\dt notes` → no table.
