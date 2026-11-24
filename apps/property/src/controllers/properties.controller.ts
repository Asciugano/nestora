import { Prisma, prisma } from "@repo/property-db";
import {
  createPropertyDTOSchema,
  getPropertiesQuerySchema,
  propertyIdParamsSchema,
  updatePropertyDTOSchema,
} from "@repo/types";
import { Request, Response } from "express";

export async function createProperty(req: Request, res: Response) {
  const validation = createPropertyDTOSchema.safeParse(req.body);
  if (!validation.success)
    return res
      .status(400)
      .json({ message: "Invalid data", errors: validation.error.flatten() });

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
      errors: validation.error.flatten(),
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
      errors: params.error.flatten(),
    });
  }

  const validation = updatePropertyDTOSchema.safeParse(req.body);

  if (!validation.success)
    return res.status(400).json({
      message: "Invalid data",
      errors: validation.error.flatten(),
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
