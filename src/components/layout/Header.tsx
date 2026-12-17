"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { activeNavItem } from "./nav";
import { ThemeToggle } from "./ThemeToggle";

// Thin top bar, the CRM's: collapse trigger + current page name, theme on the right.
export function Header() {
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      {/* usePathname() on a dynamic route must sit behind Suspense (Cache Components). */}
      <Suspense fallback={<span className="text-lg font-semibold">&nbsp;</span>}>
        <PageTitle />
      </Suspense>
      <div className="ml-auto flex items-center gap-1.5">
        <ThemeToggle />
      </div>
    </header>
  );
}

function PageTitle() {
  const pathname = usePathname();
  return <span className="text-lg font-semibold">{activeNavItem(pathname)?.title ?? "Lantern Digital"}</span>;
}
