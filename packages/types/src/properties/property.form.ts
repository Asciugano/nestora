import { z } from "zod";
import {
  emptyToUndefined,
  optionalFormNumber,
  optionlFormText,
  slugSchema,
} from "../form.common";
import { PropertyType } from "@repo/property-db/generated/enums";

export const propertyTypeSchema = z.enum(PropertyType);

const countryCodeSchema = z
  .string()
  .trim()
  .length(2, "Country code must contain 2 characters")
  .regex(/^[A-Za-z]{2}$/, "Invalid country code")
  .transform((value) => value.toUpperCase());

export const propertyFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Name must contain at least 3 characters")
    .max(150),

  slug: slugSchema,

  description: optionlFormText(5000),
  type: propertyTypeSchema,

  address: z.string().trim().min(3, "Insert a valid address").max(255),

  city: z.string().trim().min(2, "Insert a valid city").max(100),

  region: optionlFormText(100),
  postalCode: optionlFormText(20),
  countryCode: countryCodeSchema,

  latitude: optionalFormNumber(-90, 90),
  longitude: optionalFormNumber(-180, 180),

  phone: optionlFormText(30),

  email: z
    .string()
    .transform((value) => {
      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    })
    .pipe(z.email("Insert a valid email").optional()),

  website: z
    .string()
    .transform((value) => {
      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    })
    .pipe(z.url("Insert a valid URL").max(255).optional()),
});

export type PropertyFormInput = z.input<typeof propertyFormSchema>;
export type PropertyFormData = z.output<typeof propertyFormSchema>;

export const createPropertyDTOSchema = z.strictObject({
  name: z.string().trim().min(3).max(150),
  slug: slugSchema,
  description: z.string().trim().max(5000).nullable().optional(),
  type: propertyTypeSchema,

  address: z.string().trim().min(3).max(255),
  city: z.string().trim().min(2).max(100),
  region: z.string().trim().max(100).nullable().optional(),
  postalCode: z.string().trim().max(20).nullable().optional(),
  countryCode: countryCodeSchema,

  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),

  phone: z.string().trim().max(30).nullable().optional(),
  email: z.email().nullable().optional(),
  website: z.url().max(255).nullable().optional(),
});

export const updatePropertyDTOSchema = createPropertyDTOSchema.partial();

export type CreatePropertyDTO = z.infer<typeof createPropertyDTOSchema>;

export type UpdatePropertyDTO = z.infer<typeof updatePropertyDTOSchema>;
