// Step 43: the founder reviews passed lessons, ADMIN_TOKEN only (off unless configured). Approving writes the lesson
// into that shop's memory; nothing reaches memory without this step. Each decision is audited in the shop's log.
//   POST /admin/lessons {"action":"list","companyId":"...","state":"passed"}
//   POST /admin/lessons {"action":"approve"|"reject","companyId":"...","id":"lesson-2026-12-21-1"}
//   POST /admin/lessons {"action":"run","companyId":"...","day":"2026-12-21"}   -> one learning run now
import { z } from "zod";
import { sameSecret } from "../deletion/forget-route.ts";
import type { LearningStore } from "./learning.ts";

const Body = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("list"), companyId: z.string().min(1).max(80), state: z.enum(["proposed", "passed", "failed", "needs_expert", "approved", "rejected"]).optional() }),
  z.strictObject({ action: z.enum(["approve", "reject"]), companyId: z.string().min(1).max(80), id: z.string().regex(/^lesson-\d{4}-\d{2}-\d{2}-\d+$/) }),
  z.strictObject({ action: z.literal("run"), companyId: z.string().min(1).max(80), day: z.iso.date() }),
]);

export type LessonsDeps = {
  store: () => LearningStore;
  audit: (companyId: string, detail: Record<string, string>) => Promise<void>;
  runNow: (companyId: string, day: string) => Promise<unknown>;
};

export async function lessonsRoute(adminToken: string | undefined, deps: LessonsDeps, req: Request): Promise<Response> {
  if (!adminToken || adminToken.length < 32) return new Response("not found", { status: 404 });
  const given = req.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  if (req.method !== "POST" || !(await sameSecret(given, adminToken))) return new Response("refused", { status: 401 });
  const b = Body.safeParse(await req.json().catch(() => null));
  if (!b.success) return new Response("bad input", { status: 400 });
  const ctx = { companyId: b.data.companyId, userId: "founder:admin" };
  switch (b.data.action) {
    case "list": return Response.json(await deps.store().candidates(ctx, b.data.state));
    case "run": return Response.json(await deps.runNow(b.data.companyId, b.data.day));
    default: {
      const r = await deps.store().decide(ctx, b.data.id, b.data.action, "founder:admin");
      if (r.status === "approved" || r.status === "rejected") await deps.audit(b.data.companyId, { what: "lesson", id: b.data.id, decision: r.status });
      return Response.json(r);
    }
  }
}
