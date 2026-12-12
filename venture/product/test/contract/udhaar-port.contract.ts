// The contract every UdhaarPort adapter must pass (fake now, native-neon next, any later one too).
// Written once; each adapter file calls runUdhaarPortContract with its own factory.
import { describe, expect, it } from "vitest";
import type { TenantContext, UdhaarPort } from "../../src/dsor/types.ts";

const shopA: TenantContext = { companyId: "shop-a", userId: "owner-a" };
const shopB: TenantContext = { companyId: "shop-b", userId: "owner-b" };

export function runUdhaarPortContract(name: string, make: () => Promise<UdhaarPort>) {
  describe(`UdhaarPort contract: ${name}`, () => {
    it("adds a customer and lists it for the same shop only", async () => {
      const port = await make();
      const c = await port.addCustomer(shopA, "Grocer customer 1");
      expect((await port.listCustomers(shopA)).map((x) => x.id)).toContain(c.id);
      expect(await port.listCustomers(shopB)).toEqual([]);
    });

    it("posts a movement once per idempotency key", async () => {
      const port = await make();
      const c = await port.addCustomer(shopA, "Customer X");
      const m = { key: "msg-1", customerId: c.id, kind: "udhaar" as const, amount: "500.00", currency: "PKR" as const, at: "2026-12-14T10:00:00Z" };
      expect((await port.postMovement(shopA, m)).status).toBe("posted");
      expect((await port.postMovement(shopA, m)).status).toBe("duplicate");
      expect(await port.listMovements(shopA)).toHaveLength(1);
    });

    it("keeps money as exact decimal strings", async () => {
      const port = await make();
      const c = await port.addCustomer(shopA, "Customer Y");
      await port.postMovement(shopA, { key: "k1", customerId: c.id, kind: "udhaar", amount: "0.10", currency: "PKR", at: "2026-12-14T10:00:00Z" });
      await port.postMovement(shopA, { key: "k2", customerId: c.id, kind: "udhaar", amount: "0.20", currency: "PKR", at: "2026-12-14T10:01:00Z" });
      const amounts = (await port.listMovements(shopA)).map((m) => m.amount);
      expect(amounts).toEqual(["0.10", "0.20"]);
    });

    it("never shows one shop's movements or customers to another (cross-tenant)", async () => {
      const port = await make();
      const c = await port.addCustomer(shopA, "Customer Z");
      await port.postMovement(shopA, { key: "k1", customerId: c.id, kind: "udhaar", amount: "100.00", currency: "PKR", at: "2026-12-14T10:00:00Z" });
      expect(await port.listMovements(shopB)).toEqual([]);
      await expect(
        port.postMovement(shopB, { key: "k9", customerId: c.id, kind: "udhaar", amount: "1.00", currency: "PKR", at: "2026-12-14T10:00:00Z" }),
      ).rejects.toThrow(/customer/i);
    });

    it("the same idempotency key in two shops is two different postings", async () => {
      const port = await make();
      const a = await port.addCustomer(shopA, "A1");
      const b = await port.addCustomer(shopB, "B1");
      expect((await port.postMovement(shopA, { key: "same", customerId: a.id, kind: "udhaar", amount: "1.00", currency: "PKR", at: "2026-12-14T10:00:00Z" })).status).toBe("posted");
      expect((await port.postMovement(shopB, { key: "same", customerId: b.id, kind: "udhaar", amount: "1.00", currency: "PKR", at: "2026-12-14T10:00:00Z" })).status).toBe("posted");
    });
  });
}
