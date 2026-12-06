import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import propertiesRoute from "./routes/properties.route";
import { createHttpLogger, createLogger } from "@repo/logger";
import { storage } from "./lib/storage";
import cors from "cors";
import { verifyToken } from "@repo/jwt";

const PORT = process.env.PORT;
const app = express();

const logger = createLogger({ service: "property-service" });
app.use(createHttpLogger({ logger }));

app.use(
  cors({
    origin: [process.env.CLIENT_SERVICE_URL!, process.env.ADMIN_SERVICE_URL!],
    credentials: true,
  }),
);

app.use(express.json());

app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
  req.log.error({ err }, "Unhandled request error");

  res.status(err.status || 500).json({
    message: err instanceof Error ? err.message : "Internal Server Error",
  });
});

app.use(async (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) return next();

  const token = authorization.slice(7);

  const payload = await verifyToken(token);

  req.auth = payload;

  return next();
});

app.use("/api/properties", propertiesRoute);

app.get("/api/health", (_req, res) => {
  return res.json({
    status: "OK",
    uptime: process.uptime(),
    timestamp: new Date(),
  });
});

await storage.init();

app.listen(PORT, () => {
  logger.info(`property-service is running on port: ${PORT}`);
});
