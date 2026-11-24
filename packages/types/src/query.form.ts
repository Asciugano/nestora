import { z } from "zod";
import { slugSchema } from "./form.common";

export const propertyIdParamsSchema = z.object({
  id: z.uuidv7(),
});

export const propertySlugParamsSchema = z.object({
  slug: slugSchema,
});

export const getPropertiesQuerySchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),

  slug: slugSchema.optional(),

  sort: z.enum(["newest", "oldest"]).default("newest"),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  page: z.coerce.number().int().min(1).default(1),
});

export type GetPropertiesQuery = z.infer<typeof getPropertiesQuerySchema>;
