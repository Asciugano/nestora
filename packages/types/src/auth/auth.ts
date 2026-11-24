export { UserRole } from "@repo/auth-db";
export type { User } from "@repo/auth-db";

export interface AuthContext {
  userId?: string;
  sessionId?: string;
  userRole?: "USER" | "ADMIN" | undefined | null;
}
