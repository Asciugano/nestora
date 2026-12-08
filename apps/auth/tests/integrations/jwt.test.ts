import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";

import { app } from "../../src/app";
import { prisma } from "../../src/lib/auth";
import { createTestId } from "@repo/tests/helpers";

const password = "NestoraTest123!";

describe("JWT", () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("exposes the JWKS endpoint", async () => {
    const response = await request(app).get("/api/auth/jwks");

    expect(response.status).toBe(200);
    expect(response.body.keys).toBeInstanceOf(Array);
    expect(response.body.keys.length).toBeGreaterThan(0);
  });

  it("generates a JWT with the expected claims", async () => {
    const email = `jwt-${createTestId()}@example.test`;
    const agent = request.agent(app);

    const signupResponse = await agent.post("/api/auth/sign-up/email").send({
      name: "JWT User",
      email,
      password,
    });

    expect(signupResponse.status).toBe(200);

    const response = await agent.get("/api/auth/token");

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));

    const [header, payload, signature] = response.body.token.split(".");

    expect(header).toBeTruthy();
    expect(payload).toBeTruthy();
    expect(signature).toBeTruthy();

    const decodedPayload = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    );

    expect(decodedPayload.sub).toBe(signupResponse.body.user.id);
    expect(decodedPayload.userRole).toBe("USER");
  });
});
