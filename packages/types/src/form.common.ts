import { z } from "zod";

export const emptyToUndefined = (value: unknown) =>
  value === "" ? undefined : value;

export function optionlFormText(maxLength: number = 5000) {
  return z.preprocess(
    emptyToUndefined,
    z.string().trim().max(maxLength).optional(),
  );
}

export function optionalFormNumber(min: number, max: number) {
  return z.preprocess((value) => {
    if (value === "" || value === undefined) return undefined;
    return Number(value);
  }, z.number().min(min).max(max).optional());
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
