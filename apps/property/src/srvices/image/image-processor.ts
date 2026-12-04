import sharp from "sharp";

const MAX_IMAGE_PIXELS = 40_000_000;
const MAX_IMAGE_WIDTH = 2000;
const MAX_IMAGE_HEIGHT = 2000;
const WEBP_QUALITY = 82;

const SHARP_FORMATS: Record<string, string> = {
  "image/jpeg": "jpeg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "heif",
};

export async function processImage(buffer: Buffer, contentType: string) {
  const expectedFormat = SHARP_FORMATS[contentType];

  if (!expectedFormat) {
    throw new Error("Unsupported image format");
  }

  const image = sharp(buffer, {
    limitInputPixels: MAX_IMAGE_PIXELS,
  });

  const metadata = await image.metadata();

  if (metadata.format !== expectedFormat) {
    throw new Error("Image content does not match its MIME type");
  }

  if (!metadata.width || !metadata.height) {
    throw new Error("Invalid image dimensions");
  }

  const { data, info } = await image
    .rotate()
    .resize({
      width: MAX_IMAGE_WIDTH,
      height: MAX_IMAGE_HEIGHT,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({
      quality: WEBP_QUALITY,
      effort: 5,
    })
    .toBuffer({
      resolveWithObject: true,
    });

  return {
    buffer: data,
    contentType: "image/webp" as const,
    sizeBytes: data.length,
    width: info.width,
    height: info.height,
  };
}
