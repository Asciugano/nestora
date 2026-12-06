"use client";

import Image from "next/image";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CalendarCheck,
  CalendarDays,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash,
} from "lucide-react";

import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { Separator } from "@repo/ui/components/ui/separator";

import { PropertyStatusBadge } from "@/components/properties/property-status";
import { formatPropertyType } from "@/lib/property";
import { authClient } from "@/lib/auth-client";
import { ImageCarousel } from "@repo/ui/components/image-carousel";
import { useDeleteProperty, useProperty } from "@/hooks/use-properties";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useMemo } from "react";

export default function PropertyDetailsPage() {
  const { mutateAsync: deletePropertyMutationAsync } = useDeleteProperty();
  const router = useRouter();
  const params = useParams<{ propertyId: string }>();
  const { data: session } = authClient.useSession();
  const {
    data: property,
    isPending,
    isError,
    error,
  } = useProperty(params.propertyId);
  const user = session?.user;

  const images = useMemo(
    () =>
      [...(property?.images ?? [])]
        .filter((image) => image.url?.trim())
        .sort(
          (a, b) =>
            Number(b.isPrimary) - Number(a.isPrimary) ||
            a.sortOrder - b.sortOrder,
        )
        .map((image) => image.url),
    [property?.images],
  );

  if (isPending)
    // TODO: skeleton
    return <Loader2 className="animate-spin" />;

  if (isError || !property)
    return (
      <div className="space-y-4 p-6">
        <p>Unable to load property</p>

        <p className="text-sm text-muted-foreground">{error.message}</p>
      </div>
    );

  const location = [
    property.address,
    property.city,
    property.region,
    property.postalCode,
    property.countryCode,
  ]
    .filter(Boolean)
    .join(", ");

  const createdAt = new Date(property.createdAt).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const canModify =
    user && (user.role === "ADMIN" || property.ownerId === user.id);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 pb-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link
          href="/dashboard/properties"
          className="flex items-center gap-1 transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Properties
        </Link>

        <span>/</span>
        <span className="text-foreground">{property.name}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight">
              {property.name}
            </h1>

            <PropertyStatusBadge status={property.status} />
          </div>

          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-4" />
            {property.city}, {property.countryCode}
          </p>
        </div>

        {canModify && (
          <Button asChild>
            <Link href={`/dashboard/properties/${property.id}/edit`}>
              <Pencil className="mr-2 size-4" />
              Edit property
            </Link>
          </Button>
        )}
      </div>

      {/* Cover image */}
      <div className="relative h-[260px] overflow-hidden rounded-xl border bg-muted sm:h-[420px]">
        <ImageCarousel
          images={images}
          alt={property.name}
          emptyState={
            <div className="flex flex-col items-center gap-3 text-muted-foreground">
              <Building2 className="size-16 opacity-30" />
              <p className="text-sm">No cover image available</p>
            </div>
          }
          renderImage={(src, alt, index) => (
            <Image
              src={src}
              alt={alt}
              fill
              unoptimized
              priority={index === 0}
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover"
            />
          )}
        />
      </div>

      {/* Main content */}
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Left column */}
        <div className="space-y-6">
          {/* Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Property overview</CardTitle>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">Property type</p>
                  <p className="mt-1 font-medium">
                    {formatPropertyType(property.type)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">
                    Property status
                  </p>
                  <div className="mt-1">
                    <PropertyStatusBadge status={property.status} />
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="mb-2 text-sm font-medium">Description</h3>

                <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">
                  {property.description || "No description available."}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Location */}
          <Card>
            <CardHeader>
              <CardTitle>Location</CardTitle>
            </CardHeader>

            <CardContent>
              <div className="flex gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <MapPin className="size-5 text-muted-foreground" />
                </div>

                <div className="min-w-0">
                  <p className="font-medium">Property address</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {location}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card>
            <CardHeader>
              <CardTitle>Contact information</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {property.email && (
                <div className="flex items-center gap-3">
                  <Mail className="size-4 text-muted-foreground" />
                  <a
                    href={`mailto:${property.email}`}
                    className="text-sm hover:underline"
                  >
                    {property.email}
                  </a>
                </div>
              )}

              {property.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="size-4 text-muted-foreground" />
                  <a
                    href={`tel:${property.phone}`}
                    className="text-sm hover:underline"
                  >
                    {property.phone}
                  </a>
                </div>
              )}

              {property.website && (
                <div className="flex items-center gap-3">
                  <Globe className="size-4 text-muted-foreground" />
                  <a
                    href={property.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm hover:underline"
                  >
                    {property.website}
                    <ExternalLink className="size-3" />
                  </a>
                </div>
              )}

              {!property.email && !property.phone && !property.website && (
                <p className="text-sm text-muted-foreground">
                  No contact information available.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <aside className="space-y-6">
          {/* Quick actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick actions</CardTitle>
            </CardHeader>

            <CardContent className="space-y-2">
              <Button asChild className="w-full justify-between">
                <Link href="#">
                  Book an appointment
                  <CalendarCheck className="size-4" />
                </Link>
              </Button>
              {canModify && (
                <div className="space-y-2">
                  <Button
                    asChild
                    className="w-full justify-between"
                    variant="outline"
                  >
                    <Link href={`/dashboard/properties/${property.id}/edit`}>
                      Edit property
                      <Pencil className="size-4" />
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    className="w-full justify-between"
                    variant="destructive"
                    onClick={async () => {
                      const promise = deletePropertyMutationAsync(property.id);

                      toast.promise(promise, {
                        loading: "Deleting property...",
                        success: "Property deleted successfully",
                        error: (error) =>
                          error instanceof Error
                            ? error.message
                            : "Failed to delete property",
                      });

                      try {
                        await promise;
                        router.push("/dashboard/properties");
                      } catch {
                        // L'errore è già gestito da toast.promise()
                      }
                    }}
                  >
                    Delete Property
                    <Trash className="size-4" />
                  </Button>

                  <Button
                    asChild
                    variant="outline"
                    className="w-full justify-between"
                  >
                    <Link href={`/dashboard/properties/${property.id}/edit`}>
                      Manage images
                      <ArrowUpRight className="size-4" />
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Information */}
          <Card>
            <CardHeader>
              <CardTitle>Information</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 size-4 text-muted-foreground" />

                <div>
                  <p className="text-sm font-medium">Created at</p>
                  <p className="text-sm text-muted-foreground">{createdAt}</p>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm font-medium">Property ID</p>
                <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
                  {property.id}
                </p>
              </div>

              <Separator />

              <div>
                <p className="text-sm font-medium">Country</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {property.countryCode}
                </p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
