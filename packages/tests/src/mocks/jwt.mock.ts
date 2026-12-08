import { vi, type Mock } from "vitest";

export interface MockJwt {
  verifyToken: Mock;
  signToken: Mock;
}

export function createMockJwt(): MockJwt {
  return {
    verifyToken: vi.fn(),
    signToken: vi.fn(),
  };
}
