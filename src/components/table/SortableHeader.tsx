"use client";

import {
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SortState } from "@/lib/table";

// A column header — a sort button when given a `field`, otherwise the plain
// label it always was (`media`, `leadIncharge`, Status: array-of-refs and
// embedded columns aren't sortable).
//
// Sorting is SERVER-side, so this is just a button that reports a click: no
// TanStack sorting state, no getSortedRowModel, no getIsSorted(). Wiring up
// `manualSorting` + `state.sorting` would hand us only `getIsSorted()` — we'd
// still write the fetch, the params and every line of this JSX — in exchange for
// adapting between `SortingState` (an array, for multi-sort, that can also be
// empty) and our one-field-one-order API in both directions.
export function SortableHeader<TField extends string>({
  icon: Icon,
  label,
  field,
  sort,
  onSort,
}: {
  icon: LucideIcon;
  label: string;
  field?: TField;
  sort?: SortState<TField>;
  onSort?: (field: TField) => void;
}) {
  const base =
    "flex items-center gap-1.5 text-xs font-medium text-muted-foreground";

  if (!field || !onSort) {
    return (
      <span className={base}>
        <Icon className="size-3.5" />
        {label}
      </span>
    );
  }

  const active = sort?.field === field;
  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      className={cn(
        base,
        "transition-colors hover:text-foreground",
        active && "text-foreground"
      )}
    >
      <Icon className="size-3.5 shrink-0" />
      {label}
      {active ? (
        sort.order === "asc" ? (
          <ChevronUp className="size-3 shrink-0" />
        ) : (
          <ChevronDown className="size-3 shrink-0" />
        )
      ) : (
        <ChevronsUpDown className="size-3 shrink-0 opacity-30" />
      )}
    </button>
  );
}
