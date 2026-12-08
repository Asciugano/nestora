import { describe, expect, it, vi } from "vitest";
import { createTestRequest } from "@repo/tests/helpers";

vi.mock("../../src/lib/auth", () => ({
  auth: {},
}));

vi.mock("better-auth/node", () => ({
  toNodeHandler: () => (_req: unknown, res: any) => {
    res.status(204).end();
  },
}));

import { app } from "../../src/app";

describe("Better Auth routes", () => {
  it("forwards requests under /api/auth to Better Auth", async () => {
    const response = await createTestRequest(app).get("/api/auth/get-session");

    expect(response.status).toBe(204);
  });
});
