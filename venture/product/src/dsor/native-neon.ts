// The native adapter: Ledger Desk's own udhaar records in Postgres (Neon), under forced row-level security.
// Same contract as the fake adapter (test/contract/).
import type { TenantDb } from "../db/types.ts";
import type { UdhaarPort } from "./types.ts";

export function createNativeNeonUdhaarPort(db: TenantDb): UdhaarPort {
  return {
    listCustomers: (ctx) =>
      db.withTenant(ctx.companyId, async (q) => (await q("SELECT id::text, name FROM customers ORDER BY created_at, id")).rows),

    addCustomer: (ctx, name) =>
      db.withTenant(ctx.companyId, async (q) =>
        (await q("INSERT INTO customers (company_id, name) VALUES (current_setting('app.company_id', true), $1) RETURNING id::text, name", [name])).rows[0],
      ),

    postMovement: (ctx, m) =>
      db.withTenant(ctx.companyId, async (q) => {
        const found = await q("SELECT 1 FROM customers WHERE id::text = $1", [m.customerId]);
        if (found.rows.length === 0) throw new Error("customer not found in this company");
        const r = await q(
          `INSERT INTO udhaar_movements (company_id, idem_key, customer_id, kind, amount, currency, at)
           VALUES (current_setting('app.company_id', true), $1, $2::uuid, $3, $4::numeric, $5, $6::timestamptz)
           ON CONFLICT (company_id, idem_key) DO NOTHING RETURNING idem_key`,
          [m.key, m.customerId, m.kind, m.amount, m.currency, m.at],
        );
        return { status: r.rows.length ? "posted" : "duplicate" };
      }),

    listMovements: (ctx) =>
      db.withTenant(ctx.companyId, async (q) =>
        (
          await q(
            `SELECT idem_key AS key, customer_id::text AS "customerId", kind, amount::text AS amount, currency,
                    to_char(at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS at
             FROM udhaar_movements ORDER BY at, idem_key`,
          )
        ).rows,
      ),
  };
}
