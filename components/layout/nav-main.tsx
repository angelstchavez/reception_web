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

type NavItem = { title: string; url: string; icon: IconName };

export function NavMain({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Panel</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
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
}
