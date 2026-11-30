import { Building2, CheckCircle2, Clock3, EyeOff } from "lucide-react";

import { Card, CardContent } from "@repo/ui/components/ui/card";

export function PropertiesStats({
  properties,
}: {
  properties: { status: string }[];
}) {
  const stats = [
    {
      label: "Total properties",
      value: properties.length,
      icon: Building2,
    },
    {
      label: "Published",
      value: properties.filter((p) => p.status === "PUBLISHED").length,
      icon: CheckCircle2,
    },
    {
      label: "Drafts",
      value: properties.filter((p) => p.status === "DRAFT").length,
      icon: Clock3,
    },
    {
      label: "Suspended",
      value: properties.filter((p) => p.status === "SUSPENDED").length,
      icon: EyeOff,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <Card key={stat.label}>
            <CardContent className="flex items-center justify-between p-5">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{stat.label}</p>

                <p className="text-3xl font-semibold tracking-tight">
                  {stat.value}
                </p>
              </div>

              <div className="rounded-xl bg-muted p-3">
                <Icon className="size-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
