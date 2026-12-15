// The end-of-day list (founder, 15 Dec 2026: "list 12 bje jay"). At midnight Karachi the Cron builds each
// shop's list for the day that just ended and queues it in owner_messages, once per shop and day (the key).
// Nothing is sent from here: until the Meta app exists (debt D4) the founder sends queued messages by hand
// (`npm run summaries`), to the owner and staff she chooses. Running it twice queues one message.
import type { Door } from "../dsor/door.ts";
import type { TenantContext } from "../dsor/types.ts";
import { formatDailyList } from "../udhaar/daily-list.ts";

export type DailyListDeps = { door: Door; notify(ctx: TenantContext, key: string, text: string): Promise<void> };

export const dailyListKey = (companyId: string, day: string) => `company-${companyId}-dailylist-${day}`;

/** The day a midnight run lists: the Karachi date one hour before it fired. */
export const listDayFor = (firedAt: Date) => new Date(firedAt.getTime() + 5 * 3600 * 1000 - 3600 * 1000).toISOString().slice(0, 10);

export async function runDailyList(deps: DailyListDeps, p: { companyId: string; day: string }) {
  const system: TenantContext = { companyId: p.companyId, userId: "system:dailylist" };
  const list = await deps.door.dailyList(system, { day: p.day });
  await deps.notify(system, dailyListKey(p.companyId, p.day), formatDailyList(list));
  return { status: "queued" as const, entries: list.entries.length };
}
