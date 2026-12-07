"use client";

import { AppSidebar as SharedAppSidebar } from "@repo/ui/components/sidebar/app-sidebar";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import {
  Building2,
  CalendarDays,
  Eye,
  Heart,
  LockKeyhole,
  Plus,
  Settings,
  SquarePen,
} from "lucide-react";

export function AppSidebar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  return (
    <SharedAppSidebar
      brandName="Nestora"
      logo="/icon.png"
      user={user}
      isAuthPending={isPending}
      onSignOut={async () => {
        await authClient.signOut({
          fetchOptions: {
            onSuccess: () => router.push("/auth/sign-in"),
            onError: (ctx) => {
              toast.error(ctx.error.message);
            },
          },
        });
      }}
      sections={{
        Workspace: [
          {
            title: "Properties",
            url: "/dashboard/properties",
            items: [
              {
                title: "Manage",
                icon: SquarePen,
                url: "/dashboard/properties/manage",
              },
              {
                title: "Discover",
                icon: Eye,
                url: "/dashboard/properties/discover",
              },
            ],
            icon: Building2,
          },
          {
            title: "Bookings",
            url: "/dashboard/bookings",
            icon: CalendarDays,
          },
        ],
        Account: [
          {
            title: "Favorites",
            url: "/dashboard/favorites",
            icon: Heart,
          },
          {
            title: "Settings",
            url: "/dashboard/settings",
            icon: Settings,
          },
        ],
      }}
      quickActions={[
        {
          title: "New property",
          icon: Plus,
          action: () => router.push("/dashboard/properties/new"),
        },
      ]}
      navUserData={[
        {
          label: "Settings",
          href: "/dashboard/settings",
          icon: Settings,
        },
        {
          check: () => {
            return user?.role === "ADMIN";
          },
          label: "Admin",
          href: process.env.NEXT_PUBLIC_ADMIN_URL!,
          icon: LockKeyhole,
        },
      ]}
    />
  );
}
