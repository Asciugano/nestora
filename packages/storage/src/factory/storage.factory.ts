import type { StorageProvider } from "../interfaces/storage-provider";
import { S3StorageProvider } from "../providers/s3/s3-storage.provider";
import type { S3StorageConfig } from "../providers/s3/s3-storage.config";

export interface RustFSProviderConfig {
  provider: "rustfs";
  options: S3StorageConfig;
}

export function createStorageProvider(
  config: RustFSProviderConfig,
): StorageProvider {
  switch (config.provider) {
    case "rustfs":
      return new S3StorageProvider({
        ...config.options,
        forcePathStyle: true,
      });

    default: {
      const exhaustiveCheck: never = config;
      throw new Error(`Unsupported storage provider: ${exhaustiveCheck}`);
    }
  }
}
