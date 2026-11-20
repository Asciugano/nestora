import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import { auth } from "./lib/auth";
import { toNodeHandler } from "better-auth/node";

import type { AuthContext } from "@repo/types";

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}

const PORT = process.env.PORT;
const app = express();

app.use(
  cors({
    origin: [process.env.CLIENT_SERVICE_URL!, process.env.ADMIN_SERVICE_URL!],
    credentials: true,
  }),
);

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);

  res.status(err.status || 500).json({
    message: err instanceof Error ? err.message : "Internal Server Error",
  });
});

app.get("/api/health", (_req, res) => {
  return res.json({
    status: "OK",
    uptime: process.uptime(),
    timestamp: new Date(),
  });
});

app.listen(PORT, () => {
  console.log(`auth-service is running on port ${PORT}`);
});
