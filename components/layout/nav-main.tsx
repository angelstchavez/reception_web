"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { ICON_MAP, type IconName } from "./icon-map";

export type NavItem = {
  title: string;
  url: string;
  icon: IconName;
  group: string;
};

export function NavMain({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const groups = Array.from(new Set(items.map((item) => item.group)));

  return (
    <>
      {groups.map((group) => {
        const groupItems = items.filter((item) => item.group === group);
        if (groupItems.length === 0) return null;
        return (
          <SidebarGroup key={group}>
            <SidebarGroupLabel>{group}</SidebarGroupLabel>
            <SidebarMenu>
              {groupItems.map((item) => {
                const Icon = ICON_MAP[item.icon];
                const active =
                  pathname === item.url || pathname.startsWith(`${item.url}/`);

                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={item.title}
                      render={
                        <Link
                          href={item.url}
                          aria-current={active ? "page" : undefined}
                        />
                      }
                    >
                      <Icon aria-hidden />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        );
      })}
    </>
  );
}
