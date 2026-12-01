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
        [
          "dark",
          "[--sidebar:oklch(0.12_0.009_145)]",
          "[--sidebar-foreground:oklch(0.94_0.008_100)]",
          "[--sidebar-accent:oklch(0.82_0.17_88)]",
          "[--sidebar-accent-foreground:oklch(0.19_0.025_75)]",
          "[--sidebar-border:oklch(1_0_0/10%)]",
          "[--sidebar-ring:oklch(0.82_0.17_88)]",
          "[--sidebar-primary:oklch(0.82_0.17_88)]",
          "[--sidebar-primary-foreground:oklch(0.19_0.025_75)]",
          "[--sidebar:transparent]",
        ].join(" "),
        className,
      )}
      {...props}
    >
      {/* Fondo Volcanic */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[oklch(0.1_0.006_145)]" />

        <div
          className="absolute inset-0 opacity-55"
          style={{
            maskImage: FADE,
            WebkitMaskImage: FADE,
          }}
        >
          <VolcanicOliveBackground vignette={false} grain={false} />
        </div>

        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_45%,oklch(0.07_0.004_145)_100%)]" />
      </div>

      <div className="relative z-10 flex h-full w-full flex-col text-sidebar-foreground">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                tooltip="Recepción"
                render={<Link href={home} />}
                className="hover:bg-white/10 hover:text-white"
              >
                <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-[oklch(0.82_0.17_88)] text-[oklch(0.19_0.025_75)]">
                  <Building2 className="size-4" aria-hidden />
                </div>

                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold text-white">
                    Recepción
                  </span>
                  <span className="truncate text-xs text-white/55">
                    Panel operativo
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarSeparator className="mx-0 bg-white/10" />

        <SidebarContent className="text-white/75">
          <NavMain items={items} />
        </SidebarContent>

        <SidebarSeparator className="mx-0 bg-white/10" />

        <SidebarFooter>
          <NavUser />
        </SidebarFooter>
      </div>

      <SidebarRail />
    </Sidebar>
  );
}
