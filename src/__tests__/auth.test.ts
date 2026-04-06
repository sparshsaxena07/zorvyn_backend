import request from "supertest";
import { describe, it, expect } from "vitest";
import { app } from "../index";

describe("POST /api/auth/register", () => {
  it("creates a new VIEWER user and returns a token", async () => {
    const email = `new-user-${Date.now()}@integration.test`;
    const res = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Integration User",
        email,
        password: "Password123!",
      })
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(email.toLowerCase());
    expect(res.body.data.user.role).toBe("VIEWER");
    expect(res.body.data.user.password).toBeUndefined();
    expect(typeof res.body.data.token).toBe("string");
    expect(res.body.data.token.length).toBeGreaterThan(10);
  });

  it("returns 409 when email is already registered", async () => {
    const email = `duplicate-${Date.now()}@integration.test`;
    const body = {
      name: "First",
      email,
      password: "Password123!",
    };

    await request(app).post("/api/auth/register").send(body).expect(201);

    const res = await request(app).post("/api/auth/register").send(body).expect(409);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toBeDefined();
  });
});

describe("POST /api/auth/login", () => {
  it("returns a token for valid credentials", async () => {
    const email = `login-ok-${Date.now()}@integration.test`;
    await request(app)
      .post("/api/auth/register")
      .send({
        name: "Login Ok",
        email,
        password: "Password123!",
      })
      .expect(201);

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email, password: "Password123!" })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(email.toLowerCase());
    expect(typeof res.body.data.token).toBe("string");
  });

  it("returns 401 for invalid credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "nobody-exists@integration.test",
        password: "WrongPassword123!",
      })
      .expect(401);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/invalid/i);
  });
});
