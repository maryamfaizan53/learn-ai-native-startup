// Step 40: Claude now connects with the 2026-07-28 protocol (server/discover, no initialize); older clients still
// send initialize. Both must work through the same HTTP handler the Worker uses.
import { describe, expect, it } from "vitest";
import { createMcpHandler } from "agents/mcp/server";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { buildMcpServer } from "../../src/mcp/server.ts";
import { A, world } from "../tenant/helpers.ts";

async function connectOver(mode: "auto" | "legacy") {
  const w = world();
  const h = createMcpHandler((c: any) => buildMcpServer({ door: w.door, tenant: c.authInfo.extra.tenant, log: () => {} }), { route: "/mcp" });
  const ai = { authInfo: { token: "t", clientId: "c", scopes: [], extra: { tenant: { ctx: A, role: "owner" } } } } as any;
  const methods: string[] = [];
  const fetchFn = async (url: any, init: any) => {
    if (init?.body) methods.push(JSON.parse(String(init.body)).method);
    return h.fetch(new Request(url, init), ai);
  };
  const client = new Client({ name: "era-test", version: "1" }, { versionNegotiation: { mode } } as any);
  await client.connect(new StreamableHTTPClientTransport(new URL("https://example.test/mcp"), { fetch: fetchFn as any }));
  const { tools } = await client.listTools();
  return { methods, tools };
}

describe("MCP over HTTP, both protocol eras", () => {
  it("a 2026-07-28 client (server/discover) connects and lists the tools", async () => {
    const r = await connectOver("auto");
    expect(r.methods[0]).toBe("server/discover");
    expect(r.methods).not.toContain("initialize");
    expect(r.tools.length).toBeGreaterThan(0);
  });
  it("a 2025 client (initialize) still connects", async () => {
    const r = await connectOver("legacy");
    expect(r.methods[0]).toBe("initialize");
    expect(r.tools.length).toBeGreaterThan(0);
  });
});
