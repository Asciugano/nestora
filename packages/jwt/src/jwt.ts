import type { AuthContext, UserRole } from "@repo/types";
import { createRemoteJWKSet, jwtVerify } from "jose";

const JWKS = createRemoteJWKSet(new URL(process.env.AUTH_JWKS_URL!));

export async function virifyToken(token: string): Promise<AuthContext> {
  const { payload } = await jwtVerify(token, JWKS, {
    algorithms: ["HS256"],
    requiredClaims: ["sub", "exp", "iat"],
  });

  if (
    typeof payload.sub !== "string" ||
    typeof payload.sessionId !== "string" ||
    typeof payload.userRole !== "string"
  )
    throw new Error("Invalid authentication token");

  return {
    userId: payload.sub,
    sessionId: payload.sessionId,
    userRole: payload.userRole === "ADMIN" ? "ADMIN" : "USER",
  };
}

export function requireRole(
  auth: AuthContext,
  ...allowedRoles: UserRole[]
): boolean {
  if (!auth.userRole) return false;

  return allowedRoles.includes(auth.userRole);
}
