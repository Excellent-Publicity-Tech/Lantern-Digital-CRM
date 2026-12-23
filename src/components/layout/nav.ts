import { Handshake, LayoutDashboard, Layers, Orbit, type LucideIcon } from "lucide-react";

export type NavItem = { title: string; href: string; icon: LucideIcon };

export const navItems: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Portal leads", href: "/leads", icon: Orbit },
  { title: "Deals", href: "/deals", icon: Handshake },
  { title: "Sub-deals", href: "/sub-deals", icon: Layers },
];

// Pages kept out of the sidebar: reached from `parent`, which stays highlighted.
const hiddenPages = [{ title: "Pipeline", href: "/pipeline", parent: "/dashboard" }];

const matches = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

// Longest matching href wins, so exactly one item is ever active.
export function activeNavItem(pathname: string): NavItem | undefined {
  const hidden = hiddenPages.find((p) => matches(pathname, p.href));
  if (hidden) return navItems.find((item) => item.href === hidden.parent);
  return navItems
    .filter((item) => matches(pathname, item.href))
    .sort((a, b) => b.href.length - a.href.length)[0];
}

export function pageTitle(pathname: string): string | undefined {
  return hiddenPages.find((p) => matches(pathname, p.href))?.title ?? activeNavItem(pathname)?.title;
}
