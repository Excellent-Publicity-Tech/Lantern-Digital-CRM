import { Handshake, LayoutDashboard, Layers, Orbit, type LucideIcon } from "lucide-react";

export type NavItem = { title: string; href: string; icon: LucideIcon };

export const navItems: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Portal leads", href: "/leads", icon: Orbit },
  { title: "Deals", href: "/deals", icon: Handshake },
  { title: "Sub-deals", href: "/sub-deals", icon: Layers },
];

// Longest matching href wins, so exactly one item is ever active.
export function activeNavItem(pathname: string): NavItem | undefined {
  return navItems
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
