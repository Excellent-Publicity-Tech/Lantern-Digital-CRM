"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  PERIOD_OPTIONS,
  currentPeriod,
  financialYearLabel,
  periodHref,
  quarterHasStarted,
  yearOptions,
  type Period,
  type PeriodKey,
} from "@/lib/period";

// The CRM's Quarter + Financial year pair. The URL holds the period, so Back and
// shared links keep it.
export function PeriodFilter({ period }: { period: Period }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const go = (next: Period) => startTransition(() => router.replace(periodHref(next), { scroll: false }));

  return (
    <div className="flex items-center gap-2">
      {isPending && <Loader2 className="size-4 animate-spin text-muted-foreground" aria-label="Loading" />}
      <Select value={period.key} onValueChange={(key) => go({ ...period, key: key as PeriodKey })}>
        <SelectTrigger size="sm" className="w-36 bg-card" aria-label="Period">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {PERIOD_OPTIONS.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={/^\d$/.test(option.value) && !quarterHasStarted(period.year, Number(option.value))}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={String(period.year)}
        disabled={period.key === "all"}
        onValueChange={(value) => {
          const year = Number(value);
          // A quarter that hasn't started in the new year falls back to the current one.
          const key = /^\d$/.test(period.key) && !quarterHasStarted(year, Number(period.key)) ? currentPeriod().key : period.key;
          go({ year, key });
        }}
      >
        <SelectTrigger size="sm" className="w-32 bg-card" aria-label="Financial year">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {yearOptions().map((year) => (
            <SelectItem key={year} value={String(year)}>
              {financialYearLabel(year)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
