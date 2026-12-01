import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { AppBackdrop } from "@/components/layout/app-backdrop";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SiteHeader } from "@/components/layout/site-header";
import { SwrProvider } from "@/components/providers/swr-provider";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ACCESS_COOKIE } from "@/lib/auth/constants";

export default async function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jar = await cookies();
  if (!jar.get(ACCESS_COOKIE)?.value) redirect("/login");

  return (
    <SwrProvider>
      <SidebarProvider className="relative isolate">
        <AppBackdrop />
        <AppSidebar className="print:hidden" />
        <SidebarInset className="bg-transparent">
          <div className="print:hidden">
            <SiteHeader />
          </div>
          <main className="flex-1 space-y-6 p-4 md:p-6 print:p-0 print:space-y-4">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </SwrProvider>
  );
}
