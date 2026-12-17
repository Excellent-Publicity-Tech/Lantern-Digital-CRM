"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

type NavigationEntryLike = { url: string | null; index: number };
type NavigationLike = {
  currentEntry: NavigationEntryLike | null;
  entries(): NavigationEntryLike[];
};

// True when this tab's previous history entry is a CRM page (Navigation API lists same-origin entries only).
function hasInAppPrevious(): boolean {
  const nav = (window as { navigation?: NavigationLike }).navigation;
  const index = nav?.currentEntry?.index;
  if (!nav || index === undefined || index < 1) return false;
  const previous = nav.entries()[index - 1]?.url;
  if (!previous) return false;
  return !new URL(previous).pathname.startsWith("/sign-in");
}

// Detail-page back arrow: returns to the previous CRM page, else to `fallbackHref`.
export function BackButton({ fallbackHref }: { fallbackHref: string }) {
  const router = useRouter();

  function onClick(event: React.MouseEvent<HTMLAnchorElement>) {
    // Modified clicks keep the link's own new-tab/new-window behaviour.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!hasInAppPrevious()) return;
    event.preventDefault();
    router.back();
  }

  return (
    <Button variant="ghost" size="icon-sm" asChild aria-label="Back">
      <Link href={fallbackHref} onClick={onClick}>
        <ArrowLeft />
      </Link>
    </Button>
  );
}
