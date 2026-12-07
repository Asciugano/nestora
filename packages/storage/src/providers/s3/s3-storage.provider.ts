import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
  HeadBucketCommand,
  CreateBucketCommand,
  BucketLocationConstraint,
} from "@aws-sdk/client-s3";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { StorageError } from "../../errors/storage.error";
import { StorageProvider } from "../../interfaces/storage-provider";
import {
  UploadFileInput,
  UploadFileResult,
  DeleteFilesResult,
  PresignedUploadInput,
  PresignedUploadResult,
  PresignedDownloadInput,
  PresignedDownloadResult,
  StorageObjectMetadata,
} from "@repo/types";
import { S3StorageConfig, validateS3StorageConfig } from "./s3-storage.config";

export class S3StorageProvider implements StorageProvider {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly defaultExpiration: number;
  private readonly region: string;

  constructor(config: S3StorageConfig) {
    validateS3StorageConfig(config);

    this.bucket = config.bucket;
    this.defaultExpiration = config.defaultExpiration ?? 900;
    this.region = config.region;

    this.client = new S3Client({
      endpoint: config.endpoint,
      region: config.region,

      credentials: {
        accessKeyId: config.accessKey,
        secretAccessKey: config.secretKey,
      },

      forcePathStyle: config.forcePathStyle ?? true,
      requestChecksumCalculation: "WHEN_REQUIRED",
    });
  }

  async init(): Promise<void> {
    try {
      await this.client.send(
        new HeadBucketCommand({
          Bucket: this.bucket,
        }),
      );

      return;
    } catch (err) {
      const statusCode = (err as { $metadata?: { httpStatusCode?: number } })
        ?.$metadata?.httpStatusCode;

      const errorName = (err as { name?: string })?.name;

      if (
        statusCode !== 404 &&
        errorName !== "NotFound" &&
        errorName !== "NoSuchBucket"
      ) {
        throw new StorageError(
          `Failed to check bucket: ${this.bucket}`,
          "initialize",
          err,
        );
      }
    }

    try {
      await this.client.send(
        new CreateBucketCommand({
          Bucket: this.bucket,
          ...(this.region !== "us-east-1"
            ? {
                CreateBucketConfiguration: {
                  LocationConstraint: this.region as BucketLocationConstraint,
                },
              }
            : {}),
        }),
      );

      console.info(`[Storage] Bucket created: ${this.bucket}`);
    } catch (err) {
      const errorName = (err as { name?: string })?.name;

      if (errorName === "BucketAlreadyOwnedByYou") {
        return;
      }

      throw new StorageError(
        `Failed to create bucket: ${this.bucket}`,
        "initialize",
        err,
      );
    }
  }

  async download(key: string): Promise<Buffer> {
    try {
      this.validateKey(key);

      const res = await this.client.send(
        new GetObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );

      if (!res.Body)
        throw new StorageError(`Object body is empty: ${key}`, "download");

      const bytes = await res.Body.transformToByteArray();

      return Buffer.from(bytes);
    } catch (err) {
      console.error(err);
      if (err instanceof StorageError) throw err;

      throw new StorageError(
        `Failed to download object: ${key}`,
        "delete",
        err,
      );
    }
  }

  private getExpiration(expiresIn?: number): number {
    const expiration = expiresIn ?? this.defaultExpiration;

    if (
      !Number.isInteger(expiration) ||
      expiration < 1 ||
      expiration > 6048000
    ) {
      throw new StorageError(
        "Expiration must be an integer between 1 and 6048000 seconds",
        "presign",
      );
    }

    return expiration;
  }

  private validateKey(key: string): void {
    if (
      !key ||
      key.startsWith("/") ||
      key.includes("\\") ||
      key.includes("\0") ||
      key.split("/").some((segment) => segment === "." || segment === "..")
    )
      throw new StorageError("Invalid storage key", "validationKey");
  }

  async upload(input: UploadFileInput): Promise<UploadFileResult> {
    try {
      this.validateKey(input.key);

      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: input.key,
        Body: input.body,
        ContentType: input.contentType,
        ContentLength: input.sizeBytes,
        CacheControl: input.cacheControl,
        ContentDisposition: input.contentDisposition,
        Metadata: input.metadata,
      });

      const res = await this.client.send(command);

