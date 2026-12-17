"use client";

import { CalendarRange } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { formatDateRange, parseDateRange } from "@/lib/table";
import { cn } from "@/lib/utils";

// "YYYY-MM-DD" for a LOCAL day — never toISOString(), which shifts to UTC first.
function dayKey(date: Date) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

function daysAgo(n: number) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
}

const PRESETS: { label: string; range: () => [Date, Date] }[] = [
  { label: "Today", range: () => [daysAgo(0), daysAgo(0)] },
  { label: "Yesterday", range: () => [daysAgo(1), daysAgo(1)] },
  { label: "Last 7 days", range: () => [daysAgo(6), daysAgo(0)] },
  { label: "Last 30 days", range: () => [daysAgo(29), daysAgo(0)] },
  {
    label: "This month",
    range: () => {
      const now = new Date();
      return [new Date(now.getFullYear(), now.getMonth(), 1), daysAgo(0)];
    },
  },
  {
    label: "Last month",
    range: () => {
      const now = new Date();
      return [
        new Date(now.getFullYear(), now.getMonth() - 1, 1),
        new Date(now.getFullYear(), now.getMonth(), 0),
      ];
    },
  },
];

const DISPLAY = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function display(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return DISPLAY.format(new Date(y, m - 1, d));
}

function summary(from?: string, to?: string) {
  if (from && to) return from === to ? display(from) : `${display(from)} – ${display(to)}`;
  if (from) return `From ${display(from)}`;
  if (to) return `Until ${display(to)}`;
  return "Any date";
}

// The toolbar's date-range filter: presets plus a From/To pair, applied live.
export function DateRangeFilter({
  label = "Created",
  value,
  onChange,
}: {
  label?: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}) {
  const { from, to } = parseDateRange(value);
  const active = Boolean(from || to);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn("max-w-72", active && "border-primary/50 text-primary")}
        >
          <CalendarRange />
          <span className="truncate">
            {label}: {summary(from, to)}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" animated={false} className="w-auto p-0">
        <div className="flex">
          <div className="flex w-32 flex-col gap-0.5 border-r p-1.5">
            {PRESETS.map((preset) => (
              <Button
                key={preset.label}
                variant="ghost"
                size="sm"
                className="justify-start font-normal"
                onClick={() => {
                  const [start, end] = preset.range();
                  onChange(formatDateRange(dayKey(start), dayKey(end)));
                }}
              >
                {preset.label}
              </Button>
            ))}
          </div>

          <div className="flex w-52 flex-col gap-3 p-3">
            <div className="space-y-1.5">
              <Label className="text-xs">From</Label>
              <Input
                type="date"
                className="h-8 dark:scheme-dark"
                value={from ?? ""}
                max={to}
                onChange={(e) => onChange(formatDateRange(e.target.value || undefined, to))}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">To</Label>
              <Input
                type="date"
                className="h-8 dark:scheme-dark"
                value={to ?? ""}
                min={from}
                onChange={(e) => onChange(formatDateRange(from, e.target.value || undefined))}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="mt-auto"
              disabled={!active}
              onClick={() => onChange(undefined)}
            >
              Clear
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
