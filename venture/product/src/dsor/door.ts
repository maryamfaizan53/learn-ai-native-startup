// The governed door (DSoR) for slice 2. Every operation runs one pipeline, in order:
// identity -> company -> authority re-checked -> permission (denied by default) -> idempotency ->
// fresh state -> controls -> decision recorded (refusals too) -> intent before any side effect -> port.
// It follows the DSoR specification's section 21 ideas; it is not a conformance claim.
// Proposals and the decision log are in memory for now: step 19 moves them into the case file in Neon.
import { fromPaisa, rupees, toPaisa } from "../money.ts";
import { matchName } from "../udhaar/names.ts";
import type { Authority, Role } from "./authority.ts";
import type { MovementKind, TenantContext, UdhaarPort } from "./types.ts";

export type Operation = "propose_udhaar" | "confirm_udhaar" | "udhaar_balances";
// Role contract "a" (founder, 12 Dec 2026): only the owner. Anything not listed is denied.
const PERMISSIONS: Record<Operation, readonly Role[]> = {
  propose_udhaar: ["owner"],
  confirm_udhaar: ["owner"],
  udhaar_balances: ["owner"],
};

export type Decision = { at: string; operation: Operation; userId: string; outcome: "allowed" | "refused" | "intent" | "posted" | "duplicate" | "discarded" | "outcome_unknown"; reason?: string; ref?: string };

type Proposal = {
  id: string;
  messageId: string;
  name: string;
  kind: MovementKind;
  amount: string;
  match: ReturnType<typeof matchName>;
  state: "pending" | "posted" | "discarded" | "unknown";
};

export class Refused extends Error {}

export function createDoor(opts: { port: UdhaarPort; authority: Authority; now?: () => Date }) {
  const { port, authority } = opts;
  const now = opts.now ?? (() => new Date());
  const decisions = new Map<string, Decision[]>();
  const proposals = new Map<string, Map<string, Proposal>>(); // company -> messageId -> proposal
  const log = (ctx: TenantContext, d: Omit<Decision, "at" | "userId">) => {
    const list = decisions.get(ctx.companyId) ?? (decisions.set(ctx.companyId, []), decisions.get(ctx.companyId)!);
    list.push({ at: now().toISOString(), userId: ctx.userId, ...d });
  };
  const proposalsOf = (c: string) => proposals.get(c) ?? (proposals.set(c, new Map()), proposals.get(c)!);

  async function admit(ctx: TenantContext, operation: Operation) {
    if (!ctx?.companyId || !ctx?.userId) throw new Refused("not allowed: no verified identity");
    const role = await authority.roleOf(ctx.companyId, ctx.userId); // re-checked every call
    if (!role || !PERMISSIONS[operation].includes(role)) {
      log(ctx, { operation, outcome: "refused", reason: role ? `role ${role}` : "not a member" });
      throw new Refused(`not allowed: ${operation}`);
    }
  }

  return {
    decisions: (ctx: TenantContext) => [...(decisions.get(ctx.companyId) ?? [])],
    /** Entries waiting for the owner's answer, oldest first. Read-only. */
    pending: (ctx: TenantContext) => [...proposalsOf(ctx.companyId).values()].filter((p) => p.state === "pending").map(describe),

    async proposeUdhaar(ctx: TenantContext, input: { messageId: string; customerName: string; kind: MovementKind; amount: string }) {
      await admit(ctx, "propose_udhaar");
      const amount = fromPaisa(toPaisa(input.amount));
      if (toPaisa(amount) <= 0n) {
        log(ctx, { operation: "propose_udhaar", outcome: "refused", reason: "amount must be above zero" });
        throw new Refused("amount must be above zero");
      }
      const mine = proposalsOf(ctx.companyId);
      const seen = mine.get(input.messageId); // idempotency: the same message is the same proposal
      if (seen) return describe(seen);
      const match = matchName(input.customerName, await port.listCustomers(ctx)); // fresh state
      const p: Proposal = { id: `${ctx.companyId}:${input.messageId}`, messageId: input.messageId, name: input.customerName.trim(), kind: input.kind, amount, match, state: "pending" };
      mine.set(input.messageId, p);
      log(ctx, { operation: "propose_udhaar", outcome: "allowed", ref: p.id });
      return describe(p);
    },

    async confirmUdhaar(ctx: TenantContext, input: { proposalId: string; answer: "yes" | "no" | "new_customer" }) {
      await admit(ctx, "confirm_udhaar");
      const p = [...proposalsOf(ctx.companyId).values()].find((x) => x.id === input.proposalId);
      if (!p) {
        log(ctx, { operation: "confirm_udhaar", outcome: "refused", reason: "proposal not found", ref: input.proposalId });
        throw new Refused("proposal not found");
      }
      if (p.state === "posted") return { status: "already_posted" as const };
      if (p.state === "unknown") return { status: "OUTCOME_UNKNOWN" as const }; // a person settles it, never a retry
      if (p.state === "discarded") return { status: "discarded" as const };
      if (input.answer === "no") {
        p.state = "discarded";
        log(ctx, { operation: "confirm_udhaar", outcome: "discarded", ref: p.id });
        return { status: "discarded" as const };
      }
      log(ctx, { operation: "confirm_udhaar", outcome: "intent", ref: p.id }); // intent before any side effect
      try {
        let customerId: string;
        if (p.match.kind === "exact") customerId = p.match.id;
        else if (p.match.kind === "similar" && input.answer === "yes") customerId = p.match.id;
        else customerId = (await port.addCustomer(ctx, p.name)).id;
        const r = await port.postMovement(ctx, { key: p.messageId, customerId, kind: p.kind, amount: p.amount, currency: "PKR", at: now().toISOString() });
        p.state = "posted";
        log(ctx, { operation: "confirm_udhaar", outcome: r.status === "posted" ? "posted" : "duplicate", ref: p.id });
        return { status: r.status === "posted" ? ("posted" as const) : ("already_posted" as const) };
      } catch {
        p.state = "unknown";
        log(ctx, { operation: "confirm_udhaar", outcome: "outcome_unknown", ref: p.id });
        return { status: "OUTCOME_UNKNOWN" as const };
      }
    },

    async balances(ctx: TenantContext) {
      await admit(ctx, "udhaar_balances");
      const [customers, movements] = await Promise.all([port.listCustomers(ctx), port.listMovements(ctx)]);
      log(ctx, { operation: "udhaar_balances", outcome: "allowed" });
      const asOf = now().toISOString();
      const balances = customers
        .map((c) => {
          const mine = movements.filter((m) => m.customerId === c.id);
          const total = mine.reduce((s, m) => s + (m.kind === "udhaar" ? toPaisa(m.amount) : -toPaisa(m.amount)), 0n);
          return { name: c.name, balance: fromPaisa(total), currency: "PKR" as const, entries: mine.length, entryKeys: mine.map((m) => m.key) };
        })
        .filter((b) => b.entries > 0);
      return { asOf, balances };
    },
  };

  function describe(p: Proposal) {
    const what = p.kind === "udhaar" ? `${p.name} ne ${rupees(p.amount)} ka udhaar liya` : `${p.name} ne ${rupees(p.amount)} wapas diye`;
    const question = p.match.kind === "similar" ? `${what}. ${p.match.name} wale hi? sahi hai?` : `${what}. sahi hai?`;
    return { proposalId: p.id, question, state: p.state };
  }
}

export type Door = ReturnType<typeof createDoor>;
