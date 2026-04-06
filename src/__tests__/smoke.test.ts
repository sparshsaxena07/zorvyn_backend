import request from "supertest";
import { describe, it, expect } from "vitest";
import { app } from "../index";
import { TEST_USER_PASSWORD, testUsers } from "./setup/init-test-db";

describe("GET /", () => {
  it("redirects to API docs", async () => {
    await request(app).get("/").expect(302).expect("Location", "/api-docs");
  });
});

describe("GET /health", () => {
  it("returns 200 and ok payload", async () => {
    const res = await request(app).get("/health").expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("ok");
  });
});

describe("GET /api/users/me", () => {
  it("returns the authenticated profile", async () => {
    const login = await request(app)
      .post("/api/auth/login")
      .send({
        email: testUsers.adminEmail,
        password: TEST_USER_PASSWORD,
      })
      .expect(200);

    const token = login.body.data.token as string;

    const res = await request(app)
      .get("/api/users/me")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe(testUsers.adminEmail);
    expect(res.body.data.role).toBe("ADMIN");
    expect(res.body.data.password).toBeUndefined();
  });
});
