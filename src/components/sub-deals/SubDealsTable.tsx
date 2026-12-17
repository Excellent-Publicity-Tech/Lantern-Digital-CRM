"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Calendar,
  CircleDot,
  Hash,
  Layers,
  Search,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Truncate } from "@/components/ui/truncate";
import { SortableHeader } from "@/components/table/SortableHeader";
import { SortMenu } from "@/components/table/SortMenu";
import { DateRangeFilter } from "@/components/table/DateRangeFilter";
import { FilterPanel, FilterSelect } from "@/components/table/FilterPanel";
import { ListPagination } from "@/components/table/ListPagination";
import { useListNavigation } from "@/components/table/useListNavigation";
import { SubDealStatusBadge } from "@/components/deals/badges";
import { formatDate } from "@/lib/format";
import { formatDateRange, parseDateRange, type SortableColumn } from "@/lib/table";
import {
  SUBDEAL_SORTS,
  SUBDEAL_STAGES,
  SUBDEAL_STATUSES,
  type ListQuery,
  type SubDealSort,
} from "@/lib/listQuery";
import type { SubDealPage } from "@/lib/crm";
import { cn } from "@/lib/utils";

const SORTABLE_COLUMNS: SortableColumn<SubDealSort>[] = [
  { field: "salesStage", label: "Sales stage" },
  { field: "status", label: "Status" },
  { field: "createdAt", label: "Created" },
];

const WIDTHS = [90, 220, 200, 180, 130, 128];
const MIN_WIDTH = WIDTHS.reduce((a, b) => a + b, 0) + 32;

// The CRM's sub-deal list, read-only: every line on deals converted from portal
// leads. A line has no page of its own here (its id is never sent), so the deal
// cell is the way in.
export function SubDealsTable({
  data,
  error,
  query,
}: {
  data: SubDealPage | null;
  error: string | null;
  query: ListQuery<SubDealSort>;
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { navigate, isPending, search, setSearch } = useListNavigation("/sub-deals", query, SUBDEAL_SORTS[0]);

  function toggleSort(field: SubDealSort) {
    const order = query.sort === field ? (query.order === "asc" ? "desc" : "asc") : field === "createdAt" ? "desc" : "asc";
    navigate({ sort: field, order, page: 1 });
  }

  const activeFilterCount = (query.status ? 1 : 0) + (query.stage ? 1 : 0);
  const isFiltered = Boolean(query.q || query.status || query.stage || query.from || query.to);
  const clearFilters = () => {
    setSearch("");
    navigate({ q: "", status: "", stage: "", from: "", to: "", page: 1 });
  };
  const sort = { field: query.sort, order: query.order };
  const ariaSort = (field: SubDealSort) =>
    query.sort !== field ? undefined : query.order === "asc" ? ("ascending" as const) : ("descending" as const);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-2 p-4">
        <div className="relative max-w-sm min-w-48 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by deal ID or company…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
        <SortMenu
          columns={SORTABLE_COLUMNS}
          sort={sort}
          onChange={(next) => navigate({ sort: next.field, order: next.order, page: 1 })}
        />
        <div className="relative">
          <Button variant="outline" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal />
            Filter
          </Button>
          {activeFilterCount > 0 && (
            <Badge className="pointer-events-none absolute -top-1.5 -right-1.5 size-4 justify-center rounded-full p-0 text-[10px] tabular-nums">
              {activeFilterCount}
            </Badge>
          )}
        </div>
        <DateRangeFilter
          label="Created"
          value={formatDateRange(query.from || undefined, query.to || undefined)}
          onChange={(value) => {
            const { from, to } = parseDateRange(value);
            navigate({ from: from ?? "", to: to ?? "", page: 1 });
          }}
        />
      </div>

      <div className="thin-scrollbar min-h-0 flex-1 overflow-auto px-4">
        <Table
          className={cn("table-fixed transition-opacity [&_td]:overflow-hidden", isPending && "opacity-60")}
          containerClassName="thin-scrollbar min-h-full"
          style={{ minWidth: MIN_WIDTH }}
          aria-busy={isPending}
        >
          <colgroup>
            {WIDTHS.map((w, i) => (
              <col key={i} style={{ width: w }} />
            ))}
          </colgroup>
          <TableHeader className="sticky top-0 z-10 bg-background">
            <TableRow className="hover:bg-transparent">
              <TableHead>
                <SortableHeader icon={Hash} label="Deal" />
              </TableHead>
              <TableHead>
                <SortableHeader icon={Building2} label="Company" />
              </TableHead>
              <TableHead>
                <SortableHeader icon={Layers} label="Service" />
              </TableHead>
              <TableHead aria-sort={ariaSort("salesStage")}>
                <SortableHeader icon={TrendingUp} label="Sales stage" field="salesStage" sort={sort} onSort={toggleSort} />
              </TableHead>
              <TableHead aria-sort={ariaSort("status")}>
                <SortableHeader icon={CircleDot} label="Status" field="status" sort={sort} onSort={toggleSort} />
              </TableHead>
              <TableHead aria-sort={ariaSort("createdAt")}>
                <SortableHeader icon={Calendar} label="Created" field="createdAt" sort={sort} onSort={toggleSort} />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {error ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={WIDTHS.length} className="h-32 text-center whitespace-normal text-muted-foreground">
                  {error}
                </TableCell>
              </TableRow>
            ) : !data || data.items.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={WIDTHS.length} className="h-32 text-center text-muted-foreground">
                  {isFiltered ? (
                    <div className="space-y-2">
                      <p>No sub-deals match these filters.</p>
                      <Button variant="outline" size="sm" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    </div>
                  ) : (
                    "No sub-deals on portal deals yet."
                  )}
                </TableCell>
              </TableRow>
            ) : (
              data.items.map((line, i) => (
                <TableRow key={i} className="border-border/60 bg-background hover:bg-row-hover">
                  <TableCell className="py-3">
                    {line.dealId != null ? (
                      <Link href={`/deals/${line.dealId}`} className="block font-medium text-primary hover:underline">
                        {line.dealId}
                      </Link>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell className="py-3">
                    <Truncate className="font-medium">{line.companyName}</Truncate>
                  </TableCell>
                  <TableCell className="py-3">
                    <Truncate>{line.service ?? "—"}</Truncate>
                  </TableCell>
                  <TableCell className="py-3">
                    <Truncate>{line.salesStageLabel ?? "—"}</Truncate>
                  </TableCell>
                  <TableCell className="py-3">
                    <SubDealStatusBadge status={line.status} label={line.statusLabel} />
                  </TableCell>
                  <TableCell className="py-3">
                    <span className="text-muted-foreground">{formatDate(line.createdAt)}</span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ListPagination
        total={data?.total ?? 0}
        page={data?.page ?? query.page}
        pageSize={data?.limit ?? query.limit}
        disabled={isPending}
        onPage={(next) => navigate({ page: next })}
        onPageSize={(limit) => navigate({ limit, page: 1 })}
      />

      <FilterPanel
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        activeCount={activeFilterCount}
        onClear={() => navigate({ status: "", stage: "", page: 1 })}
      >
        <FilterSelect
          label="Sales stage"
          value={query.stage || undefined}
          options={SUBDEAL_STAGES}
          onChange={(stage) => navigate({ stage: stage ?? "", page: 1 })}
        />
        <FilterSelect
          label="Status"
          value={query.status || undefined}
          options={SUBDEAL_STATUSES}
          onChange={(status) => navigate({ status: status ?? "", page: 1 })}
        />
      </FilterPanel>
    </div>
  );
}
