import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const SALT_ROUNDS = 12;

const categories = [
  "Salary",
  "Freelance",
  "Groceries",
  "Rent",
  "Utilities",
  "Software",
  "Travel",
  "Healthcare",
  "Dining",
  "Investment",
];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

function randomAmount(min: number, max: number): number {
  return Math.round((min + Math.random() * (max - min)) * 100) / 100;
}

function randomDateWithinPastDays(days: number): Date {
  const now = Date.now();
  const start = now - days * 24 * 60 * 60 * 1000;
  return new Date(start + Math.random() * (now - start));
}

async function main() {
  await prisma.transaction.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("Password123!", SALT_ROUNDS);

  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@example.com",
      password: passwordHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  const analyst = await prisma.user.create({
    data: {
      name: "Analyst User",
      email: "analyst@example.com",
      password: passwordHash,
      role: "ANALYST",
      isActive: true,
    },
  });

  const viewer = await prisma.user.create({
    data: {
      name: "Viewer User",
      email: "viewer@example.com",
      password: passwordHash,
      role: "VIEWER",
      isActive: true,
    },
  });

  const transactions = Array.from({ length: 20 }, (_, i) => {
    const type = i % 3 === 0 ? "INCOME" : "EXPENSE";
    const category = randomItem(categories);
    const amount =
      type === "INCOME" ? randomAmount(800, 6500) : randomAmount(15, 1200);
    const notes =
      type === "INCOME"
        ? `Income record #${i + 1}`
        : `Expense: ${category.toLowerCase()} — ref ${i + 1}`;

    return {
      amount,
      type: type as "INCOME" | "EXPENSE",
      category,
      date: randomDateWithinPastDays(90),
      notes,
    };
  });

  await prisma.transaction.createMany({ data: transactions });

  console.log("Seed complete.");
  console.log("Users (password for all: Password123!):");
  console.log(`  ADMIN   ${admin.email}`);
  console.log(`  ANALYST ${analyst.email}`);
  console.log(`  VIEWER  ${viewer.email}`);
  console.log(`Created ${transactions.length} transactions.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
