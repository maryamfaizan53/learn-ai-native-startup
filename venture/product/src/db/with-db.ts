// D1 (step 28): Neon's rule for Workers is one Pool per request, ended when the request is done. withDb opens
// the pool, runs the work, and always ends the pool after the response (waitUntil), even when the work throws.
export async function withDb<D extends { end(): Promise<void> }, T>(open: () => D, waitUntil: (p: Promise<unknown>) => void, work: (db: D) => Promise<T>): Promise<T> {
  const db = open();
  try {
    return await work(db);
  } finally {
    waitUntil(db.end().catch(() => {}));
  }
}

/** Collects every pool a request opens, so the Worker's fetch can end them all after the response. */
export function poolTracker() {
  const opened: Array<{ end(): Promise<void> }> = [];
  return {
    track<D extends { end(): Promise<void> }>(d: D): D { opened.push(d); return d; },
    endAll: () => Promise.all(opened.splice(0).map((d) => d.end().catch(() => {}))).then(() => undefined),
    get size() { return opened.length; },
  };
}
