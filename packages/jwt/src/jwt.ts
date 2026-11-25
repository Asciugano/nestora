import type { AuthContext, UserRole } from "@repo/types";
import { createRemoteJWKSet, jwtVerify } from "jose";

const AUTH_ISSUER = process.env.AUTH_ISSUER!;
const AUTH_AUDIENCE = process.env.AUTH_AUDIENCE!;
const JWKS = createRemoteJWKSet(new URL(process.env.AUTH_JWKS_URL!));

export async function verifyToken(token: string): Promise<AuthContext> {
  const { payload } = await jwtVerify(token, JWKS, {
    algorithms: ["HS256", "EdDSA"],
    issuer: AUTH_ISSUER,
    audience: AUTH_AUDIENCE,
  });

  if (typeof payload.sub !== "string" || typeof payload.userRole !== "string")
    throw new Error("Invalid authentication token");

  return {
    userId: payload.sub,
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
