import { backendConfig } from "@repo/tests/config/backend";
import { defineConfig, mergeConfig } from "vitest/config";
import { loadEnvFile } from "node:process";

loadEnvFile(".env.test");

export default mergeConfig(
  backendConfig,
  defineConfig({
    test: {
      include: ["tests/**/*.test.ts"],
      setupFiles: ["./tests/setup.ts"],
      testTimeout: 15_000,
      hookTimeout: 15_000,
    },
  }),
);
