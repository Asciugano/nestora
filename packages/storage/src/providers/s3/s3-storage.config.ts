export interface S3StorageConfig {
  endpoint: string;
  region: string;

  accessKey: string;
  secretKey: string;

  bucket: string;

  forcePathStyle?: boolean;
  defaultExpiration?: number;
}

export function validateS3StorageConfig(config: S3StorageConfig): void {
  if (!config.endpoint) {
    throw new Error("S3 endpoint is required");
  }

  if (!config.accessKey) {
    throw new Error("S3 access key is required");
  }

  if (!config.secretKey) {
    throw new Error("S3 secret key is required");
  }

  if (!config.bucket) {
    throw new Error("S3 bucket is required");
  }

  try {
    new URL(config.endpoint);
  } catch {
    throw new Error("Invalid S3 endpoint");
  }
}
