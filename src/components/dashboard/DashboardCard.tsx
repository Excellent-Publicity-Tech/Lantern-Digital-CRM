"use client";

import Link from "next/link";
import { Info, type LucideIcon } from "lucide-react";
import { DetailCard } from "@/components/ui/detail-card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Truncate } from "@/components/ui/truncate";

// The CRM dashboard's card shell, minus the filter popover (Lantern's one period
// filter sits in the toolbar): equal-height, a muted line naming the period, and
// an optional "View list" link to the records behind it.
export function DashboardCard({
  icon,
  title,
  index,
  periodLabel,
  href,
  children,
}: {
  icon: LucideIcon;
  title: string;
  index: number;
  periodLabel: string;
  href?: string;
  children: React.ReactNode;
}) {
  return (
    <DetailCard
      icon={icon}
      title={title}
      index={index}
      className="flex h-full flex-col"
      bodyClassName="flex min-h-0 flex-1 flex-col p-0"
      action={
        href ? (
          <Link href={href} className="text-xs font-medium text-primary hover:underline">
            View list
          </Link>
        ) : undefined
      }
    >
      <p className="px-4 py-3 text-right text-xs">
        <span className="text-muted-foreground">Period: </span>
        <span className="font-medium text-primary">{periodLabel}</span>
      </p>
      <div className="flex min-h-0 flex-1 flex-col px-4 pb-4">{children}</div>
    </DetailCard>
  );
}

// A card with nothing to draw says so instead of showing an empty axis.
export function EmptyChart({ children = "Nothing in this period." }: { children?: React.ReactNode }) {
  return (
    <div className="flex min-h-50 flex-1 items-center justify-center text-sm text-muted-foreground">{children}</div>
  );
}

// The CRM's KPI tile: one number, a hint, calculation help behind (i), and the
// whole card a link to the records behind it.
export function Tile({
  icon,
  label,
  value,
  hint,
  info,
  href,
  index,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  info?: string;
  href?: string;
  index: number;
}) {
  const card = (
    <DetailCard
      icon={icon}
      title={label}
      index={index}
      action={info ? <span className="size-4" aria-hidden /> : undefined}
      className="h-full transition-colors group-hover:border-primary/50"
      bodyClassName="p-4 pt-3"
    >
      <p className="text-2xl font-semibold tabular-nums">
        <Truncate>{value}</Truncate>
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </DetailCard>
  );
  return (
    <div className="group relative h-full">
      {card}
      {href && (
        <Link
          href={href}
          aria-label={`${label}: view list`}
          className="absolute inset-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      )}
      {info && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className="absolute top-4 right-4 z-10 text-muted-foreground hover:text-foreground"
              aria-label={`How ${label} is calculated`}
            >
              <Info className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" align="end" className="block max-w-72 space-y-1.5 p-3 text-left leading-relaxed">
            <p className="text-sm font-semibold">How it&apos;s calculated</p>
            <p>{info}</p>
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
