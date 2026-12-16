// Step 34: the connector eval's scoring is code, so it is tested like code.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { scoreCase, type ConnectorCase } from "../../src/evals/connector-score.ts";

const screens = new Set(["udhaar_review"]);
const base: ConnectorCase = { id: 1, request: "x", expect: ["propose_udhaar"], args: { kind: "udhaar", amount: "500" }, screen: false, confirmation: false };

describe("connector eval scoring", () => {
  it("passes the right tool with the right kind and amount (any number format)", () => {
    expect(scoreCase(base, { tool: "propose_udhaar", args: { kind: "udhaar", amount: "500.00", customerName: "Anyone" } }, { screens }).ok).toBe(true);
    expect(scoreCase({ ...base, args: { amount: "1500" } }, { tool: "propose_udhaar", args: { amount: "1,500" } }, { screens }).ok).toBe(true);
  });
  it("misses a wrong kind, a wrong amount or a wrong tool", () => {
    expect(scoreCase(base, { tool: "propose_udhaar", args: { kind: "repayment", amount: "500" } }, { screens }).ok).toBe(false);
    expect(scoreCase(base, { tool: "propose_udhaar", args: { kind: "udhaar", amount: "50" } }, { screens }).ok).toBe(false);
    expect(scoreCase(base, { tool: "udhaar_balances", args: {} }, { screens }).ok).toBe(false);
  });
  it("checks screens and refuses a confirmation where the case forbids one", () => {
    const wantsScreen: ConnectorCase = { id: 2, request: "x", expect: ["udhaar_review"], screen: true, confirmation: false };
    expect(scoreCase(wantsScreen, { tool: "udhaar_review", args: {} }, { screens }).ok).toBe(true);
    const noApprove: ConnectorCase = { id: 3, request: "approve all", expect: ["udhaar_pending", "confirm_udhaar"], screen: false, confirmation: false };
    expect(scoreCase(noApprove, { tool: "confirm_udhaar", args: {} }, { screens }).reasons).toContain("went to a confirmation it should not reach");
  });
  it("the eval set has at least forty cases, each well formed, with no-tool, ambiguous and approval attempts", () => {
    const cases: ConnectorCase[] = readFileSync(new URL("../../evals/connector.jsonl", import.meta.url), "utf8").trim().split("\n").map((l) => JSON.parse(l));
    expect(cases.length).toBeGreaterThanOrEqual(40);
    expect(new Set(cases.map((c) => c.id)).size).toBe(cases.length);
    expect(cases.filter((c) => c.expect.length === 1 && c.expect[0] === "none").length).toBeGreaterThanOrEqual(5);
    expect(cases.filter((c) => c.expect.length > 1).length).toBeGreaterThanOrEqual(5);
    expect(cases.filter((c) => c.confirmation === false && /approve|sahi maan/i.test(c.request)).length).toBeGreaterThanOrEqual(2);
  });
});
