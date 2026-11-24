import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import propertiesRoute from "./routes/properties.route";

const PORT = process.env.PORT;
const app = express();

app.use(express.json());

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);

  res.status(err.status || 500).json({
    message: err instanceof Error ? err.message : "Internal Server Error",
  });
});

app.use("/api/properties", propertiesRoute);

app.get("/api/health", (_req, res) => {
  return res.json({
    status: "OK",
    uptime: process.uptime(),
    timestamp: new Date(),
  });
});

app.listen(PORT, () => {
  console.log(`property-service is running on port: ${PORT}`);
});
