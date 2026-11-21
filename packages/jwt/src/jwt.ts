import type { AuthContext } from "@repo/types";
import { jwtVerify } from "jose";

export async function virifyToken(
  token: string,
  secret: Uint8Array,
): Promise<AuthContext> {
  const { payload } = await jwtVerify(token, secret, {
    algorithms: ["HS256"],
    requiredClaims: ["sub", "exp", "iat"],
  });

  if (
    typeof payload.sub !== "string" ||
    typeof payload.sessionId !== "string" ||
    typeof payload.userRole !== "string" ||
    !Array.isArray(payload.roles) ||
    !payload.roles.every((role) => typeof role === "string")
  )
    throw new Error("Invalid authentication token");

  return {
    userId: payload.sub,
    sessionId: payload.sessionId,
    userRole: payload.userRole,
    roles: payload.roles,
  };
}

export function requireRole(
  auth: AuthContext,
  ...allowedRoles: string[]
): boolean {
  if (!auth.userRole) return false;

  return allowedRoles.includes(auth.userRole);
}
