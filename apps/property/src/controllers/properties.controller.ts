import { Prisma, prisma } from "@repo/property-db";
import {
  AuthContext,
  completeImageUploadSchema,
  createImageUploadSchema,
  createPropertyDTOSchema,
  deleteImageParamsSchema,
  getPropertiesQuerySchema,
  IMAGE_DOWNLOAD_URL_EXPIRATION,
  IMAGE_EXTENSIONS,
  IMAGE_UPLOAD_URL_EXPIRATION,
  imageContentTypeSchema,
  MAX_IMAGE_SIZE_BYTES,
  propertyIdParamsSchema,
  propertyImageParamsSchema,
  updatePropertyDTOSchema,
  uploadImageParamsSchema,
} from "@repo/types";
import { NextFunction, Request, Response } from "express";
import { randomUUIDv7 } from "node:crypto";
import { storage } from "../lib/storage";
import { processImage } from "../srvices/image/image-processor";

async function serializePropertyImage(image: {
  id: string;
  storageKey: string;
  altText: string | null;
  contentType: string;
  sizeBytes: bigint;
  width: number | null;
  height: number | null;
  isPrimary: boolean;
  sortOrder: number;
}) {
  const download = await storage.createDownloadUrl({
    key: image.storageKey,
    expiresIn: IMAGE_DOWNLOAD_URL_EXPIRATION,
    responseContentType: image.contentType,
    responseContentDisposition: "inline",
  });

  return {
    id: image.id,
    url: download.url,
    altText: image.altText,
    contentType: image.contentType,
    sizeBytes: Number(image.sizeBytes),
    width: image.width,
    height: image.height,
    isPrimary: image.isPrimary,
    sortOrder: image.sortOrder,
    expiresIn: download.expiresIn,
  };
}

async function hasPropertyAccess(propertyId: string, auth: AuthContext) {
  let property = null;
  if (auth.userRole !== "ADMIN") {
    property = await prisma.property.findFirst({
      where: {
        id: propertyId,
        OR: [
          { ownerId: auth.userId },
          {
            members: {
              some: {
                userId: auth.userId,
                role: { in: ["ADMIN", "MANAGER"] },
              },
            },
          },
        ],
      },
    });
  } else {
    property = await prisma.property.findUnique({
      where: { id: propertyId },
    });
  }

  return property;
}

function getStagingKey(
  propertyId: string,
  uploadId: string,
  extension: string,
) {
  return `properties/${propertyId}/images/staging/${uploadId}.${extension}`;
}
function getFinalKey(propertyId: string, uploadId: string) {
  return `properties/${propertyId}/images/${uploadId}.webp`;
}

export async function createProperty(req: Request, res: Response) {
  const validation = createPropertyDTOSchema.safeParse(req.body);
  if (!validation.success)
    return res
      .status(400)
      .json({ message: "Invalid data", errors: validation.error.issues });

  const { data } = validation;

  const property = await prisma.property.create({
    data: {
      ...data,
      ownerId: req.auth?.userId!,
    },
  });

  return res.status(201).json(property);
}

