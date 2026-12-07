import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@repo/ui/components/ui/card";
import { Skeleton } from "@repo/ui/components/ui/skeleton";

export function PropertyCardSkeleton() {
  return (
    <Card className="relative mx-auto w-full max-w-sm overflow-hidden pt-0">
      <CardHeader className="relative h-48 p-0">
        {/* INFO: Image */}
        <Skeleton className="absolute inset-0 rounded-none" />

        {/* INFO: Status Badge */}
        <Skeleton className="absolute left-4 top-4 h-6 w-20 rounded-full" />

        <Skeleton className="absolute right-3 top-3 size-8 rounded-md" />
      </CardHeader>

      <CardContent>
        <div className="space-y-3">
          {/* INFO: Property type */}
          <Skeleton className="mb-3 h-3 w-24" />

          {/* INFO: Property Name */}
          <Skeleton className="h-6 w-3/4" />

          {/* INFO: Description */}
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>

          {/* INFO: Location */}
          <div className="mt-4 flex items-center gap-2">
            <Skeleton className="size-4 rounded-full" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <Skeleton className="h-9 w-full rounded-md" />
      </CardFooter>
    </Card>
  );
}
