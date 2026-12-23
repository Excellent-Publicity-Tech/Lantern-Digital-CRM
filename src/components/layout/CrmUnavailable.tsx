"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CloudOff, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Full-panel notice for when the CRM can't be read; Refresh refetches the current page.
export function CrmUnavailable({
  message = "The CRM didn't respond or sent something this app couldn't read. Try again in a moment.",
  onRetry,
  className,
}: {
  message?: string;
  onRetry?: () => void;
  className?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const refresh = () => startTransition(() => (onRetry ? onRetry() : router.refresh()));

  return (
    <div className={cn("flex flex-1 items-center justify-center p-6", className)}>
      <div role="alert" className="flex max-w-md flex-col items-center gap-3 rounded-xl border bg-card px-8 py-10 text-center shadow-xs">
        <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <CloudOff className="size-6" />
        </span>
        <h2 className="text-base font-semibold">Unable to fetch data from the CRM</h2>
        <p className="text-sm text-muted-foreground">{message}</p>
        <Button onClick={refresh} disabled={isPending} className="mt-2">
          <RefreshCw className={cn(isPending && "animate-spin")} />
          {isPending ? "Refreshing…" : "Refresh"}
        </Button>
      </div>
    </div>
  );
}
