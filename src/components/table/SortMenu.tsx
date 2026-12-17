"use client";

import { ArrowDownUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SortableColumn, SortState } from "@/lib/table";

// The toolbar's Sort control. Writes the SAME `sort` state the column headers
// do, so the two stay in sync for free — clicking a header ticks the matching
// radio item here.
//
// It earns its place beside the sortable headers rather than duplicating them:
// under `table-fixed` a header can scroll out of view horizontally, and this
// can't.
export function SortMenu<TField extends string>({
  columns,
  sort,
  onChange,
  disabled,
}: {
  columns: readonly SortableColumn<TField>[];
  sort: SortState<TField>;
  onChange: (sort: SortState<TField>) => void;
  disabled?: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={disabled}>
          <ArrowDownUp />
          Sort
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={sort.field}
          onValueChange={(field) => onChange({ ...sort, field: field as TField })}
        >
          {columns.map(({ field, label }) => (
            <DropdownMenuRadioItem key={field} value={field}>
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />

        <DropdownMenuLabel>Order</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={sort.order}
          onValueChange={(order) =>
            onChange({ ...sort, order: order as SortState<TField>["order"] })
          }
        >
          <DropdownMenuRadioItem value="asc">Ascending</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="desc">Descending</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
