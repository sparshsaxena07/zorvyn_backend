import request from "supertest";
import { describe, it, expect } from "vitest";
import { app } from "../index";
import { TEST_USER_PASSWORD, testUsers } from "./setup/init-test-db";

describe("GET /api/dashboard/summary", () => {
  it("returns 200 and the expected aggregate payload shape", async () => {
    const login = await request(app)
      .post("/api/auth/login")
      .send({
        email: testUsers.viewerEmail,
        password: TEST_USER_PASSWORD,
      })
      .expect(200);

    const token = login.body.data.token as string;

    const res = await request(app)
      .get("/api/dashboard/summary")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    const data = res.body.data;

    expect(typeof data.totalIncome).toBe("number");
    expect(typeof data.totalExpense).toBe("number");
    expect(typeof data.netBalance).toBe("number");
    expect(Number.isFinite(data.totalIncome)).toBe(true);
    expect(Number.isFinite(data.totalExpense)).toBe(true);
    expect(Number.isFinite(data.netBalance)).toBe(true);

    expect(Array.isArray(data.categoryTotals)).toBe(true);
    if (data.categoryTotals.length > 0) {
      const row = data.categoryTotals[0];
      expect(row).toHaveProperty("category");
      expect(row).toHaveProperty("sum");
      expect(typeof row.category).toBe("string");
      expect(typeof row.sum).toBe("number");
    }

    expect(Array.isArray(data.recentTransactions)).toBe(true);
    expect(data.recentTransactions.length).toBeLessThanOrEqual(5);
    for (const tx of data.recentTransactions) {
      expect(tx).toHaveProperty("id");
      expect(tx).toHaveProperty("amount");
      expect(tx).toHaveProperty("type");
      expect(tx).toHaveProperty("category");
      expect(tx).toHaveProperty("date");
    }
  });
});
