"use client";

import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import { Button } from "./ui/button";

interface Props {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  icon?: LucideIcon;
  dontShowLevel?: boolean;
  actions?: {
    icon: LucideIcon;
    title: string;
    action: () => void;
  }[];
}

export function PageHeader({
  title,
  subtitle,
  icon: Icon,
  children,
  actions,
}: Props) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="flex flex-row justify-between">
        <div className="flex flex-col gap-6 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
              <span className="text-2xl">{Icon && <Icon />}</span>
            </div>

            {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
            {children && children}
          </div>
        </div>
        <div className="flex justify-center gap-3 flex-col">
          {actions &&
            actions.map((action) => (
              <Button
                key={action.title}
                onClick={action.action}
                className="space-y-2 items-center justify-center gap-2"
              >
                <action.icon />
                {action.title}
              </Button>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
