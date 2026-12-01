import { defineConfig } from "vitest/config";

// Test stack per docs/06-testing-strategy.md: Vitest 3+ (environment node),
// coverage via v8 with the documented 80% thresholds (06 §7).
export default defineConfig({
  test: {
    include: ["tests/**/*.spec.ts"],
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["src/**"],
      // Entry point: only exercised when the built server is spawned in a
      // dedicated boot test (planned: needs an isolated MONGODB_URL).
      exclude: ["src/server.ts"],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
});
