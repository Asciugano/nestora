import Link from "next/link";
import { Building2, MapPin, MoreHorizontal } from "lucide-react";

import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
} from "@repo/ui/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/ui/components/ui/dropdown-menu";

import { PropertyStatusBadge } from "@/components/properties/property-status";
import { formatPropertyType } from "@/lib/format-property";
import { Property } from "@repo/types";

import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

interface PropertyCardProps {
  property: Property & {
    coverImageUrl?: string;
    coverImageAlt?: string;
    images?: string[];
  };
}

export function PropertyCard({ property }: PropertyCardProps) {
  const { data: session } = authClient.useSession();
  let user = null;
  if (!session) user = null;

  user = session?.user;

  const router = useRouter();

  return (
    <Card
      className="group overflow-hidden transition-shadow hover:shadow-md relative mx-auto w-full max-w-sm pt-0"
      onClick={() => router.push(`/dashboard/properties/${property.id}`)}
    >
      <div className="absolute inset-0 aspect-video bg-black/35">
        {property.coverImageUrl ? (
          <Image
            src={property.coverImageUrl}
            alt={property.coverImageAlt ?? property.name}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Building2 className="size-12 text-muted-foreground/30" />
          </div>
        )}
      </div>
      <CardHeader className="relative h-48 p-0">
        {property.ownerId === user?.id && (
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
        )}

        <CardAction>
          <div className="absolute left-4 top-4">
            <PropertyStatusBadge status={property.status} />
          </div>
        </CardAction>
      </CardHeader>

      <CardContent>
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3">
            {formatPropertyType(property.type)}
          </p>

          <h3 className="text-lg font-semibold tracking-tight">
            {property.name}
          </h3>

          <p className="text-md text-muted-foreground">
            {property.description}
          </p>

          <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-4">
            <MapPin className="size-3.5" />

            <span>
              {property.city}, {property.countryCode}
            </span>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full">Book a room</Button>
      </CardFooter>
    </Card>
  );
}
