"use client";

import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

// Every section of the deal detail page is one of these, so nothing on the page
// is a bespoke box. Title row (icon + heading + optional view filter + optional
// action) over a body.
//
// The entrance is a short fade + rise, staggered by `index`. ⚠️ Translate only —
// no scale(): this page is dense small text, and transform: scale() at
// fractional display scaling is the documented Chromium blur trigger the modal,
// tooltip and select content all already avoid. <MotionConfig
// reducedMotion="user"> in providers.tsx degrades it to opacity alone.
export function DetailCard({
  icon: Icon,
  title,
  afterTitle,
  action,
  index = 0,
  className,
  bodyClassName,
  children,
}: {
  icon?: LucideIcon;
  title: string;
  // Sits with the heading, LEFT of the ml-auto actions — for a control that
  // narrows what the card is showing rather than acting on it.
  afterTitle?: React.ReactNode;
  action?: React.ReactNode;
  index?: number;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut", delay: Math.min(index, 4) * 0.05 }}
      className={cn(
        "overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs",
        className
      )}
    >
      <div className="flex min-h-12 flex-wrap items-center gap-2 border-b px-4 py-2.5">
        {Icon && <Icon className="size-4 shrink-0 text-muted-foreground" />}
        <h2 className="text-sm font-semibold">{title}</h2>
        {afterTitle}
        {action && <div className="ml-auto flex items-center gap-2">{action}</div>}
      </div>
      <div className={cn("p-4", bodyClassName)}>{children}</div>
    </motion.section>
  );
}

// A label/value pair inside a card's fact grid. `full` spans the whole grid for
// genuinely long content (remarks), which is the one thing that reads worse in
// a single column cell.
export function Fact({
  label,
  full,
  children,
}: {
  label: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("min-w-0 space-y-1", full && "col-span-full")}>
      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <div className="min-w-0 text-sm font-medium">{children}</div>
    </div>
  );
}

// The shared "nothing here" value, so an empty field never renders as a blank
// gap the reader has to interpret.
export const EMPTY_VALUE = (
  <span className="font-normal text-muted-foreground">—</span>
);
