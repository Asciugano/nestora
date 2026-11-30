import Link from "next/link";
import { ArrowUpRight, Building2, MapPin, MoreHorizontal } from "lucide-react";

import { Button } from "@repo/ui/components/ui/button";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/ui/components/ui/dropdown-menu";

import { PropertyStatusBadge } from "@/components/properties/property-status";
import { formatPropertyType } from "@/lib/format-property";

export function PropertyCard({ property }: { property: any }) {
  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-md">
      <div className="relative flex h-48 items-center justify-center bg-muted">
        <Building2 className="size-12 text-muted-foreground/30" />

        <div className="absolute left-4 top-4">
          <PropertyStatusBadge status={property.status} />
        </div>

        <div className="absolute right-3 top-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="size-8">
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/dashboard/properties/${property.id}`}>
                  Manage property
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link href={`/dashboard/properties/${property.id}/edit`}>
                  Edit property
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <CardContent className="space-y-4 p-5">
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {formatPropertyType(property.type)}
          </p>

          <h3 className="text-lg font-semibold tracking-tight">
            {property.name}
          </h3>

          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-3.5" />

            <span>
              {property.city}, {property.countryCode}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t pt-4">
          <span className="text-xs text-muted-foreground">
            Updated {new Date(property.updatedAt).toLocaleDateString("en-GB")}
          </span>

          <Button asChild variant="outline" size="sm">
            <Link href={`/dashboard/properties/${property.id}`}>
              Manage
              <ArrowUpRight className="ml-2 size-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
