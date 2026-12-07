"use client";

import { ChevronsUpDown, LogIn, LucideIcon } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "../ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import NavMain from "./nav-main";
import { Suspense } from "react";
import AvatarSkeleton from "../skeletons/avatar-skeleton";
import NavUser from "./nav-user";
import { User } from "@repo/types";
import { Button } from "../ui/button";

export interface SidebarNavItem {
  title: string;
  url: string;
  icon: LucideIcon;
  items?: SidebarNavItem[];
}

export interface SidebarQuickAction {
  title: string;
  icon: LucideIcon;
  action: () => void | Promise<void>;
}

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  sections: Record<string, SidebarNavItem[]>;
  quickActions?: SidebarQuickAction[];

  logo?: string;
  brandName?: string;

  user?: Omit<Partial<User>, "role"> & {
    role?: User["role"] | null;
  };
  onSignOut: () => void | Promise<void>;
  isAuthPending?: boolean;

  navUserData?: {
    label: string;
    href?: string;
    check?: () => boolean;
    action?: () => void | Promise<void>;
    icon: LucideIcon;
  }[];
}

export function AppSidebar({
  sections,
  quickActions = [],
  logo,
  brandName = "Nestora",
  user,
  onSignOut,
  navUserData,
  isAuthPending = false,
  ...props
}: AppSidebarProps) {
  const { isMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-sidebar-primary data-[state=open]:text-sidebar-accent-foreground"
                >
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                    {logo ? (
                      <img
                        src={logo}
                        alt={brandName}
                        width={32}
                        height={32}
                        className="rounded-lg object-cover"
                      />
                    ) : (
                      <p className="font-semibold">
                        {brandName.charAt(0).toUpperCase()}
                      </p>
                    )}
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{brandName}</span>
                  </div>
                  <ChevronsUpDown className="ml-auto" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                align="start"
                side={isMobile ? "bottom" : "right"}
                sideOffset={4}
              >
                {quickActions.length > 0 && (
                  <>
                    <DropdownMenuLabel className="text-xs text-muted-foreground">
                      Azioni rapide
                    </DropdownMenuLabel>
                    {quickActions !== undefined &&
                      quickActions.map((action, index) => (
                        <DropdownMenuItem
                          key={action.title}
                          className="gap-2 p-2"
                          onClick={action.action}
                          asChild
                        >
                          <div>
                            <div className="flex size-6 items-center justify-center rounded-md border">
                              <action.icon className="size-3.5 shrink-0" />
                            </div>
                            {action.title}
                            <DropdownMenuShortcut>
                              ⌘{index + 1}
                            </DropdownMenuShortcut>
                          </div>
                        </DropdownMenuItem>
                      ))}
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarSeparator className="mx-0" />

      <SidebarContent>
        {Object.entries(sections).map(([section, items]) => (
          <NavMain key={section} label={section} items={items} />
        ))}
      </SidebarContent>

      <SidebarFooter className="gap-4">
        {!user ? (
          <Button asChild className="flex w-full gap-5">
            <a href="/auth/sign-in">
              <LogIn />
              Sign In
            </a>
          </Button>
        ) : (
          <Suspense fallback={<AvatarSkeleton />}>
            <NavUser
              user={user}
              isLoading={isAuthPending}
              onSignOut={onSignOut}
              items={navUserData}
            />
          </Suspense>
        )}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
