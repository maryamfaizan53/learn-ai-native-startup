// Step 28, sprint 1 (founder's "41a", 14 Dec 2026): D1 and D2, each with a test written first.
import { describe, expect, it } from "vitest";
import { Coordinator, memoryKv } from "../../src/coordinator/coordinator.ts";
import { withDb } from "../../src/db/with-db.ts";

describe("D2: one shop can't use up the day's model budget for every shop", () => {
  it("a shop over its own cap is refused while another shop still gets answers", async () => {
    const c = new Coordinator(memoryKv(), { dailyCap: 1000, perCompanyCap: 300 });
    expect(await c.allow("2026-12-14", "shop-a")).toEqual({ ok: true });
    await c.record("2026-12-14", "shop-a", 350);
    expect(await c.allow("2026-12-14", "shop-a")).toEqual({ ok: false, reason: "shop_cap" });
    expect(await c.allow("2026-12-14", "shop-b")).toEqual({ ok: true });
    expect(await c.allow("2026-12-15", "shop-a")).toEqual({ ok: true }); // a new day
  });
  it("the worker-wide cap still holds, and the stop switch wins", async () => {
    const c = new Coordinator(memoryKv(), { dailyCap: 500, perCompanyCap: 300 });
    await c.record("2026-12-14", "shop-a", 250);
    await c.record("2026-12-14", "shop-b", 260);
    expect(await c.allow("2026-12-14", "shop-c")).toEqual({ ok: false, reason: "daily_cap" });
    await c.stop("founder pressed stop");
    expect(await c.allow("2026-12-15", "shop-c")).toEqual({ ok: false, reason: "stopped" });
  });
});

describe("D1: a request's database pool is always closed", () => {
  it("closes the pool after the work, and also when the work throws", async () => {
    let ended = 0;
    const later: Promise<unknown>[] = [];
    const open = () => ({ withTenant: async () => undefined as any, end: async () => { ended++; } });
    const waitUntil = (p: Promise<unknown>) => { later.push(p); };
    expect(await withDb(open, waitUntil, async () => "answer")).toBe("answer");
    await expect(withDb(open, waitUntil, async () => { throw new Error("boom"); })).rejects.toThrow("boom");
    await Promise.all(later);
    expect(ended).toBe(2);
  });
});

import { poolTracker } from "../../src/db/with-db.ts";
describe("D1: the Worker's fetch ends every pool a request opened", () => {
  it("ends all tracked pools once, even if one end fails", async () => {
    const t = poolTracker();
    let ended = 0;
    t.track({ end: async () => { ended++; } });
    t.track({ end: async () => { ended++; throw new Error("already closed"); } });
    await t.endAll();
    await t.endAll(); // nothing left to end
    expect(ended).toBe(2);
    expect(t.size).toBe(0);
  });
});
