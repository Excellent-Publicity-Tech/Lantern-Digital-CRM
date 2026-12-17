"use client";

import { BackButton } from "@/components/ui/back-button";

// The CRM's identity bar: back arrow + the record's name, outside the scroll container.
export function DetailHeader({ fallbackHref, children }: { fallbackHref: string; children?: React.ReactNode }) {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b bg-background px-4 py-2.5">
      <BackButton fallbackHref={fallbackHref} />
      {children}
    </div>
  );
}

// Shaped like the finished page, tinted like it, so nothing flashes or jumps.
export function DetailSkeleton({ fallbackHref = "/leads" }: { fallbackHref?: string }) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <DetailHeader fallbackHref={fallbackHref}>
        <div className="h-6 w-28 animate-pulse rounded bg-muted" />
      </DetailHeader>
      <div className="min-h-0 flex-1 space-y-4 bg-surface-sunken p-4">
        <div className="h-40 animate-pulse rounded-xl bg-muted" />
        <div className="h-56 animate-pulse rounded-xl bg-muted" />
      </div>
    </div>
  );
}

// A detail page that couldn't load or doesn't exist: same bar, message on the sunken plane.
export function DetailMessage({
  fallbackHref,
  title,
  children,
}: {
  fallbackHref: string;
  title?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <DetailHeader fallbackHref={fallbackHref} />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-surface-sunken p-8 text-center">
        {title && <p className="text-sm font-medium">{title}</p>}
        {children}
      </div>
    </div>
  );
}
