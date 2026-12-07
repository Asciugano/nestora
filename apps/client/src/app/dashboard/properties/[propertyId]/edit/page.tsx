import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Loader2 } from "lucide-react";

import { PropertyForm } from "@/components/properties/property-form";
import { useProperty } from "@/hooks/use-properties";

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ propertyId: string }>;
}) {
  const { propertyId } = await params;

  const { data: property, isPending } = useProperty(propertyId);

  // TODO: Skeleton
  if (isPending) return <Loader2 className="animate-spin" />;

  if (!property) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-6 lg:p-10">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/dashboard/properties">Properties</Link>
        <ChevronRight className="size-4" />
        <Link href={`/dashboard/properties/${property.id}`}>
          {property.name}
        </Link>
        <ChevronRight className="size-4" />
        <span className="text-foreground">Edit</span>
      </div>

      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Edit property</h1>

        <p className="text-sm text-muted-foreground">
          Update the information about {property.name}.
        </p>
      </header>

      <div className="rounded-xl border bg-card p-6 sm:p-8">
        <PropertyForm property={property} />
      </div>
    </div>
  );
}
