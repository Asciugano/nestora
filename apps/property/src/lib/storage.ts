import {
  createStorageProvider,
  type RustFSProviderConfig,
} from "@repo/storage";

const config: RustFSProviderConfig = {
  provider: "rustfs",
  options: {
    endpoint: process.env.S3_ENDPOINT!,
    region: process.env.S3_REGION!,
    accessKey: process.env.S3_ACCESS_KEY!,
    secretKey: process.env.S3_SECRET_KEY!,
    bucket: process.env.S3_BUCKET!,
    forcePathStyle: true,
    defaultExpiration: Number(process.env.S3_DEFAULT_EXPIRATION),
  },
};

export const storage = createStorageProvider(config);
