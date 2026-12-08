import { AuthContext } from "@repo/types";

export function createAuthContext(
  overrides: Partial<AuthContext> = {},
): AuthContext {
  return {
    userId: "test-user-id",
    userRole: "USER",
    ...overrides,
  };
}
