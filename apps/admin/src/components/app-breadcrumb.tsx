"use client";

import { AppBreadcrumb as SharedAppBreadCrumb } from "@repo/ui/components/app-breadcrumb";
import { usePathname } from "next/navigation";

export function AppBreadcrumb() {
  const pathName = usePathname();

  return <SharedAppBreadCrumb pathName={pathName} />;
}
