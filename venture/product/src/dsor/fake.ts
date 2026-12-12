// In-memory adapter for tests. Same contract as native-neon (test/contract/).
import { fromPaisa, toPaisa } from "../money.ts";
import type { Customer, Movement, TenantContext, UdhaarPort } from "./types.ts";

export function createFakeUdhaarPort(): UdhaarPort {
  const customers = new Map<string, Customer[]>();
  const movements = new Map<string, Movement[]>();
  let next = 1;
  const of = <T>(m: Map<string, T[]>, c: string) => m.get(c) ?? (m.set(c, []), m.get(c)!);

  return {
    async listCustomers(ctx: TenantContext) {
      return of(customers, ctx.companyId).map((c) => ({ ...c }));
    },
    async addCustomer(ctx, name) {
      const c = { id: `cust-${next++}`, name };
      of(customers, ctx.companyId).push(c);
      return { ...c };
    },
    async postMovement(ctx, m) {
      if (!of(customers, ctx.companyId).some((c) => c.id === m.customerId)) throw new Error("customer not found in this company");
      const list = of(movements, ctx.companyId);
      if (list.some((x) => x.key === m.key)) return { status: "duplicate" };
      list.push({ ...m, amount: fromPaisa(toPaisa(m.amount)) });
      return { status: "posted" };
    },
    async listMovements(ctx) {
      return of(movements, ctx.companyId).map((m) => ({ ...m }));
    },
  };
}
