// Cloudflare Worker entry with one Durable Object per conversation (step 18). NOT deployed yet:
// deploying needs the founder's yes. Until step 20 the shop is a fixed made-up test company and the
// route is not exposed to anyone; step 20 replaces TEST_CTX with the verified sign-in / linked number.
import { DurableObject, WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from "cloudflare:workers";
import { BACKGROUND_CONTEXT } from "@earendil-works/chord/context";
import { createModels } from "@earendil-works/pi-ai";
import { groqProvider } from "@earendil-works/pi-ai/providers/groq";
import type { Wake } from "@earendil-works/pi-durable";
import { openDurableObjectSqliteStorage } from "@earendil-works/pi-durable/storage/sqlite/cloudflare";
import { neonTenantDb } from "../db/neon.ts";
import { createMemoryAuthority } from "../dsor/authority.ts";
import { createDoor } from "../dsor/door.ts";
import { createNeonDoorStore } from "../dsor/store-neon.ts";
import { createNativeNeonUdhaarPort } from "../dsor/native-neon.ts";
import type { TenantContext } from "../dsor/types.ts";
import { openUdhaarWorker } from "../pi/udhaar-worker.ts";
import { closeId, isLastDayInKarachi, karachiPeriod, runUdhaarClose, type CloseParams } from "../process/udhaar-close.ts";
import { karachiDay, reminderId, runMorningReminder } from "../process/morning-reminder.ts";
import { createNeonOwnerMessages } from "../process/owner-messages.ts";
import { createNeonCaseFile } from "../ssor/case-file-neon.ts";
import { Coordinator as CoordinatorLogic, type Kv } from "../coordinator/coordinator.ts";
import { verifyWebhook } from "../webhook/verify.ts";
import { createNeonAcceptOnce } from "../events/accept-once-neon.ts";

export interface Env {
  CONVERSATION: DurableObjectNamespace<Conversation>;
  DATABASE_URL: string; // Neon dev branch, a secret (wrangler secret put), never in a file
  GROQ_API_KEY: string; // read by pi-ai from process.env (nodejs_compat)
  MODEL_ID: string; // e.g. openai/gpt-oss-120b
  UDHAAR_CLOSE: Workflow<CloseParams>;
  MORNING_REMINDER: Workflow<{ companyId: string; day: string }>;
  COORDINATOR: DurableObjectNamespace<WorkerCoordinator>;
  WALLET_WEBHOOK_SECRET: string; // a secret, never in a file
  // Founder, 13 Dec 2026: "mjhe free me karna hai sub". Tokens a day, kept under Groq's free-plan 200K tokens/day
  // for gpt-oss-120b (checked 13 Dec 2026 on console.groq.com/docs/rate-limits), so nothing is ever paid.
  DAILY_TOKEN_CAP: string;
}

/** One coordinator per worker: the day's budget, a lock per company and period, and a stop switch. */
export class WorkerCoordinator extends DurableObject<Env> {
  #logic = new CoordinatorLogic(
    {
      get: <T>(k: string) => this.ctx.storage.get<T>(k),
      put: <T>(k: string, v: T) => this.ctx.storage.put(k, v),
      delete: async (k: string) => { await this.ctx.storage.delete(k); },
    } satisfies Kv,
    { dailyCap: Number(this.env.DAILY_TOKEN_CAP || "180000") },
  );
  mayStart() { return this.#logic.mayStart(); }
  spend(day: string, amount: number) { return this.#logic.spend(day, amount); }
  lock(resource: string, holder: string) { return this.#logic.lock(resource, holder); }
  release(resource: string, holder: string) { return this.#logic.release(resource, holder); }
  stop(reason: string) { return this.#logic.stop(reason); }
  resume() { return this.#logic.resume(); }
}

const TEST_CTX: TenantContext = { companyId: "test-shop-1", userId: "test-owner-1" }; // made-up, until step 20
const SHOPS = [TEST_CTX.companyId]; // step 20 reads the signed-up shops from Neon
const WALLET_ACCOUNTS: Record<string, string> = { "test-wallet-1": TEST_CTX.companyId }; // made-up; step 20 moves this to Neon
const testAuthority = () => createMemoryAuthority({ [TEST_CTX.companyId]: { [TEST_CTX.userId]: "owner", "system:close": "system" } });

/** Month-end udhaar close (founder's choice 2-d). Started by the Cron below with a stable id. */
export class UdhaarClose extends WorkflowEntrypoint<Env, CloseParams> {
  async run(event: Readonly<WorkflowEvent<CloseParams>>, step: WorkflowStep) {
    const db = neonTenantDb(this.env.DATABASE_URL);
    const authority = testAuthority();
    const door = createDoor({ port: createNativeNeonUdhaarPort(db), store: createNeonDoorStore(db), authority });
    return runUdhaarClose(step as any, { door, authority, caseFile: createNeonCaseFile(db), notify: createNeonOwnerMessages(db).notify, now: () => new Date() }, event.payload);
  }
}

/** Morning reminder (founder's choice 3-d). */
export class MorningReminder extends WorkflowEntrypoint<Env, { companyId: string; day: string }> {
  async run(event: Readonly<WorkflowEvent<{ companyId: string; day: string }>>, step: WorkflowStep) {
    const db = neonTenantDb(this.env.DATABASE_URL);
    return runMorningReminder(step as any, { notify: createNeonOwnerMessages(db).notify }, event.payload);
  }
}

/** Create a workflow instance with a stable id; a second start finds the first and does nothing. */
async function startOnce<P>(wf: Workflow<P>, id: string, params: P) {
  try {
    await wf.create({ id, params });
  } catch (e) {
    if (!/already exists|duplicate/i.test(String(e))) throw e;
  }
}

export class Conversation extends DurableObject<Env> {
  #worker!: Awaited<ReturnType<typeof openUdhaarWorker>>;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    void ctx.blockConcurrencyWhile(async () => {
      const fallback = Date.now() + 60_000; // armed before anything can throw
      const current = await ctx.storage.getAlarm();
      if (current === null || current > fallback) await ctx.storage.setAlarm(fallback);
      const models = createModels();
      models.setProvider(groqProvider());
      const db = neonTenantDb(env.DATABASE_URL);
      const door = createDoor({
        port: createNativeNeonUdhaarPort(db),
        store: createNeonDoorStore(db),
        authority: testAuthority(),
      });
      this.#worker = await openUdhaarWorker({
        storage: await openDurableObjectSqliteStorage(ctx.storage),
        models,
        model: { provider: "groq", modelId: env.MODEL_ID },
        door,
        ctx: TEST_CTX,
        onWake: (wake: Wake) => void this.#arm(wake).catch(() => ctx.abort("Alarm write failed")),
      });
      await this.#arm(this.#worker.harness.wake());
      this.#worker.resume();
    });
  }

  override async alarm(): Promise<void> {
    await this.#arm({ ...this.#worker.harness.wake(), active: true });
    this.#worker.resume();
  }

  async message(text: string, messageId: string): Promise<string> {
    await this.#arm({ ...this.#worker.harness.wake(), active: true });
    return this.#worker.handle(text, messageId);
  }

  async #arm(wake: Wake): Promise<void> {
    const heartbeat = wake.active ? Date.now() + 60_000 : undefined;
    const at = heartbeat === undefined || wake.at === undefined ? (heartbeat ?? wake.at) : Math.min(heartbeat, wake.at);
    if (at === undefined) await this.ctx.storage.deleteAlarm();
    else await this.ctx.storage.setAlarm(at);
  }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    // A simulated wallet webhook: the signature is checked FIRST, then the event is accepted once and
    // recorded in the case file as observed (the wallet is the authority on its payments). It never posts
    // a repayment by itself: the owner still confirms.
    if (req.method === "POST" && url.pathname === "/webhook/wallet") {
      const body = await req.text();
      const v = await verifyWebhook(env.WALLET_WEBHOOK_SECRET, { timestamp: req.headers.get("x-timestamp"), signature: req.headers.get("x-signature") }, body);
      if (!v.ok) return new Response("refused", { status: 401 });
      const ev = JSON.parse(body) as { eventId: string; account: string; amount: string; currency: string };
      const companyId = WALLET_ACCOUNTS[ev.account]; // our own mapping of the sender's account, never the body's word
      if (!companyId) return new Response("unknown account", { status: 404 });
      const db = neonTenantDb(env.DATABASE_URL);
      const ctx = { companyId, userId: "system:wallet" };
      await createNeonAcceptOnce(db).handle(ctx, "wallet-webhook", ev.eventId, async () => {
        const cf = createNeonCaseFile(db);
        const matter = `udhaar-close:${karachiPeriod(new Date())}`;
        await cf.openMatter(ctx, matter, "udhaar-close");
        await cf.observed(ctx, matter, { what: `wallet payment received ${ev.amount} ${ev.currency}`, evidenceId: `wallet:${ev.eventId}` }, new Date().toISOString());
      });
      return new Response("ok");
    }
    // No other public route until step 20 (sign-in and the WhatsApp door). Conversation objects are named
    // company:<companyId>:conversation:<conversationId>, with the company from the verified caller only.
    return new Response("Ledger Desk: not open yet", { status: 404 });
  },
  // Two Cron Triggers (wrangler.jsonc): 18:00 UTC = 11 PM Karachi (month-end close, only on the last day),
  // 03:00 UTC = 8 AM Karachi (morning reminder).
  async scheduled(controller: ScheduledController, env: Env): Promise<void> {
    const at = new Date(controller.scheduledTime);
    const coordinator = env.COORDINATOR.get(env.COORDINATOR.idFromName("udhaar-worker"));
    if (!(await coordinator.mayStart()).ok) return; // the stop switch halts new work
    for (const shop of SHOPS) {
      if (controller.cron === "0 18 * * *" && isLastDayInKarachi(at)) {
        const period = karachiPeriod(at);
        await startOnce(env.UDHAAR_CLOSE, closeId(shop, period), { companyId: shop, period });
      }
      if (controller.cron === "0 3 * * *") await startOnce(env.MORNING_REMINDER, reminderId(shop, at), { companyId: shop, day: karachiDay(at) });
    }
  },
} satisfies ExportedHandler<Env>;

export const conversationName = (ctx: TenantContext, conversationId: string) => `company:${ctx.companyId}:conversation:${conversationId}`;
