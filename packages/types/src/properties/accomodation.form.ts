import { z } from "zod";
import { optionlFormText, optionalFormNumber } from "../form.common";
import { AccommodationType } from "@repo/property-db/generated/enums";

export const accommodationTypeSchema = z.enum(AccommodationType);

export const accommodationFormSchema = z.object({
  name: z.string().trim().min(2).max(150),

  description: optionlFormText(),

  type: accommodationTypeSchema,

  maxGuests: z.coerce.number().int().min(1).max(100),

  bedrooms: z.coerce.number().int().min(0).max(100),

  beds: z.coerce.number().int().min(1).max(100),

  bathrooms: z.coerce.number().min(0.5).max(100),

  areaSqm: optionalFormNumber(1, 10000),

  quantity: z.coerce.number().int().min(1).max(1000),
});

export type AccommodationFormInput = z.input<typeof accommodationFormSchema>;

export type AccommodationFormData = z.output<typeof accommodationFormSchema>;

export const createAccommodationDtoSchema = z.strictObject({
  name: z.string().trim().min(2).max(150),

  description: z.string().trim().max(5000).nullable().optional(),

  type: accommodationTypeSchema,

  maxGuests: z.number().int().min(1).max(100),

  bedrooms: z.number().int().min(0).max(100),

  beds: z.number().int().min(1).max(100),

  bathrooms: z.number().min(0.5).max(100),

  areaSqm: z.number().min(1).max(10000).nullable().optional(),

  quantity: z.number().int().min(1).max(1000),
});

export const updateAccommodationDtoSchema =
  createAccommodationDtoSchema.partial();

export type CreateAccommodationDto = z.infer<
  typeof createAccommodationDtoSchema
>;

export type UpdateAccommodationDto = z.infer<
  typeof updateAccommodationDtoSchema
>;
