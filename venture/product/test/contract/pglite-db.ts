// Test-only TenantDb: Postgres compiled to WASM (PGlite), with the real migration and forced RLS,
// run as a non-superuser role so row-level security actually applies (superusers bypass it).
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { TenantDb } from "../../src/db/types.ts";

export async function pgliteTenantDb(): Promise<TenantDb & { raw: PGlite }> {
  const pg = new PGlite();
  await pg.exec(readFileSync(new URL("../../migrations/001_udhaar.sql", import.meta.url), "utf8"));
  await pg.exec(readFileSync(new URL("../../migrations/002_app_role.sql", import.meta.url), "utf8"));
  return {
    raw: pg,
    withTenant: (companyId, work) =>
      pg.transaction(async (tx) => {
        await tx.query("SET LOCAL ROLE ledger_app");
        await tx.query("SELECT set_config('app.company_id', $1, true)", [companyId]);
        return work((text, params) => tx.query(text, params) as any);
      }),
  };
}
