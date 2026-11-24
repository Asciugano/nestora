export type { StorageProvider } from "./interfaces/storage-provider";

export { StorageError } from "./errors/storage.error";

export { S3StorageProvider } from "./providers/s3/s3-storage.provider";
export type { S3StorageConfig } from "./providers/s3/s3-storage.config";

export {
  createStorageProvider,
  type RustFSProviderConfig,
} from "./factory/storage.factory";
