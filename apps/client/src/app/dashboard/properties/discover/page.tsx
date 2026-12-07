"use client";

import { useMemo, useState } from "react";

import { PageHeader } from "@repo/ui/components/header";
import { PropertiesFilters } from "@/components/properties/properties-filters";
import { PropertiesList } from "@/components/properties/properties-list";
import { Building2 } from "lucide-react";
import { useProperties } from "@/hooks/use-properties";
import { PropertyCardSkeleton } from "@/components/skeletons/property-card-skeleton";

export default function PropertiesPage() {
  const { isPending, data: properties } = useProperties();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const filteredProperties = useMemo(() => {
    return (
      properties?.filter((property) => {
        const query = search.trim().toLowerCase();

        const matchesSearch =
          !query ||
          property.name.toLowerCase().includes(query) ||
          property.city.toLowerCase().includes(query) ||
          property.address.toLowerCase().includes(query);

        const matchesStatus = status === "ALL" || property.status === status;

        return matchesSearch && matchesStatus;
      }) ?? []
    );
  }, [search, status, properties]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-6 lg:p-10">
      <PageHeader
        title="Discover new properties"
        icon={Building2}
        subtitle="Discover the best soluntions for your trip"
      />

      <section className="space-y-5">
        <PropertiesFilters
          search={search}
          status={status}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
        />

        {isPending ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <PropertyCardSkeleton key={index} />
            ))}
          </div>
        ) : (
          <PropertiesList properties={filteredProperties} />
        )}
      </section>
    </div>
  );
}
