import type { NextFunction, Request, Response } from "express";

import { UserRole, type AuthContext } from "@repo/types";
import { requireRole, verifyToken } from "@repo/jwt";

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
): Promise<void> {
  const authorization = req.headers.authorization;

  if (!authorization) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  const match = authorization.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    res.status(401).json({
      message: "Invalid authorization format",
    });
    return;
  }

  try {
    const token = match[1];

    if (!token) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    req.auth = await verifyToken(token);

    next();
  } catch (error) {
    req.log.warn({ err: error }, "JWT verification failed");

    res.status(401).json({
      message: "Invalid or expired token",
    });
  }
}

export function shouldBeAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.auth) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  if (!requireRole(req.auth, UserRole.ADMIN)) {
    res.status(403).json({
      message: "Forbidden",
    });
    return;
  }

  next();
}
