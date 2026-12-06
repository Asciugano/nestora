import { z } from "zod";

export const IMAGE_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
} as const;

export type ImageContentType = keyof typeof IMAGE_EXTENSIONS;

export const imageContentTypeSchema = z.enum(
  Object.keys(IMAGE_EXTENSIONS) as [ImageContentType, ...ImageContentType[]],
);

export const MAX_IMAGE_NUMBER = 10;
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_IMAGE_SIZE_MB = MAX_IMAGE_SIZE_BYTES / (1024 * 1024);

export const IMAGE_UPLOAD_URL_EXPIRATION = 900;
export const IMAGE_DOWNLOAD_URL_EXPIRATION = 900;

export const createImageUploadSchema = z.strictObject({
  contentType: imageContentTypeSchema,
  sizeBytes: z.number().int().positive().max(MAX_IMAGE_SIZE_BYTES),
  altText: z.string().trim().max(255).optional(),
});

export const propertyImageParamsSchema = z.object({
  propertyId: z.uuidv7(),
});

export const uploadImageParamsSchema = z.object({
  propertyId: z.uuidv7(),
});

export const deleteImageParamsSchema = z.object({
  propertyId: z.uuidv7(),
  imageId: z.uuidv7(),
});

export const completeImageUploadSchema = z.strictObject({
  altText: z.string().trim().max(255).optional(),
  uploadId: z.uuidv7(),
});

// Tipi derivati automaticamente dagli schemi.
export type CreateImageUploadInput = z.infer<typeof createImageUploadSchema>;

export type PropertyImageParams = z.infer<typeof propertyImageParamsSchema>;

export type UploadImageParams = z.infer<typeof uploadImageParamsSchema>;

export type DeleteImageParams = z.infer<typeof deleteImageParamsSchema>;

export type CompleteImageUploadInput = z.infer<
  typeof completeImageUploadSchema
>;

export interface CreateImageUploadResponse {
  uploadId: string;
  key: string;
  upload: {
    url: string;
    method: "PUT";
    headers: Record<string, string>;
    expiresIn: number;
  };
  metadata: {
    contentType: string;
    sizeBytes: number;
    altText?: string;
  };
}

export interface CompleteImageUploadResponse {
  message: string;
  image: {
    id: string;
    url: string;
    altText: string | null;
    contentType: string;
    sizeBytes: number;
    width: number | null;
    height: number | null;
    isPrimary: boolean;
    sortOrder: number;
    expiresIn: number;
  };
}
