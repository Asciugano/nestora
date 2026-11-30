import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@repo/ui/components/ui/button";

export function PropertiesHeader() {
  return (
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">
          Property management
        </p>

        <h1 className="text-3xl font-semibold tracking-tight">My properties</h1>

        <p className="text-sm text-muted-foreground">
          Manage your properties, accommodations and listings.
        </p>
      </div>

      <Button asChild>
        <Link href="/dashboard/properties/new">
          <Plus className="mr-2 size-4" />
          Add property
        </Link>
      </Button>
    </div>
  );
}
