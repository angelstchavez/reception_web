"use client";

import * as React from "react";
import Link from "next/link";
import { Building2 } from "lucide-react";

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
} from "@/components/ui/sidebar";
import { useAuth } from "@/features/auth/auth-provider";
import { NAV_ITEMS, homeForRole } from "@/lib/auth/permissions";
import { VolcanicOliveBackground } from "@/features/auth/components/volcanic-olive-background";
import { cn } from "@/lib/utils";

import type { IconName } from "./icon-map";
import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";

const FADE = "linear-gradient(to bottom, black 0%, black 15%, transparent 70%)";

export function AppSidebar({
  className,
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuth();
  const role = user?.role;

  const items = React.useMemo(() => {
    if (!role) return [];
    return NAV_ITEMS.filter((item) =>
      (item.roles as readonly string[]).includes(role),
    ).map((item) => ({
      title: item.title,
      url: item.url,
      icon: item.icon as IconName,
      group: item.group,
    }));
  }, [role]);

  const home = role ? homeForRole(role) : "/login";

  return (
    <Sidebar
      collapsible="icon"
      className={cn(
        // Deja que el volcanic se vea (los tokens del tema siguen aplicando)
        "[--sidebar:transparent]",
        className,
      )}
      {...props}
    >
      {/* Backdrop idéntico a AppBackdrop, pero en el espacio del sidebar */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-background dark:bg-[oklch(0.1_0.006_145)]" />
        <div
          className="absolute inset-0 hidden dark:block dark:opacity-55"
          style={{ maskImage: FADE, WebkitMaskImage: FADE }}
        >
          <VolcanicOliveBackground vignette={false} grain={false} />
        </div>
        <div className="absolute inset-0 hidden dark:block dark:bg-[linear-gradient(to_bottom,transparent_45%,oklch(0.07_0.004_145)_100%)]" />
      </div>

      <div className="relative z-10 flex h-full w-full flex-col">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                tooltip="Recepción"
                render={<Link href={home} />}
              >
                <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                  <Building2 className="size-4" aria-hidden />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Recepción</span>
                  <span className="truncate text-xs text-muted-foreground">
                    Panel operativo
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarSeparator className="mx-0" />

        <SidebarContent>
          <NavMain items={items} />
        </SidebarContent>

        <SidebarSeparator className="mx-0" />

        <SidebarFooter>
          <NavUser />
        </SidebarFooter>
      </div>

      <SidebarRail />
    </Sidebar>
  );
}
