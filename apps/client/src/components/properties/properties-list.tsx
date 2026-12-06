import { Building2 } from "lucide-react";

import { PropertyCard } from "./property-card";
import { Property, PropertyWithImages } from "@repo/types";

export function PropertiesList({
  properties,
}: {
  properties: PropertyWithImages[];
}) {
  if (!properties.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center">
        <div className="mb-4 rounded-full bg-muted p-4">
          <Building2 className="size-7 text-muted-foreground" />
        </div>

        <h3 className="font-semibold">No properties found</h3>

        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Try changing your search or filters to find your properties.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {properties.map((property) => (
        <PropertyCard key={property.id} property={property} />
      ))}
    </div>
  );
}
