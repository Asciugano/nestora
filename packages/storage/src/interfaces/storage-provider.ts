import type {
  DeleteFilesResult,
  PresignedDownloadInput,
  PresignedDownloadResult,
  PresignedUploadInput,
  PresignedUploadResult,
  StorageObjectMetadata,
  UploadFileInput,
  UploadFileResult,
} from "@repo/types";

export interface StorageProvider {
  init(): Promise<void>;
  upload(input: UploadFileInput): Promise<UploadFileResult>;

  delete(key: string): Promise<void>;

  deleteMany(keys: string[]): Promise<DeleteFilesResult>;

  createUploadUrl(input: PresignedUploadInput): Promise<PresignedUploadResult>;

  createDownloadUrl(
    input: PresignedDownloadInput,
  ): Promise<PresignedDownloadResult>;

  download(key: string): Promise<Buffer>;

  exists(key: string): Promise<boolean>;

  getMetadata(key: string): Promise<StorageObjectMetadata | null>;
}
