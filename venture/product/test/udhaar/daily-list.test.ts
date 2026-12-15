// The end-of-day list (founder's decision, 15 Dec 2026: "list bana lete hain"; 4 of 5 shops asked for it in step 14).
import { describe, expect, it } from "vitest";
import { createFakeUdhaarPort } from "../../src/dsor/fake.ts";
import { createDoor, Refused } from "../../src/dsor/door.ts";
import { createMemoryAuthority } from "../../src/dsor/authority.ts";
import { formatDailyList } from "../../src/udhaar/daily-list.ts";

const owner = { companyId: "shop-a", userId: "owner-a" };
const staff = { companyId: "shop-a", userId: "staff-a" };
const otherOwner = { companyId: "shop-b", userId: "owner-b" };

function setup() {
  let clock = new Date("2026-12-14T10:00:00Z"); // 3 PM Karachi
  const port = createFakeUdhaarPort();
  const authority = createMemoryAuthority({ "shop-a": { "owner-a": "owner", "staff-a": "staff" }, "shop-b": { "owner-b": "owner" } });
  const door = createDoor({ port, authority, now: () => clock });
  const add = async (ctx: typeof owner, id: string, name: string, kind: "udhaar" | "repayment", amount: string, answer: "yes" | "no" | null = "yes") => {
    const p = await door.proposeUdhaar(ctx, { messageId: id, customerName: name, kind, amount });
    if (answer) await door.confirmUdhaar(ctx, { proposalId: p.proposalId, answer });
  };
  return { door, add, setClock: (d: string) => (clock = new Date(d)) };
}

describe("daily list", () => {
  it("lists today's confirmed entries with exact totals, and counts the ones still waiting", async () => {
    const { door, add } = setup();
    await add(owner, "m1", "Customer One", "udhaar", "500");
    await add(owner, "m2", "Customer Two", "udhaar", "250.50");
    await add(owner, "m3", "Customer One", "repayment", "200");
    await add(owner, "m4", "Customer Three", "udhaar", "999", "no"); // refused: never listed
    await add(owner, "m5", "Customer Two", "repayment", "50", null); // still waiting for "sahi hai?"
    const list = await door.dailyList(owner);
    expect(list.entries.map((e) => [e.name, e.kind, e.amount])).toEqual([
      ["Customer One", "udhaar", "500.00"],
      ["Customer Two", "udhaar", "250.50"],
      ["Customer One", "repayment", "200.00"],
    ]);
    expect(list.totals).toEqual({ udhaar: "750.50", repayment: "200.00", currency: "PKR" });
    expect(list.waiting).toBe(1);
    const text = formatDailyList(list);
    expect(text).toContain("Rs 750.50");
    expect(text).toContain("1 entry abhi jawab ka intezar");
  });

  it("uses the shop's business day, which ends at 4 AM Karachi time", async () => {
    const { door, add, setClock } = setup();
    setClock("2026-12-14T21:30:00Z"); // 2:30 AM Karachi on the 15th: still the 14th's business day
    await add(owner, "late", "Customer One", "udhaar", "100");
    setClock("2026-12-14T23:30:00Z"); // 4:30 AM Karachi: a new day
    await add(owner, "next", "Customer One", "udhaar", "300");
    expect((await door.dailyList(owner)).entries.map((e) => e.key)).toEqual(["next"]);
    setClock("2026-12-14T22:00:00Z");
    expect((await door.dailyList(owner)).entries.map((e) => e.key)).toEqual(["late"]);
  });

  it("an empty day says so instead of sending nothing", async () => {
    const { door } = setup();
    expect(formatDailyList(await door.dailyList(owner))).toContain("Aaj koi entry nahi");
  });

  it("never shows another shop's entries", async () => {
    const { door, add } = setup();
    await add(otherOwner, "b1", "Customer B", "udhaar", "700");
    expect((await door.dailyList(owner)).entries).toEqual([]);
  });

  it("staff may not see it (default until the founder chooses), and the refusal is recorded", async () => {
    const { door } = setup();
    await expect(door.dailyList(staff)).rejects.toBeInstanceOf(Refused);
    const refused = (await door.decisions(owner)).filter((d) => d.operation === "daily_list" && d.outcome === "refused");
    expect(refused).toHaveLength(1);
  });
});
