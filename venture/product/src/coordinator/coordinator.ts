// The coordinator: one strongly consistent object per worker (a Durable Object in production) holding the
// day's model budget in TOKENS (founder, 13 Dec 2026: "mjhe free me karna hai sub": stay inside the free tier),
// day's model budget, one lock per company and period, and a stop switch that halts new work.
// The logic takes a small key-value store so it runs on a DO's storage or in memory for tests.
export interface Kv {
  get<T>(key: string): Promise<T | undefined>;
  put<T>(key: string, value: T): Promise<void>;
  delete(key: string): Promise<void>;
}
export function memoryKv(): Kv {
  const m = new Map<string, unknown>();
  return {
    async get<T>(k: string) { return structuredClone(m.get(k)) as T | undefined; },
    async put<T>(k: string, v: T) { m.set(k, structuredClone(v)); },
    async delete(k: string) { m.delete(k); },
  };
}

export class Coordinator {
  constructor(private kv: Kv, private opts: { dailyCap: number }) {}

  async mayStart(): Promise<{ ok: true } | { ok: false; reason: string }> {
    const stopped = await this.kv.get<string>("stopped");
    return stopped ? { ok: false, reason: stopped } : { ok: true };
  }
  /** Records spend for a day; false (and nothing recorded) if stopped or over the budget. */
  async spend(day: string, amount: number): Promise<boolean> {
    if (!(await this.mayStart()).ok) return false;
    const key = `spend:${day}`;
    const so_far = (await this.kv.get<number>(key)) ?? 0;
    if (so_far + amount > this.opts.dailyCap) return false;
    await this.kv.put(key, so_far + amount);
    return true;
  }
  async lock(resource: string, holder: string): Promise<boolean> {
    const current = await this.kv.get<string>(`lock:${resource}`);
    if (current && current !== holder) return false;
    await this.kv.put(`lock:${resource}`, holder);
    return true;
  }
  async release(resource: string, holder: string): Promise<void> {
    if ((await this.kv.get<string>(`lock:${resource}`)) === holder) await this.kv.delete(`lock:${resource}`);
  }
  async stop(reason: string) { await this.kv.put("stopped", reason); }
  async resume() { await this.kv.delete("stopped"); }
}
