export type { User, UserRole } from "@repo/auth-db";

export interface AuthContext {
  userId?: string;
  sessionId?: string;
  userRole?: string | null;
  roles: string[];
}