      return {
        key: input.key,
        etag: res.ETag,
        versionId: res.VersionId,
        sizeBytes: input.sizeBytes,
        contentType: input.contentType,
      };
    } catch (err) {
      console.error(err);
      if (err instanceof StorageError) throw err;

      throw new StorageError(
        `Failed to upload object: ${input.key}`,
        "upload",
        err,
      );
    }
  }

  async delete(key: string): Promise<void> {
    try {
      this.validateKey(key);

      await this.client.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );
    } catch (err) {
      console.error(err);
      if (err instanceof StorageError) throw err;

      throw new StorageError(`Failed to delete object: ${key}`, "delete", err);
    }
  }

  async deleteMany(keys: string[]): Promise<DeleteFilesResult> {
    if (keys.length === 0)
      return {
        deleted: [],
        failed: [],
      };

    const deleted: string[] = [];
    const failed: DeleteFilesResult["failed"] = [];

    // INFO: S3 DeleteObject max 1000 obj x req
    for (let i = 0; i < keys.length; i += 1000) {
      const chunk = keys.slice(i, i + 1000);

      try {
        chunk.forEach((key) => this.validateKey(key));

        const res = await this.client.send(
          new DeleteObjectsCommand({
            Bucket: this.bucket,
            Delete: {
              Objects: chunk.map((key) => ({ Key: key })),
              Quiet: false,
            },
          }),
        );

        const errors = res.Errors ?? [];
        const errorKeys = new Set(
          errors
            .map((err) => err.Key)
            .filter((key): key is string => Boolean(key)),
        );

        for (const key of chunk) {
          if (errorKeys.has(key)) {
            const error = errors.find((item) => item.Key === key);

            failed.push({
              key,
              message: error?.Message ?? "Unknown deletion error",
            });
          } else deleted.push(key);
        }
      } catch (err) {
        console.error(err);
        for (const key of chunk) {
          failed.push({
            key,
            message:
              err instanceof Error ? err.message : "Unknown deletion error",
          });
        }
      }
    }

    return {
      deleted,
      failed,
    };
  }

  async createUploadUrl(
    input: PresignedUploadInput,
  ): Promise<PresignedUploadResult> {
    try {
      this.validateKey(input.key);

      const expiresIn = this.getExpiration(input.expiresIn);

      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: input.key,
        ContentType: input.contentType,
        ContentLength: input.sizeBytes,
      });

      const url = await getSignedUrl(this.client, command, {
        expiresIn,
      });

      return {
        url,
        method: "PUT",
        headers: {
          "Content-Type": input.contentType,
        },
        expiresIn,
      };
    } catch (err) {
      console.error(err);
      if (err instanceof StorageError) throw err;

      throw new StorageError(
        `Failed to create upload URL: ${input.key}`,
        "createUploadUrl",
        err,
      );
    }
  }

  async createDownloadUrl(
    input: PresignedDownloadInput,
  ): Promise<PresignedDownloadResult> {
    try {
      this.validateKey(input.key);

      const expiresIn = this.getExpiration(input.expiresIn);

      const downloadCommand = new GetObjectCommand({
        Bucket: this.bucket,
        Key: input.key,
        ResponseContentType: input.responseContentType,
        ResponseContentDisposition: input.responseContentDisposition,
      });

      const url = await getSignedUrl(this.client, downloadCommand, {
        expiresIn,
      });

      return {
        url,
        expiresIn,
      };
    } catch (err) {
      console.error(err);
      if (err instanceof StorageError) throw err;

      throw new StorageError(
        `Failed to create download URL: ${input.key}`,
        "createDownloadUrl",
        err,
      );
    }
  }

  async exists(key: string): Promise<boolean> {
    const metadata = await this.getMetadata(key);

    return metadata !== null;
  }

  async getMetadata(key: string): Promise<StorageObjectMetadata | null> {
    try {
      this.validateKey(key);

      const res = await this.client.send(
        new HeadObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );

      return {
        key,
        sizeBytes: res.ContentLength,
        contentType: res.ContentType,
        etag: res.ETag,
        lastModified: res.LastModified,
        versionId: res.VersionId,
      };
    } catch (err) {
      console.error(err);
      const statusCode = (err as { $metadata?: { httpStatusCode?: number } })
        ?.$metadata?.httpStatusCode;

      const errorName = (err as { name?: string })?.name;

      if (statusCode === 404 || errorName === "NotFound") {
        return null;
      }

      throw new StorageError(
        `Failed to retrieve object metadata: ${key}`,
        "getMetadata",
        err,
      );
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.client.send(
        new HeadBucketCommand({
          Bucket: this.bucket,
        }),
      );

      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  }

  destroy(): void {
    this.client.destroy();
  }
}