export async function getUserProperties(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const properties = await prisma.property.findMany({
      where: {
        OR: [
          { ownerId: req.auth!.userId },
          {
            members: {
              some: {
                userId: req.auth!.userId,
                role: { in: ["ADMIN", "MANAGER"] },
              },
            },
          },
        ],
      },
      include: {
        images: {
          where: { isPrimary: true },
          select: {
            id: true,
            storageKey: true,
            altText: true,
            contentType: true,
            sizeBytes: true,
            width: true,
            height: true,
            isPrimary: true,
            sortOrder: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const data = await Promise.all(
      properties.map(async (property) => ({
        ...property,
        images: await Promise.all(property.images.map(serializePropertyImage)),
      })),
    );

    return res.json({ data });
  } catch (error) {
    req.log.error({ error });
    next(error);
  }
}

export async function getProperties(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const validation = getPropertiesQuerySchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid parameters",
        errors: validation.error.issues,
      });
    }

    const { sort, slug, search, limit, page } = validation.data;

    const where: Prisma.PropertyWhereInput = {
      status: "PUBLISHED",

      ...(req.auth?.userId && {
        NOT: {
          OR: [
            {
              ownerId: req.auth.userId,
            },
            {
              members: {
                some: {
                  userId: req.auth.userId,
                  role: {
                    in: ["ADMIN", "MANAGER"],
                  },
                },
              },
            },
          ],
        },
      }),
      ...(slug && { slug }),
      ...(search && {
        name: {
          contains: search,
          mode: "insensitive",
        },
      }),
    };

    const [properties, total] = await prisma.$transaction([
      prisma.property.findMany({
        where,
        orderBy: {
          createdAt: sort === "oldest" ? "asc" : "desc",
        },
        take: limit,
        skip: (page - 1) * limit,
        include: {
          images: {
            where: { isPrimary: true },
            select: {
              id: true,
              storageKey: true,
              altText: true,
              contentType: true,
              sizeBytes: true,
              width: true,
              height: true,
              isPrimary: true,
              sortOrder: true,
            },
          },
        },
      }),
      prisma.property.count({ where }),
    ]);

    const data = await Promise.all(
      properties.map(async (property) => ({
        ...property,
        images: await Promise.all(property.images.map(serializePropertyImage)),
      })),
    );

    return res.json({
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    req.log.error({ error });
    next(error);
  }
}

export async function getPropertyById(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) {
  try {
    const params = propertyIdParamsSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        message: "Invalid property ID",
        errors: params.error.issues,
      });
    }

    const property = await prisma.property.findUnique({
      where: {
        id: params.data.id,
        OR: [
          {
            status: "PUBLISHED",
          },
          {
            ownerId: req.auth?.userId,
          },
          {
            members: {
              some: {
                userId: req.auth?.userId,
                role: {
                  in: ["ADMIN", "MANAGER"],
                },
              },
            },
          },
        ],
      },
      include: {
        images: {
          orderBy: [
            {
              sortOrder: "asc",
            },
            {
              createdAt: "asc",
            },
          ],
          select: {
            id: true,
            storageKey: true,
            altText: true,
            contentType: true,
            sizeBytes: true,
            width: true,
            height: true,
            isPrimary: true,
            sortOrder: true,
          },
        },
      },
    });

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    const serializedProperty = {
      ...property,
      images: await Promise.all(property.images.map(serializePropertyImage)),
    };

    return res.json({ property: serializedProperty });
  } catch (error) {
    req.log.error({ error });
    next(error);
  }
}

export async function updateProperty(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) {
  req.log.debug({
    hasCookies: Boolean(req.headers.cookie),
    hasAuthorization: Boolean(req.headers.authorization),
    origin: req.headers.origin,
  });
  try {
    const params = propertyIdParamsSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        message: "Invalid property ID",
        errors: params.error.issues,
      });
    }

    const validation = updatePropertyDTOSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid data",
        errors: validation.error.issues,
      });
    }

    const property = await hasPropertyAccess(params.data.id, req.auth!);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    const updated = await prisma.property.update({
      where: {
        id: property.id,
      },
      data: validation.data,
    });

    return res.json({
      property: updated,
    });
  } catch (error) {
    req.log.error({ error });
    next(error);
  }
}

export async function deleteProperty(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) {
  try {
    const params = propertyIdParamsSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        message: "Invalid property ID",
        errors: params.error.issues,
      });
    }

    const property = await prisma.property.findUnique({
      where: { id: params.data.id },
      select: {
        id: true,
        ownerId: true,
      },
    });

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    const isOwner = property.ownerId === req.auth!.userId;
    const isAdmin = req.auth!.userRole === "ADMIN";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "You cannot delete this property",
      });
    }

    const images = await prisma.propertyImage.findMany({
      where: {
        propertyId: property.id,
      },
      select: {
        storageKey: true,
      },
    });

    await prisma.property.delete({
      where: { id: property.id },
    });

    try {
      const result = await storage.deleteMany(
        images.map((image) => image.storageKey),
      );

      if (result.failed.length > 0)
        req.log.error(
          { failed: result.failed },
          "Some property images could not be deleted",
        );
    } catch (err) {
      req.log.error(
        { err, propertyId: property.id },
        "Failed to delete property images from storage",
      );
    }

    return res.status(204).send();
  } catch (error) {
    req.log.error({ error });
    next(error);
  }
}

export async function createImageUploadUrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const params = propertyImageParamsSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        message: "Invalid property ID",
        errors: params.error.issues,
      });
    }

    const body = createImageUploadSchema.safeParse(req.body);

    if (!body.success) {
      return res.status(400).json({
        message: "Invalid image data",
        errors: body.error.issues,
      });
    }

    const { propertyId } = params.data;
    const { contentType, sizeBytes, altText } = body.data;

    const property = await hasPropertyAccess(propertyId, req.auth!);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    const uploadId = randomUUIDv7();
    const extension = IMAGE_EXTENSIONS[contentType];

    const key = getStagingKey(propertyId, uploadId, extension);

    const upload = await storage.createUploadUrl({
      key,
      contentType,
      sizeBytes,
      expiresIn: IMAGE_UPLOAD_URL_EXPIRATION,
    });

    return res.status(201).json({
      uploadId,
      key,
      upload,
      metadata: {
        contentType,
        sizeBytes,
        altText,
      },
    });
  } catch (error) {
    req.log.error({ error });
    next(error);
  }
}

