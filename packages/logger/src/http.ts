import { randomUUIDv7 } from "node:crypto";
import pinoHttp from "pino-http";

import type { Logger } from "pino";

export interface HttpLoggerOptions {
  logger: Logger;
}

export function createHttpLogger({ logger }: HttpLoggerOptions) {
  return pinoHttp({
    logger,

    genReqId(req) {
      const requestId = req.headers["x-request-id"];

      if (
        typeof requestId === "string" &&
        /^[a-zA-Z0-9]{1,64}$/.test(requestId)
      )
        return requestId;

      return randomUUIDv7();
    },
    customLogLevel(_req, res, err) {
      if (err || res.statusCode >= 500) return "error";
      if (res.statusCode >= 400) return "warn";

      return "info";
    },

    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url,
          remoteAddress: req.remoteAddress,
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  });
}
