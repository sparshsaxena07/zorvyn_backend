import bcrypt from "bcrypt";
import { prisma } from "../../utils/prisma";

/** Shared password for seeded integration users (meets app validation rules). */
export const TEST_USER_PASSWORD = "TestPassword123!";

const ADMIN_EMAIL = "admin-integration@example.com";
const VIEWER_EMAIL = "viewer-integration@example.com";

/**
 * Clears data and inserts two known users. Schema is applied in `global-setup.ts`.
 */
export async function resetAndSeedTestDatabase(): Promise<void> {
  await prisma.transaction.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash(TEST_USER_PASSWORD, 12);
  await prisma.user.createMany({
    data: [
      {
        name: "Test Admin",
        email: ADMIN_EMAIL,
        password: passwordHash,
        role: "ADMIN",
      },
      {
        name: "Test Viewer",
        email: VIEWER_EMAIL,
        password: passwordHash,
        role: "VIEWER",
      },
    ],
  });
}

export const testUsers = {
  adminEmail: ADMIN_EMAIL,
  viewerEmail: VIEWER_EMAIL,
} as const;
