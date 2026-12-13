import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // PGlite (Postgres in WASM) takes 2 to 6 seconds to start on a laptop, more than vitest's 5 s default.
    // This only allows more time; no assertion changes.
    testTimeout: 30_000,
  },
});
