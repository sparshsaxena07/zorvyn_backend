import request from "supertest";
import { describe, it, expect } from "vitest";
import { app } from "../index";
import { TEST_USER_PASSWORD, testUsers } from "./setup/init-test-db";

async function loginToken(email: string): Promise<string> {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email, password: TEST_USER_PASSWORD })
    .expect(200);
  return res.body.data.token as string;
}

const validTransaction = {
  amount: 42.5,
  type: "EXPENSE",
  category: "Integration",
  date: new Date("2026-01-15T12:00:00.000Z").toISOString(),
  notes: "RBAC test",
};

describe("RBAC POST /api/transactions", () => {
  it("returns 403 for VIEWER", async () => {
    const token = await loginToken(testUsers.viewerEmail);

    const res = await request(app)
      .post("/api/transactions")
      .set("Authorization", `Bearer ${token}`)
      .send(validTransaction)
      .expect(403);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/insufficient|permission/i);
  });

  it("returns 201 for ADMIN", async () => {
    const token = await loginToken(testUsers.adminEmail);

    const res = await request(app)
      .post("/api/transactions")
      .set("Authorization", `Bearer ${token}`)
      .send(validTransaction)
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data.amount).toBe(validTransaction.amount);
    expect(res.body.data.type).toBe("EXPENSE");
    expect(res.body.data.category).toBe("Integration");
  });
});
