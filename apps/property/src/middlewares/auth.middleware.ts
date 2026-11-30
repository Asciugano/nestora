import type { NextFunction, Request, Response } from "express";

import { UserRole, type AuthContext } from "@repo/types";

import { verifyToken, requireRole } from "@repo/jwt";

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
    const authorization = req.headers.authorization;

    const match = authorization?.match(/^Bearer\s+(.+)$/i);

    if (!match) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const token = match[1]!.trim();

    if (!token) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    req.auth = await verifyToken(token);

    return next();
  } catch (error) {
    req.log.error({ error }, "Authentication error:");

    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
}

export function shouldBeAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.auth) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  if (!requireRole(req.auth, UserRole.ADMIN)) {
    return res.status(403).json({
      message: "Forbidden",
    });
  }

  return next();
}
