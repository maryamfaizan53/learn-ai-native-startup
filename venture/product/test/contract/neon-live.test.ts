// The same contract against the real Neon dev branch. Runs only when DATABASE_URL is set
// (the founder's laptop, .env, dev branch only). Each run uses fresh made-up company ids.
import { randomUUID } from "node:crypto";
import { describe } from "vitest";
import { neonTenantDb } from "../../src/db/neon.ts";
import { createNativeNeonUdhaarPort } from "../../src/dsor/native-neon.ts";
import type { TenantContext, UdhaarPort } from "../../src/dsor/types.ts";
import { runUdhaarPortContract } from "./udhaar-port.contract.ts";

const url = process.env.DATABASE_URL;

// The contract uses the company ids "shop-a" and "shop-b"; prefix them per run so runs never collide.
function prefixed(port: UdhaarPort, run: string): UdhaarPort {
  const c = (ctx: TenantContext) => ({ ...ctx, companyId: `test-${run}-${ctx.companyId}` });
  return {
    listCustomers: (ctx) => port.listCustomers(c(ctx)),
    addCustomer: (ctx, n) => port.addCustomer(c(ctx), n),
    postMovement: (ctx, m) => port.postMovement(c(ctx), m),
    listMovements: (ctx) => port.listMovements(c(ctx)),
  };
}

describe.skipIf(!url)("live Neon dev", () => {
  runUdhaarPortContract("native-neon (live Neon dev)", async () =>
    prefixed(createNativeNeonUdhaarPort(neonTenantDb(url!)), randomUUID().slice(0, 8)),
  );
});
