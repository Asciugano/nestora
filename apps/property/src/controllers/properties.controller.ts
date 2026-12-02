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

function getKey(propertyId: string, uploadId: string, extension: string) {
  return `properties/${propertyId}/images/${uploadId}.${extension}`;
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
  req: Request<{ id?: string }>,
  res: Response,
) {
  const ownerId = req.params.id || req.auth?.userId || "";
  const properties = await prisma.property.findMany({
    where: {
      ownerId: ownerId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return res.json(properties);
}

export async function getProperties(req: Request, res: Response) {
  const validation = getPropertiesQuerySchema.safeParse(req.query);
  if (!validation.success)
    return res.status(400).json({
      message: "Invalid parameters",
      errors: validation.error.issues,
    });

  const { sort, slug, search, limit, page } = validation.data;

  const orderBy: Prisma.PropertyOrderByWithRelationInput = {
    createdAt: sort === "oldest" ? "asc" : "desc",
  };

  const properties = await prisma.property.findMany({
    where: {
      status: "PUBLISHED",
      slug: slug as string,
      name: {
        contains: search as string,
        mode: "insensitive",
      },
    },
    orderBy,
    take: limit,
    skip: (page - 1) * limit,
    include: {
      images: {
        where: {
          isPrimary: true,
        },
        select: {
          id: true,
          storageKey: true,
          altText: true,
        },
      },
    },
  });

  return res.json(properties);
}

export async function getPropertyById(
  req: Request<{ id: string }>,
  res: Response,
) {
  const property = await prisma.property.findUnique({
    where: {
      id: req.params.id,
    },
  });

  if (!property)
    return res
      .status(404)
      .json({ message: "Unable to the requested property" });

  return res.json(property);
}

export async function updateProperty(
  req: Request<{ id: string }>,
  res: Response,
) {
  const params = propertyIdParamsSchema.safeParse(req.params);
  if (!params.success) {
    return res.status(400).json({
      message: "Invalid ID structure",
      errors: params.error.issues,
    });
  }

  const validation = updatePropertyDTOSchema.safeParse(req.body);

  if (!validation.success)
    return res.status(400).json({
      message: "Invalid data",
      errors: validation.error.issues,
    });

  const { data } = validation;

  const updated = await prisma.property.updateMany({
    where: {
      id: req.params.id,
      ownerId: req.auth?.userId,
    },
    data: {
      ...data,
      status: "ARCHIVED",
    },
  });

  if (updated.count === 0)
    return res.status(404).json({
      message: "Structure not found",
    });

  return res.json(updated);
}

export async function deleteProperty(
  req: Request<{ id: string }>,
  res: Response,
) {
  const property = await prisma.property.findUnique({
    where: {
      id: req.params.id,
    },
  });

  if (!property)
    return res
      .status(404)
      .json({ message: "Unable to find the requested property" });

  if (property.ownerId !== req.auth?.userId)
    return res
      .status(403)
      .json({ message: "Only the owner can delete the property" });

  await prisma.property.delete({
    where: {
      id: property.id,
    },
  });

  return res.status(204).send();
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

    const key = getKey(propertyId, uploadId, extension);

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

    const { propertyId, uploadId } = params.data;
    const { altText } = body.data;

    const property = await hasPropertyAccess(propertyId, req.auth!);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    let metadata = null;
    let storageKey: string | null = null;

    for (const extension of Object.values(IMAGE_EXTENSIONS)) {
      const key = getKey(propertyId, uploadId, extension);

      const result = await storage.getMetadata(key);

      if (result) {
        metadata = result;
        storageKey = key;
        break;
      }
    }

    if (!metadata || !storageKey) {
      return res.status(404).json({
        message: "Uploaded image not found",
      });
    }

    // Verifica il MIME type restituito dallo storage.
    const contentTypeValidation = imageContentTypeSchema.safeParse(
      metadata.contentType,
    );

    if (!contentTypeValidation.success) {
      await storage.delete(storageKey);

      return res.status(400).json({
        message: "Unsupported image format",
      });
    }

    if (
      metadata.sizeBytes === undefined ||
      metadata.sizeBytes <= 0 ||
      metadata.sizeBytes > MAX_IMAGE_SIZE_BYTES
    ) {
      await storage.delete(storageKey);

      return res.status(400).json({
        message: "Invalid image size",
      });
    }

    // Evita di registrare due volte lo stesso oggetto.
    const existingImage = await prisma.propertyImage.findUnique({
      where: {
        storageKey,
      },
    });

    if (existingImage) {
      return res.status(200).json({
        message: "Image already registered",
        image: {
          ...existingImage,
          sizeBytes: Number(existingImage.sizeBytes),
        },
      });
    }

    const image = await prisma.propertyImage.create({
      data: {
        propertyId,
        storageKey,
        contentType: contentTypeValidation.data,
        sizeBytes: BigInt(metadata.sizeBytes),
        altText,
      },
    });

    return res.status(201).json({
      message: "Image uploaded successfully",
      image: {
        ...image,
        sizeBytes: Number(image.sizeBytes),
      },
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

    return res.status(200).json({
      images: images.map((image) => ({
        ...image,
        sizeBytes: Number(image.sizeBytes),
      })),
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

    return res.status(200).json({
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
      },
    });

    if (!image) {
      return res.status(404).json({
        message: "Image not found",
      });
    }

    // Prima elimina il file dallo storage.
    await storage.delete(image.storageKey);

    // Poi elimina i metadati dal database.
    await prisma.propertyImage.delete({
      where: {
        id: image.id,
      },
    });

    return res.status(200).json({
      message: "Image deleted successfully",
      imageId: image.id,
    });
  } catch (error) {
    req.log.error({ error });
    next(error);
  }
}
