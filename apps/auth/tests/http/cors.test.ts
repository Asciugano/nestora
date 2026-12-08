import { describe, expect, it, vi } from "vitest";
import { createTestRequest } from "@repo/tests/helpers";

vi.mock("../../src/lib/auth", () => ({
  auth: {},
}));

vi.mock("better-auth/node", () => ({
  toNodeHandler: () => vi.fn(),
}));

import { app } from "../../src/app";

describe("CORS", () => {
  it("allows the client origin", async () => {
    const response = await createTestRequest(app)
      .options("/api/health")
      .set("Origin", process.env.CLIENT_SERVICE_URL!)
      .set("Access-Control-Request-Method", "GET");

    expect(response.headers["access-control-allow-origin"]).toBe(
      process.env.CLIENT_SERVICE_URL,
    );

    expect(response.headers["access-control-allow-credentials"]).toBe("true");
  });

  it("allows the admin origin", async () => {
    const response = await createTestRequest(app)
      .options("/api/health")
      .set("Origin", process.env.ADMIN_SERVICE_URL!)
      .set("Access-Control-Request-Method", "GET");

    expect(response.headers["access-control-allow-origin"]).toBe(
      process.env.ADMIN_SERVICE_URL,
    );
  });

  it("does not return CORS permission for an unknown origin", async () => {
    const response = await createTestRequest(app)
      .options("/api/health")
      .set("Origin", "https://example.com")
      .set("Access-Control-Request-Method", "GET");

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
