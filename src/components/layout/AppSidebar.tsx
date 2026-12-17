"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsUpDown, LogOut } from "lucide-react";
import { logout } from "@/app/actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { workspace } from "@/lib/brand";
import { activeNavItem, navItems } from "./nav";

// Selected item uses the CRM's --sidebar-active tokens.
const ACTIVE_ITEM =
  "data-[active=true]:bg-sidebar-active data-[active=true]:text-sidebar-active-foreground data-[active=true]:font-medium";

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/leads">
                <div className="flex aspect-square size-8 shrink-0 items-center justify-center overflow-hidden rounded-md">
                  <Image
                    src="/assets/logo.png"
                    alt={workspace.org}
                    width={32}
                    height={32}
                    className="size-full object-contain"
                    priority
                  />
                </div>
                <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate text-sm font-semibold">{workspace.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{workspace.org}</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            {/* The active item reads usePathname(), which must sit behind Suspense
                on dynamic routes; the fallback is the same menu with nothing selected. */}
            <Suspense fallback={<NavMenu activeHref={undefined} />}>
              <ActiveNavMenu />
            </Suspense>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <ProfileSection />
      </SidebarFooter>
    </Sidebar>
  );
}

function ActiveNavMenu() {
  const pathname = usePathname();
  return <NavMenu activeHref={activeNavItem(pathname)?.href} />;
}

function NavMenu({ activeHref }: { activeHref: string | undefined }) {
  return (
    <SidebarMenu className="gap-0.5">
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton asChild isActive={item.href === activeHref} tooltip={item.title} className={ACTIVE_ITEM}>
            <Link href={item.href}>
              <item.icon />
              <span>{item.title}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

// The CRM's account menu, for the one shared Lantern sign-in.
function ProfileSection() {
  const { isMobile } = useSidebar();
  const avatar = (
    <Avatar className="size-8 rounded-md">
      <AvatarFallback className="rounded-md text-xs">LD</AvatarFallback>
    </Avatar>
  );

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              {avatar}
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-medium">{workspace.name}</span>
                <span className="truncate text-xs text-muted-foreground">Read-only access</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5">
                {avatar}
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate text-sm font-medium">{workspace.name}</span>
                  <span className="truncate text-xs text-muted-foreground">Shared sign-in</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => logout()}>
              <LogOut />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
