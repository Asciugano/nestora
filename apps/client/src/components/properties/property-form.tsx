"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Save } from "lucide-react";

import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import { Textarea } from "@repo/ui/components/ui/textarea";
import { Field } from "@repo/ui/components/ui/field";
import { Label } from "@repo/ui/components/ui/label";

import {
  propertyFormSchema,
  type PropertyFormInput,
  type PropertyFormData,
  type Property,
  type PropertyType,
  PropertyWithImages,
} from "@repo/types";

import { ApiError } from "@/lib/api/client";
import { formatPropertyType } from "@/lib/property";
import { useCreateProperty, useUpdateProperty } from "@/hooks/use-properties";
import { uploadPropertyImages } from "@/lib/api/property-image";
import { PropertyImageUploader } from "./property-image-uploader";

const propertyTypes: PropertyType[] = [
  "HOTEL",
  "APARTMENT",
  "VILLA",
  "BED_AND_BREAKFAST",
  "HOSTEL",
  "RESORT",
];

const defaultValues: PropertyFormInput = {
  name: "",
  slug: "",
  type: "HOTEL",
  description: "",
  address: "",
  city: "",
  region: "",
  postalCode: "",
  countryCode: "IT",
  latitude: "",
  longitude: "",
  phone: "",
  email: "",
  website: "",
};

function generateSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/g, "");
}

function getPropertyValues(property?: Property): PropertyFormInput {
  if (!property) {
    return { ...defaultValues };
  }

  return {
    name: property.name,
    slug: property.slug,
    type: property.type,
    description: property.description ?? "",
    address: property.address,
    city: property.city,
    region: property.region ?? "",
    postalCode: property.postalCode ?? "",
    countryCode: property.countryCode,
    latitude: property.latitude?.toString() ?? "",
    longitude: property.longitude?.toString() ?? "",
    phone: property.phone ?? "",
    email: property.email ?? "",
    website: property.website ?? "",
  };
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p className="text-sm text-destructive" role="alert">
      {message}
    </p>
  );
}

