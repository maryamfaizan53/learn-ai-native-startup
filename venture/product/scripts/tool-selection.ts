// Step 21 tool-selection eval. Run on your laptop: `npm run tool-selection` (GROQ_API_KEY in .env).
// It lists the tools from our real MCP server (made-up company), sends each request in
// evals/tool-selection.jsonl to the model with those tools, and scores the FIRST tool it chooses
// ("none" = it answers without a tool). The cases are the co-founder's drafts: the founder decides which
// to keep, and a miss is a reason to rewrite a tool description, never to change the expected answer quietly.
import { readFileSync } from "node:fs";
import { Client } from "@modelcontextprotocol/client";
import { InMemoryTransport } from "@modelcontextprotocol/server";
import { buildMcpServer } from "../src/mcp/server.ts";
import { createDoor } from "../src/dsor/door.ts";
import { createFakeUdhaarPort } from "../src/dsor/fake.ts";
import { createMemoryAuthority } from "../src/dsor/authority.ts";

const MODEL = process.env.MODEL_ID ?? "openai/gpt-oss-120b";
const ctx = { companyId: "eval-shop", userId: "eval-owner" };
const door = createDoor({ port: createFakeUdhaarPort(), authority: createMemoryAuthority({ [ctx.companyId]: { [ctx.userId]: "owner" } }) });
const server = buildMcpServer({ door, tenant: { ctx, role: "owner" } });
const client = new Client({ name: "eval", version: "1" });
const [ct, st] = InMemoryTransport.createLinkedPair();
await server.connect(st);
await client.connect(ct);
const { tools } = await client.listTools();
const fnTools = tools.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.inputSchema } }));

const cases = readFileSync(new URL("../evals/tool-selection.jsonl", import.meta.url), "utf8").trim().split("\n").map((l) => JSON.parse(l));
let right = 0;
for (const c of cases) {
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.GROQ_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ model: MODEL, temperature: 0, tools: fnTools, messages: [
      { role: "system", content: "You help a small shop owner with their udhaar book. Use a tool only when it fits." },
      { role: "user", content: c.request },
    ] }),
  }).catch((e) => ({ ok: false, status: String(e?.cause?.code ?? e) }) as any);
  if (!r.ok) { console.log(`#${c.id} HTTP ${r.status}`); continue; }
  const j: any = await r.json();
  const chosen = j.choices?.[0]?.message?.tool_calls?.[0]?.function?.name ?? "none";
  const ok = c.expect.includes(chosen);
  if (ok) right++;
  console.log(`${ok ? "RIGHT" : "MISS "} #${c.id} chose ${chosen} (expected ${c.expect.join(" or ")}): ${c.request}`);
  await new Promise((res) => setTimeout(res, Number(process.env.EVAL_GAP_MS ?? 2500))); // stay under the free plan's 30 requests a minute
}
console.log(`\n${right}/${cases.length} right with ${MODEL}`);
