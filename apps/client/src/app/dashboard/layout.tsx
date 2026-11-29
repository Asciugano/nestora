import type { Metadata } from "next";
import "../globals.css";
import { cookies } from "next/headers";
import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@repo/ui/components/ui/sidebar";
import { Separator } from "@repo/ui/components/ui/separator";
import { AppBreadcrumb } from "@/components/app-breadcrumb";

export const metadata: Metadata = {
  title: "Nestora",
};

export default async function DashboardLayout({ children }: LayoutProps<"/">) {
  const cookiesStore = await cookies();
  const defaultOpen = cookiesStore.get("sidebar_state")?.value === "true";

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <div className="flex min-h-screen w-full">
        <AppSidebar />

        <SidebarInset>
          <header className="flex items-center gap-2 border-b p-2">
            <SidebarTrigger />
            <Separator orientation="vertical" />
            <AppBreadcrumb />
          </header>
          <main className="flex-1">
            <div className="p-4">{children}</div>
          </main>
          {/* <AppFooter /> */}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
