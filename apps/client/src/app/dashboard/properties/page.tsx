"use client";

import { useMemo, useState } from "react";

import { PageHeader } from "@repo/ui/components/header";
import { PropertiesFilters } from "@/components/properties/properties-filters";
import { PropertiesList } from "@/components/properties/properties-list";
import { Building2, Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useProperties, useUserProperties } from "@/hooks/use-properties";

export default function PropertiesPage() {
  const { isPending, data: properties } = useUserProperties();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  console.log(properties);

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

  // TODO: skeleton
  if (isPending) return <Loader2 className="animate-spin" />;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-6 lg:p-10">
      <PageHeader
        title="My Properties"
        icon={Building2}
        subtitle="View and manage your properties"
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

        <PropertiesList properties={filteredProperties} />
      </section>
    </div>
  );
}
