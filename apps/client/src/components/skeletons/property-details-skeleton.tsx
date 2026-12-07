import { Card, CardContent, CardHeader } from "@repo/ui/components/ui/card";
import { Skeleton } from "@repo/ui/components/ui/skeleton";

export function PropertyDetailsSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="w-full min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Skeleton className="h-10 w-64 max-w-full sm:w-80" />
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
          <Skeleton className="h-5 w-48" />
        </div>

        <Skeleton className="h-10 w-full sm:w-36" />
      </div>

      {/* Cover image */}
      <Skeleton className="h-[260px] w-full rounded-xl sm:h-[420px]" />

      {/* Main content */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Left column */}
        <div className="min-w-0 space-y-6">
          {/* Overview */}
          <Card>
            <CardHeader>
              <Skeleton className="h-7 w-48" />
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-3">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-5 w-36" />
                </div>

                <div className="space-y-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-6 w-24 rounded-full" />
                </div>
              </div>

              <Skeleton className="h-px w-full" />

              <div className="space-y-3">
                <Skeleton className="h-5 w-32" />
                <div className="space-y-2.5">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-[90%]" />
                  <Skeleton className="h-4 w-[65%]" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location */}
          <Card>
            <CardHeader>
              <Skeleton className="h-7 w-28" />
            </CardHeader>

            <CardContent>
              <div className="flex gap-3">
                <Skeleton className="size-10 shrink-0 rounded-lg" />

                <div className="min-w-0 flex-1 space-y-3">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-[70%]" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card>
            <CardHeader>
              <Skeleton className="h-7 w-48" />
            </CardHeader>

            <CardContent className="space-y-5">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Skeleton className="size-5 shrink-0 rounded-full" />
                  <Skeleton
                    className={`h-4 ${
                      index === 0 ? "w-56" : index === 1 ? "w-40" : "w-64"
                    } max-w-full`}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <aside className="min-w-0 space-y-6">
          {/* Quick actions */}
          <Card>
            <CardHeader>
              <Skeleton className="h-7 w-36" />
            </CardHeader>

            <CardContent className="space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-10 w-full rounded-md" />
              ))}
            </CardContent>
          </Card>

          {/* Information */}
          <Card>
            <CardHeader>
              <Skeleton className="h-7 w-32" />
            </CardHeader>

            <CardContent className="space-y-5">
              {/* Created at */}
              <div className="flex items-start gap-3">
                <Skeleton className="mt-0.5 size-5 shrink-0 rounded-sm" />

                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-5 w-28" />
                  <Skeleton className="h-4 w-36" />
                </div>
              </div>

              <Skeleton className="h-px w-full" />

              {/* Property ID */}
              <div className="space-y-2">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-[85%]" />
              </div>

              <Skeleton className="h-px w-full" />

              {/* Country */}
              <div className="space-y-2">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-4 w-16" />
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