// -----------------------------------------------------------------------------
// POST /properties/:propertyId/images/:uploadId/complete
// -----------------------------------------------------------------------------

export async function completeImageUpload(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const params = uploadImageParamsSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        message: "Invalid upload parameters",
        errors: params.error.issues,
      });
    }

    const body = completeImageUploadSchema.safeParse(req.body ?? {});

    if (!body.success) {
      return res.status(400).json({
        message: "Invalid image data",
        errors: body.error.issues,
      });
    }

    const { propertyId } = params.data;
    const { altText, uploadId } = body.data;

    const property = await hasPropertyAccess(propertyId, req.auth!);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    // -------------------------------------------------------------------------
    // 1. Recupera l'immagine originale
    // -------------------------------------------------------------------------

    let metadata = null;
    let stagingKey: string | null = null;
    let expectedContentType: string | null = null;

    for (const [contentType, extension] of Object.entries(IMAGE_EXTENSIONS)) {
      const key = getStagingKey(propertyId, uploadId, extension);

      const result = await storage.getMetadata(key);

      if (result) {
        metadata = result;
        stagingKey = key;
        expectedContentType = contentType;
        break;
      }
    }

    if (!metadata || !stagingKey) {
      return res.status(404).json({
        message: "Uploaded image not found",
      });
    }
    if (!expectedContentType || metadata.contentType !== expectedContentType) {
      await storage.delete(stagingKey).catch((err) => {
        req.log.warn(
          { err, stagingKey },
          "Failed to delete invalid stagin image",
        );
      });

      return res.status(400).json({
        message: "Image content type does not match the uploaded file",
      });
    }

    const contentTypeValidation = imageContentTypeSchema.safeParse(
      metadata.contentType,
    );

    if (!contentTypeValidation.success) {
      await storage.delete(stagingKey);

      return res.status(400).json({
        message: "Unsupported image format",
      });
    }

    if (
      metadata.sizeBytes === undefined ||
      metadata.sizeBytes <= 0 ||
      metadata.sizeBytes > MAX_IMAGE_SIZE_BYTES
    ) {
      await storage.delete(stagingKey);

      return res.status(400).json({
        message: "Invalid image size",
      });
    }

    // -------------------------------------------------------------------------
    // 3. Controlla che non sia già stata registrata
    // -------------------------------------------------------------------------

    const finalKey = getFinalKey(propertyId, uploadId);

    const existingImage = await prisma.propertyImage.findUnique({
      where: {
        storageKey: finalKey,
      },
    });

    if (existingImage) {
      await storage.delete(stagingKey).catch((error) => {
        req.log.warn({ error, stagingKey }, "Failed to delete staging image");
      });

      return res.json({
        message: "Image already registered",
        image: await serializePropertyImage(existingImage),
      });
    }

    // -------------------------------------------------------------------------
    // 4. Scarica e processa l'immagine
    // -------------------------------------------------------------------------

    let originalBuffer: Buffer;

    try {
      originalBuffer = await storage.download(stagingKey);
    } catch (error) {
      req.log.error({ error, stagingKey }, "Failed to download original image");
      throw error;
    }

    let processedImage;

    try {
      processedImage = await processImage(
        originalBuffer,
        contentTypeValidation.data,
      );
    } catch (error) {
      // Un'immagine non valida non deve rimanere nello staging.
      await storage.delete(stagingKey).catch((deleteError) => {
        req.log.warn(
          { error: deleteError, stagingKey },
          "Failed to delete invalid staging image",
        );
      });

      return res.status(400).json({
        message: "Invalid or corrupted image",
      });
    }

    // -------------------------------------------------------------------------
    // 5. Carica il WebP definitivo
    // -------------------------------------------------------------------------

    await storage.upload({
      key: finalKey,
      body: processedImage.buffer,
      contentType: processedImage.contentType,
      sizeBytes: processedImage.sizeBytes,
      cacheControl: "public, max-age=31536000, immutable",
    });

    // -------------------------------------------------------------------------
    // 6. Registra l'immagine nel database
    // -------------------------------------------------------------------------

    let image;

    try {
      image = await prisma.$transaction(async (tx) => {
        const [aggregate, primaryImage] = await Promise.all([
          tx.propertyImage.aggregate({
            where: {
              propertyId,
            },
            _max: {
              sortOrder: true,
            },
          }),
          tx.propertyImage.findFirst({
            where: {
              propertyId,
              isPrimary: true,
            },
            select: {
              id: true,
            },
          }),
        ]);

        const nextSortOrder = (aggregate._max.sortOrder ?? -1) + 1;

        return tx.propertyImage.create({
          data: {
            propertyId,
            storageKey: finalKey,
            contentType: processedImage.contentType,
            sizeBytes: BigInt(processedImage.sizeBytes),
            width: processedImage.width,
            height: processedImage.height,
            altText,
            sortOrder: nextSortOrder,
            isPrimary: !primaryImage,
          },
        });
      });
    } catch (error) {
      req.log.error({ error, finalKey }, "Failed to register processed image");

      throw error;
    }

    // -------------------------------------------------------------------------
    // 7. Elimina l'originale temporaneo
    // -------------------------------------------------------------------------

    await storage.delete(stagingKey).catch((error) => {
      // L'immagine è già salvata correttamente.
      // Un eventuale errore di pulizia non deve invalidare l'upload.
      req.log.warn({ error, stagingKey }, "Failed to delete staging image");
    });

    // -------------------------------------------------------------------------
    // 8. Risposta
    // -------------------------------------------------------------------------

    return res.status(201).json({
      message: "Image uploaded successfully",
      image: await serializePropertyImage(image),
    });
  } catch (error) {
    req.log.error({ error });
    next(error);
  }
}

