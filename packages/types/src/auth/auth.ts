export { UserRole } from "@repo/auth-db/generated/enums";
export type { User } from "@repo/auth-db";

export interface AuthContext {
  userId?: string;
  userRole?: "USER" | "ADMIN" | undefined | null;
}
