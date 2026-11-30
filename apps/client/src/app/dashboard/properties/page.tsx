"use client";

import { useMemo, useState } from "react";

import { properties } from "@/mock-data/properties";

import { PropertiesHeader } from "@/components/properties/properties-header";
import { PropertiesStats } from "@/components/properties/property-stats";
import { PropertiesFilters } from "@/components/properties/properties-filters";
import { PropertiesList } from "@/components/properties/properties-list";

export default function PropertiesPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        property.name.toLowerCase().includes(query) ||
        property.city.toLowerCase().includes(query) ||
        property.address.toLowerCase().includes(query);

      const matchesStatus = status === "ALL" || property.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-6 lg:p-10">
      <PropertiesHeader />

      <PropertiesStats properties={properties} />

      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Your properties
          </h2>

          <p className="text-sm text-muted-foreground">
            Manage and monitor all your accommodation listings.
          </p>
        </div>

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
