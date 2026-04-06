import { execSync } from "child_process";

/** Must match `test.env.DATABASE_URL` in `vitest.config.ts` and Prisma SQLite path (`prisma/test.db`). */
const TEST_DATABASE_URL = "file:./test.db";

/**
 * Runs once before all test workers so the Prisma CLI targets the test SQLite file
 * (not `DATABASE_URL` from `.env`).
 */
export default function globalSetup(): void {
  execSync("npx prisma db push --skip-generate", {
    cwd: process.cwd(),
    stdio: "pipe",
    env: {
      ...process.env,
      DATABASE_URL: TEST_DATABASE_URL,
    },
  });
}
