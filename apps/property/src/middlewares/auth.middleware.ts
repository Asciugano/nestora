import { NextFunction, Request, Response } from "express";
import { UserRole, type AuthContext } from "@repo/types";
import { virifyToken, requireRole } from "@repo/jwt";

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}

export async function requiredAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { authorization } = req.headers;
    if (!authorization?.startsWith("Bearer: "))
      return res.status(401).json({ message: "Authentication required" });

    const token = authorization.slice(7).trim();

    if (!token)
      return res.status(401).json({ message: "Authentication required" });

    req.auth = await virifyToken(token);
    next();
  } catch (err) {
    console.error(err);

    return res.status(401).json({
      message: err instanceof Error ? err.message : "Invalid or expired token",
    });
  }
}

export function shouldBeAdmin(req: Request, res: Response, next: NextFunction) {
  if (!requireRole(req.auth!, UserRole.ADMIN))
    return res.status(403).json({ message: "Unauthorized" });

  return next();
}
