"use client";

import { useMemo, useState } from "react";

import { PageHeader } from "@repo/ui/components/header";
import { PropertiesFilters } from "@/components/properties/properties-filters";
import { PropertiesList } from "@/components/properties/properties-list";
import { Building2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useUserProperties } from "@/hooks/use-properties";
import { PropertyCardSkeleton } from "@/components/skeletons/property-card-skeleton";

export default function PropertiesPage() {
  const { isPending, data: properties } = useUserProperties();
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

  const router = useRouter();

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-6 lg:p-10">
      <PageHeader
        title="Mange your properties"
        icon={Building2}
        subtitle="Make your properties look super good for the audience"
        actions={[
          {
            title: "Add property",
            icon: Plus,
            action: () => {
              router.push("/dashboard/properties/new");
            },
          },
        ]}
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