// -----------------------------------------------------------------------------
// GET /properties/:propertyId/images
// -----------------------------------------------------------------------------

export async function getPropertyImages(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const params = propertyImageParamsSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        message: "Invalid property ID",
        errors: params.error.issues,
      });
    }

    const { propertyId } = params.data;

    const property = await hasPropertyAccess(propertyId, req.auth!);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    const images = await prisma.propertyImage.findMany({
      where: {
        propertyId,
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    const imagesWithUrls = await Promise.all(
      images.map(serializePropertyImage),
    );

    return res.json({
      images: imagesWithUrls,
    });
  } catch (error) {
    req.log.error({ error });
    next(error);
  }
}

// -----------------------------------------------------------------------------
// GET /properties/:propertyId/images/:imageId/url
// -----------------------------------------------------------------------------

export async function getPropertyImageUrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const params = deleteImageParamsSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        message: "Invalid image parameters",
        errors: params.error.issues,
      });
    }

    const { propertyId, imageId } = params.data;

    const property = await hasPropertyAccess(propertyId, req.auth!);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    const image = await prisma.propertyImage.findFirst({
      where: {
        id: imageId,
        propertyId,
      },
    });

    if (!image) {
      return res.status(404).json({
        message: "Image not found",
      });
    }

    const download = await storage.createDownloadUrl({
      key: image.storageKey,
      expiresIn: IMAGE_DOWNLOAD_URL_EXPIRATION,
      responseContentType: image.contentType,
      responseContentDisposition: "inline",
    });

    return res.json({
      imageId: image.id,
      url: download.url,
      expiresIn: download.expiresIn,
    });
  } catch (error) {
    req.log.error({ error });
    next(error);
  }
}

// -----------------------------------------------------------------------------
// DELETE /properties/:propertyId/images/:imageId
// -----------------------------------------------------------------------------

export async function deletePropertyImage(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const params = deleteImageParamsSchema.safeParse(req.params);

    if (!params.success) {
      return res.status(400).json({
        message: "Invalid image parameters",
        errors: params.error.issues,
      });
    }

    const { propertyId, imageId } = params.data;

    const property = await hasPropertyAccess(propertyId, req.auth!);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    const image = await prisma.propertyImage.findFirst({
      where: {
        id: imageId,
        propertyId,
      },
      select: {
        id: true,
        storageKey: true,
        isPrimary: true,
      },
    });

    if (!image) {
      return res.status(404).json({
        message: "Image not found",
      });
    }

    const nextPrimary = image.isPrimary
      ? await prisma.propertyImage.findFirst({
          where: {
            propertyId,
            id: { not: image.id },
          },
          orderBy: [
            {
              sortOrder: "asc",
            },
            { createdAt: "asc" },
          ],
          select: {
            id: true,
          },
        })
      : null;

    await prisma.$transaction(async (tx) => {
      const nextPrimary = image.isPrimary
        ? await tx.propertyImage.findFirst({
            where: {
              propertyId,
              id: {
                not: image.id,
              },
            },
            orderBy: [
              {
                sortOrder: "asc",
              },
              {
                createdAt: "asc",
              },
            ],
            select: {
              id: true,
            },
          })
        : null;

      await tx.propertyImage.delete({
        where: {
          id: image.id,
        },
      });

      if (nextPrimary) {
        await tx.propertyImage.update({
          where: {
            id: nextPrimary.id,
          },
          data: {
            isPrimary: true,
          },
        });
      }
    });

    try {
      await storage.delete(image.storageKey);
    } catch (err) {
      req.log.error(
        { err, key: image.storageKey },
        "Failed to delete image from storage",
      );
    }

    return res.json({
      message: "Image deleted successfully",
      imageId: image.id,
    });
  } catch (error) {
    req.log.error({ error });
    next(error);
  }
}
