import { Prisma, prisma } from "@repo/property-db";
import { Request, Response } from "express";

export async function createProperty(req: Request, res: Response) {
  const data: Prisma.PropertyCreateInput = req.body;
  data.ownerId = req.auth?.userId!;

  const property = await prisma.property.create({ data });

  return res.status(201).json(property);
}

export async function getPropertyUserProperties(req: Request, res: Response) {
  const properties = await prisma.property.findMany({
    where: {
      ownerId: req.auth?.userId,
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
  const data: Prisma.PropertyUpdateInput = req.body;

  const updated = await prisma.property.update({
    where: {
      id: req.params.id,
      ownerId: req.auth?.userId,
    },
    data,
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

  return res.status(204).send();
}
