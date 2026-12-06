import { AuthContext, UserRole } from "@repo/types";
import { createRemoteJWKSet, jwtVerify } from "jose";

const AUTH_ISSUER = process.env.AUTH_ISSUER;
const AUTH_AUDIENCE = process.env.AUTH_AUDIENCE;
const AUTH_JWKS_URL = process.env.AUTH_JWKS_URL;

if (!AUTH_ISSUER || !AUTH_AUDIENCE || !AUTH_JWKS_URL) {
  throw new Error("Missing JWT env variables");
}

const JWKS = createRemoteJWKSet(new URL(AUTH_JWKS_URL));

const ALLOWED_ROLES = Object.values(UserRole) as UserRole[];

export async function verifyToken(token: string): Promise<AuthContext> {
  const { payload } = await jwtVerify(token, JWKS, {
    algorithms: ["EdDSA"],
    issuer: AUTH_ISSUER,
    audience: AUTH_AUDIENCE,
  });

  if (
    typeof payload.sub !== "string" ||
    typeof payload.userRole !== "string" ||
    !ALLOWED_ROLES.includes(payload.userRole as UserRole)
  )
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
