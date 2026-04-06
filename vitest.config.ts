import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globalSetup: ["./src/__tests__/setup/global-setup.ts"],
    setupFiles: ["./src/__tests__/setup/vitest-setup.ts"],
    env: {
      DATABASE_URL: "file:./test.db",
      JWT_SECRET: "integration-test-jwt-secret-min-16",
      NODE_ENV: "test",
    },
    maxWorkers: 1,
    fileParallelism: false,
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
