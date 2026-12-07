import { z } from "zod";

export const emptyToUndefined = (value: unknown) =>
  value === "" ? undefined : value;

export function optionlFormText(maxLength: number = 5000) {
  return z
    .string()
    .transform((value) => {
      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    })
    .pipe(z.string().max(maxLength).optional());
}

export function optionalFormNumber(min: number, max: number) {
  return z
    .string()
    .transform((value) => {
      if (value.trim() === "") return undefined;
      return Number(value);
    })
    .pipe(z.number().min(min).max(max).optional());
}

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Slug must contain at least 3 characters")
  .max(100, "Slug cannot exceed 100 characters")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers and hyphens only",
  );
