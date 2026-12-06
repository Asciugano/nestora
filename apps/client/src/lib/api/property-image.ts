import {
  CompleteImageUploadResponse,
  CreateImageUploadResponse,
  IMAGE_EXTENSIONS,
} from "@repo/types";
import { apiFetch } from "./client";

const BASE_URL = (propertyId: string) => `/api/properties/${propertyId}/images`;

function getImageAltText(file: File): string {
  return file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
}

export async function uploadPropertyImage(
  propertyId: string,
  file: File,
): Promise<CompleteImageUploadResponse["image"]> {
  if (!file.type || !Object.keys(IMAGE_EXTENSIONS).includes(file.type))
    throw new Error(`Unsupported image format: ${file.name}`);

  const altText = getImageAltText(file);

  const uploadData = await apiFetch<CreateImageUploadResponse>({
    service: "PROPERTY",
    path: `${BASE_URL(propertyId)}/upload-url`,
    options: {
      method: "POST",
      body: JSON.stringify({
        contentType: file.type,
        sizeBytes: file.size,
        altText,
      }),
    },
  });

  const uploadResponse = await fetch(uploadData.upload.url, {
    method: uploadData.upload.method,
    headers: uploadData.upload.headers,
    body: file,
  });

  console.log("Storage upload: ", {
    url: uploadData.upload.url,
    status: uploadResponse.status,
    ok: uploadResponse.ok,
  });

  if (!uploadResponse.ok)
    throw new Error(`Failed to upload ${file.name}: ${uploadResponse.status}`);

  const completeData = await apiFetch<CompleteImageUploadResponse>({
    service: "PROPERTY",
    path: `${BASE_URL(propertyId)}/complete`,
    options: {
      method: "POST",
      body: JSON.stringify({
        uploadId: uploadData.uploadId,
        altText,
      }),
    },
  });

  return completeData.image;
}

export async function uploadPropertyImages(propertyId: string, files: File[]) {
  const uploadedImages: CompleteImageUploadResponse["image"][] = [];

  for (const file of files) {
    const image = await uploadPropertyImage(propertyId, file);
    uploadedImages.push(image);
  }

  return uploadedImages;
}
