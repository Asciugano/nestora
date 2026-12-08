import { app } from "./app";
import { createLogger } from "@repo/logger";

const PORT = process.env.PORT ?? 8000;

const logger = createLogger({ service: "auth-service" });

app.listen(PORT, () => {
  logger.info(`auth-service is running on port: ${PORT}`);
});
