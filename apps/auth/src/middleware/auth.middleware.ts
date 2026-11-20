import { NextFunction, Request, Response } from "express";
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      return res.status(401).json({
        message: "You need to sign-in",
      });
    }

    req.auth = {
      userId: session.user.id,
      sessionId: session.session.id,
      userRole: session.user.role,
      roles: [],
    };

    next();
  } catch (err) {
    console.log(err);
    next(err);
  }
}
