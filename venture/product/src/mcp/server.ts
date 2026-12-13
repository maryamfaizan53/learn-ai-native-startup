// The Claude/ChatGPT face (step 21): an MCP server built per request for one verified member.
// - Tools are the SAME definitions the WhatsApp worker uses (src/tools/udhaar.ts); nothing new lives here
//   except how a person confirms: confirm_udhaar takes no answer from the model. The answer comes from
//   the person through an MCP elicitation ("sahi hai?"), so a model can never confirm an entry by itself.
// - The tenant (person, company, role) was resolved by the tenant module before this server exists, and
//   every tool still checks the role contract here and again in the door.
// - Each call is logged with company, tool and correlation id; never with record contents.
import { z } from "zod";
import { McpServer, acceptedContent, inputRequired } from "@modelcontextprotocol/server";
import { may, type Action } from "../auth/roles.ts";
import { Refused, type Door } from "../dsor/door.ts";
import type { Tenant } from "../tenant/tenant.ts";
import { udhaarTools } from "../tools/udhaar.ts";

export type CallLog = (e: { companyId: string; tool: string; correlationId: string; outcome: "ok" | "refused" | "error" }) => void;
export type McpDeps = { door: Door; tenant: Tenant; log?: CallLog; correlationId?: () => string };

const text = (t: string) => ({ type: "text" as const, text: t });
const confirmAnswer = z.object({ answer: z.enum(["yes", "no", "new_customer"]).describe("haan = yes, nahi = no, new_customer = yeh koi aur shakhs hai") });

export function buildMcpServer(deps: McpDeps) {
  const { door, tenant } = deps;
  const tools = udhaarTools(door);
  const server = new McpServer({ name: "ledger-desk", version: "0.1.0" }, { instructions: "Ledger Desk keeps a small shop's udhaar (credit) book. Every entry is prepared first and posted only after the owner says it is right." });
  const cid = deps.correlationId ?? (() => crypto.randomUUID());

  async function guarded<T>(tool: string, action: Action, work: () => Promise<T>) {
    const correlationId = cid();
    if (!may(tenant.role, action)) {
      deps.log?.({ companyId: tenant.ctx.companyId, tool, correlationId, outcome: "refused" });
      return { isError: true, content: [text("Not allowed: only the shop's owner can do this.")] };
    }
    try {
      const out = await work();
      deps.log?.({ companyId: tenant.ctx.companyId, tool, correlationId, outcome: "ok" });
      return out;
    } catch (e) {
      const refused = e instanceof Refused;
      deps.log?.({ companyId: tenant.ctx.companyId, tool, correlationId, outcome: refused ? "refused" : "error" });
      if (refused) return { isError: true, content: [text(`Not allowed: ${(e as Error).message}`)] };
      throw e;
    }
  }

  const balanceOut = z.object({ asOf: z.string(), balances: z.array(z.object({ name: z.string(), balance: z.string(), currency: z.literal("PKR"), entries: z.number(), entryKeys: z.array(z.string()) })) });
  server.registerTool("udhaar_balances", {
    title: "Udhaar balances",
    description: tools.udhaar_balances.description + " Use for 'kis ka kitna baaki hai', 'who owes me', a customer's balance. Not for adding an entry.",
    inputSchema: tools.udhaar_balances.input,
    outputSchema: balanceOut,
    annotations: { readOnlyHint: true },
  }, async () => guarded("udhaar_balances", "udhaar_balances", async () => {
    const r = await tools.udhaar_balances.run(tenant.ctx, {});
    const lines = r.balances.map((b) => `${b.name}: Rs ${b.balance} (${b.entries} entries)`);
    // Customer names are data: they go out as plain text and structured fields, never as instructions.
    return { content: [text(`Udhaar as of ${r.asOf}:\n${lines.join("\n") || "No one owes anything."}`)], structuredContent: r };
  }));

  server.registerTool("udhaar_pending", {
    title: "Entries waiting for the owner",
    description: "Entries prepared but not yet confirmed by the owner, oldest first. Read-only.",
    inputSchema: z.strictObject({}),
    annotations: { readOnlyHint: true },
  }, async () => guarded("udhaar_pending", "udhaar_balances", async () => {
    const p = await door.pending(tenant.ctx);
    return { content: [text(p.map((x, i) => `${i + 1}. ${x.question} (id ${x.proposalId})`).join("\n") || "Nothing is waiting.")], structuredContent: { pending: p } };
  }));

  server.registerTool("propose_udhaar", {
    title: "Prepare an udhaar entry",
    description: tools.propose_udhaar.description + " Use when the owner says a customer took goods on credit or paid back. Then call confirm_udhaar so the owner can say if it is right.",
    inputSchema: tools.propose_udhaar.input,
    annotations: { readOnlyHint: true, openWorldHint: false },
  }, async (args) => guarded("propose_udhaar", "propose_udhaar", async () => {
    const r = await tools.propose_udhaar.run(tenant.ctx, args);
    return { content: [text(`${r.question} (id ${r.proposalId}). Nothing is posted until the owner confirms.`)], structuredContent: r };
  }));

  server.registerTool("confirm_udhaar", {
    title: "Ask the owner to confirm an entry",
    description: "Asks the owner, in the app, whether a prepared entry is right, and posts it once only if they say yes. You cannot answer for the owner.",
    inputSchema: z.strictObject({ proposalId: z.string().min(1) }),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
  }, async ({ proposalId }, ctx) => guarded("confirm_udhaar", "confirm_udhaar", async () => {
    const waiting = (await door.pending(tenant.ctx)).find((p) => p.proposalId === proposalId);
    if (!waiting) return { isError: true, content: [text("That entry is not waiting for confirmation (wrong id, another shop's, or already done).")] };
    const said = acceptedContent(ctx.mcpReq.inputResponses, "confirm", confirmAnswer);
    if (!said) return inputRequired({ inputRequests: { confirm: inputRequired.elicit({ message: waiting.question, requestedSchema: confirmAnswer }) } });
    const r = await tools.confirm_udhaar.run(tenant.ctx, { proposalId, answer: said.answer });
    return { content: [text(r.status === "posted" ? "Recorded." : r.status === "discarded" ? "Not recorded." : `Status: ${r.status}`)], structuredContent: r };
  }));

  return server;
}
