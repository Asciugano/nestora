import type { Readable } from "node:stream";

export type StorageBody = Uint8Array | Readable;

export interface UploadFileInput {
  key: string;
  body: StorageBody;
  contentType: string;
  sizeBytes?: number;
  cacheControl?: string;
  contentDisposition?: string;
  metadata?: Record<string, string>;
}

export interface UploadFileResult {
  key: string;
  etag?: string;
  versionId?: string;
  sizeBytes?: number;
  contentType: string;
}

export interface PresignedUploadInput {
  key: string;
  contentType: string;
  sizeBytes?: number;
  expiresIn?: number;
}

export interface PresignedUploadResult {
  url: string;
  method: "PUT";
  headers: Record<string, string>;
  expiresIn: number;
}

export interface PresignedDownloadInput {
  key: string;
  expiresIn?: number;
  responseContentType?: string;
  responseContentDisposition?: string;
}

export interface PresignedDownloadResult {
  url: string;
  expiresIn: number;
}

export interface StorageObjectMetadata {
  key: string;
  sizeBytes?: number;
  contentType?: string;
  etag?: string;
  lastModified?: Date;
  versionId?: string;
}

export interface DeleteFilesResult {
  deleted: string[];
  failed: Array<{
    key: string;
    message: string;
  }>;
}