export function PropertyForm({ property }: { property?: PropertyWithImages }) {
  const router = useRouter();

  const isEditing = Boolean(property);
  const slugManuallyEdited = useRef(false);

  const createMutation = useCreateProperty();
  const updateMutation = useUpdateProperty();

  const isPending = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    clearErrors,
    reset,
    formState: { errors, isDirty },
  } = useForm<PropertyFormInput, unknown, PropertyFormData>({
    resolver: zodResolver(propertyFormSchema),
    defaultValues,
    mode: "onBlur",
  });

  const name = useWatch({
    control,
    name: "name",
  });

  const description = useWatch({
    control,
    name: "description",
  });

  // TODO: Mantere le immagini se gia presenti
  const [images, setImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState(property?.images ?? []);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [createdPropertyId, setCreatedPropertyId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    slugManuallyEdited.current = false;
    reset(getPropertyValues(property));
    setImages([]);
    setExistingImages(property?.images ?? []);
  }, [property, reset]);

  function handleNameChange(value: string) {
    if (!slugManuallyEdited.current) {
      setValue("slug", generateSlug(value), {
        shouldDirty: true,
        shouldValidate: true,
      });
    }

    clearErrors("slug");
  }

  const nameField = register("name");
  const slugField = register("slug");

  const onSubmit: SubmitHandler<PropertyFormData> = async (values) => {
    const payload = {
      ...values,
      description: values.description ?? undefined,
      region: values.region ?? undefined,
      postalCode: values.postalCode ?? undefined,
      phone: values.phone ?? undefined,
      email: values.email ?? undefined,
      website: values.website ?? undefined,
      latitude: values.latitude ?? undefined,
      longitude: values.longitude ?? undefined,
    };

    const promise = (async () => {
      let propertyId = property?.id ?? createdPropertyId;
      if (propertyId) {
        updateMutation.mutateAsync({
          propertyId: propertyId,
          data: payload,
        });
      } else {
        const createdProperty = await createMutation.mutateAsync(payload);

        propertyId = createdProperty.id;
        setCreatedPropertyId(propertyId);
      }

      if (images.length > 0) {
        setIsUploadingImages(true);
        try {
          await uploadPropertyImages(propertyId, images);
        } finally {
          setIsUploadingImages(false);
        }

        return propertyId;
      }
    })();
    toast.promise(promise, {
      loading: isEditing ? "Updating property..." : "Creating property...",
      success: isEditing
        ? "Property updated successfully!"
        : "Property created successfully!",
      error: (error) =>
        error instanceof Error ? error.message : "Something went wrong.",
    });

    try {
      await promise;

      setImages([]);
      setCreatedPropertyId(null);

      if (!isEditing) {
        router.push("/dashboard/properties");
      } else {
        reset(getPropertyValues(property));
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setError("slug", {
          type: "server",
          message: "This slug is already in use.",
        });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* General information */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">General information</h2>
          <p className="text-sm text-muted-foreground">
            Add the basic information about your property.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={!!errors.name}>
            <Label htmlFor="name">Property name *</Label>
            <Input
              id="name"
              placeholder="Grand Hotel Milano"
              {...nameField}
              onChange={(event) => {
                nameField.onChange(event);
                handleNameChange(event.target.value);
              }}
              aria-invalid={!!errors.name}
            />
            <FieldError message={errors.name?.message} />
          </Field>

          <Field data-invalid={!!errors.type}>
            <Label htmlFor="type">Property type *</Label>
            <select
              id="type"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              {...register("type")}
            >
              {propertyTypes.map((type) => (
                <option key={type} value={type}>
                  {formatPropertyType(type)}
                </option>
              ))}
            </select>
            <FieldError message={errors.type?.message} />
          </Field>
        </div>

        <Field data-invalid={!!errors.slug}>
          <Label htmlFor="slug">URL slug *</Label>
          <Input
            id="slug"
            placeholder="grand-hotel-milano"
            {...slugField}
            onChange={(event) => {
              slugManuallyEdited.current = true;
              slugField.onChange(event);
              clearErrors("slug");
            }}
            aria-invalid={!!errors.slug}
          />
          <p className="text-xs text-muted-foreground">
            Your public property URL will use this slug.
          </p>
          <FieldError message={errors.slug?.message} />
        </Field>

        <Field data-invalid={!!errors.description}>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            rows={5}
            maxLength={5000}
            placeholder="Describe your property..."
            {...register("description")}
            aria-invalid={!!errors.description}
          />
          <div className="flex justify-between gap-4">
            <FieldError message={errors.description?.message} />
            <p className="ml-auto text-xs text-muted-foreground">
              {description?.length ?? 0}/5000
            </p>
          </div>
        </Field>
      </section>

      <div className="border-t" />

      {/* Location */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">Location</h2>
          <p className="text-sm text-muted-foreground">
            Where is your property located?
          </p>
        </div>

        <Field data-invalid={!!errors.address}>
          <Label htmlFor="address">Address *</Label>
          <Input
            id="address"
            placeholder="Via Roma 123"
            {...register("address")}
            aria-invalid={!!errors.address}
          />
          <FieldError message={errors.address?.message} />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={!!errors.city}>
            <Label htmlFor="city">City *</Label>
            <Input
              id="city"
              placeholder="Milano"
              {...register("city")}
              aria-invalid={!!errors.city}
            />
            <FieldError message={errors.city?.message} />
          </Field>

          <Field>
            <Label htmlFor="region">Region</Label>
            <Input
              id="region"
              placeholder="Lombardia"
              {...register("region")}
            />
            <FieldError message={errors.region?.message} />
          </Field>

          <Field>
            <Label htmlFor="postalCode">Postal code</Label>
            <Input
              id="postalCode"
              placeholder="20121"
              {...register("postalCode")}
            />
            <FieldError message={errors.postalCode?.message} />
          </Field>

          <Field data-invalid={!!errors.countryCode}>
            <Label htmlFor="countryCode">Country code *</Label>
            <Input
              id="countryCode"
              maxLength={2}
              placeholder="IT"
              {...register("countryCode", {
                onChange: (event) => {
                  event.target.value = event.target.value.toUpperCase();
                },
              })}
              aria-invalid={!!errors.countryCode}
            />
            <FieldError message={errors.countryCode?.message} />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={!!errors.latitude}>
            <Label htmlFor="latitude">Latitude</Label>
            <Input
              id="latitude"
              type="number"
              step="any"
              placeholder="45.4642"
              {...register("latitude")}
              aria-invalid={!!errors.latitude}
            />
            <FieldError message={errors.latitude?.message} />
          </Field>

          <Field data-invalid={!!errors.longitude}>
            <Label htmlFor="longitude">Longitude</Label>
            <Input
              id="longitude"
              type="number"
              step="any"
              placeholder="9.1900"
              {...register("longitude")}
              aria-invalid={!!errors.longitude}
            />
            <FieldError message={errors.longitude?.message} />
          </Field>
        </div>
      </section>

      <div className="border-t" />

      {/* Contact */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">Contact information</h2>
          <p className="text-sm text-muted-foreground">
            Add the contact details for your property.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={!!errors.phone}>
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="+39 02 12345678"
              {...register("phone")}
              aria-invalid={!!errors.phone}
            />
            <FieldError message={errors.phone?.message} />
          </Field>

          <Field data-invalid={!!errors.email}>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="hotel@example.com"
              {...register("email")}
              aria-invalid={!!errors.email}
            />
            <FieldError message={errors.email?.message} />
          </Field>
        </div>

        <Field data-invalid={!!errors.website}>
          <Label htmlFor="website">Website</Label>
          <Input
            id="website"
            type="url"
            placeholder="https://example.com"
            {...register("website")}
            aria-invalid={!!errors.website}
          />
          <FieldError message={errors.website?.message} />
        </Field>
      </section>

      <div className="border-t" />

      <section className="space-y-5">
        <PropertyImageUploader
          images={images}
          onChange={setImages}
          existingImages={existingImages}
          onExistingImagesChange={setExistingImages}
          disabled={isPending || isUploadingImages}
        />
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse justify-end gap-3 border-t pt-6 sm:flex-row">
        <Button asChild type="button" variant="outline" disabled={isPending}>
          <Link href="/dashboard/properties">
            <ArrowLeft className="mr-2 size-4" />
            Cancel
          </Link>
        </Button>

        <Button
          type="submit"
          disabled={
            isPending ||
            isUploadingImages ||
            (isEditing && !isDirty && images.length === 0)
          }
        >
          {isPending || isUploadingImages ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : (
            <Save className="mr-2 size-4" />
          )}

          {isUploadingImages
            ? "Uploading images..."
            : isPending
              ? "Saving..."
              : isEditing
                ? "Save changes"
                : "Create property"}
        </Button>
      </div>
    </form>
  );
}
