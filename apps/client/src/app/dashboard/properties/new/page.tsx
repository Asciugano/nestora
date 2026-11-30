import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { PropertyForm } from "@/components/properties/new-property-form";

export default function NewPropertyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 p-6 lg:p-10">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/dashboard/properties">Properties</Link>
        <ChevronRight className="size-4" />
        <span className="text-foreground">New property</span>
      </div>

      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          Create a property
        </h1>

        <p className="text-sm text-muted-foreground">
          Start by adding the essential information about your property.
        </p>
      </header>

      <div className="rounded-xl border bg-card p-6 sm:p-8">
        <PropertyForm />
      </div>
    </div>
  );
}
