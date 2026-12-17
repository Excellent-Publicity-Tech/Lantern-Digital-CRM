"use client";

import Link from "next/link";
import { Building2, Calendar, CircleDot, Hash, Layers, Orbit, Search, Users } from "lucide-react";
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
import { ListPagination } from "@/components/table/ListPagination";
import { useListNavigation } from "@/components/table/useListNavigation";
import { DealOutcomeBadge } from "./badges";
import { formatDate } from "@/lib/format";
import { formatDateRange, parseDateRange, type SortableColumn } from "@/lib/table";
import { DEAL_SORTS, type DealSort, type ListQuery } from "@/lib/listQuery";
import type { DealPage } from "@/lib/crm";
import { cn } from "@/lib/utils";

const SORTABLE_COLUMNS: SortableColumn<DealSort>[] = [
  { field: "dealId", label: "Deal ID" },
  { field: "createdAt", label: "Created" },
];

const WIDTHS = [90, 240, 200, 130, 100, 100, 128];
const MIN_WIDTH = WIDTHS.reduce((a, b) => a + b, 0) + 32;

// The CRM's Deals list, read-only: deals converted from portal leads.
export function DealsTable({
  data,
  error,
  query,
}: {
  data: DealPage | null;
  error: string | null;
  query: ListQuery<DealSort>;
}) {
  const { navigate, isPending, search, setSearch } = useListNavigation("/deals", query, DEAL_SORTS[0]);

  function toggleSort(field: DealSort) {
    const order = query.sort === field ? (query.order === "asc" ? "desc" : "asc") : "desc";
    navigate({ sort: field, order, page: 1 });
  }

  const isFiltered = Boolean(query.q || query.from || query.to);
  const clearFilters = () => {
    setSearch("");
    navigate({ q: "", from: "", to: "", page: 1 });
  };
  const sort = { field: query.sort, order: query.order };
  const ariaSort = (field: DealSort) =>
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
              <TableHead aria-sort={ariaSort("dealId")}>
                <SortableHeader icon={Hash} label="Deal ID" field="dealId" sort={sort} onSort={toggleSort} />
              </TableHead>
              <TableHead>
                <SortableHeader icon={Building2} label="Company" />
              </TableHead>
              <TableHead>
                <SortableHeader icon={Users} label="Account managers" />
              </TableHead>
              <TableHead>
                <SortableHeader icon={CircleDot} label="Outcome" />
              </TableHead>
              <TableHead>
                <SortableHeader icon={Layers} label="Sub-deals" />
              </TableHead>
              <TableHead>
                <SortableHeader icon={Orbit} label="Lead" />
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
                      <p>No deals match these filters.</p>
                      <Button variant="outline" size="sm" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    </div>
                  ) : (
                    "No portal lead has been converted into a deal yet."
                  )}
                </TableCell>
              </TableRow>
            ) : (
              data.items.map((deal, i) => {
                const names = deal.accountManagers.map((p) => p.name);
                return (
                  <TableRow key={deal.dealId ?? `row-${i}`} className="border-border/60 bg-background hover:bg-row-hover">
                    <TableCell className="py-3">
                      {deal.dealId != null ? (
                        <Link href={`/deals/${deal.dealId}`} className="block font-medium text-primary hover:underline">
                          {deal.dealId}
                        </Link>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell className="py-3">
                      <Truncate className="font-medium">{deal.companyName}</Truncate>
                    </TableCell>
                    <TableCell className="py-3">
                      {names.length ? (
                        <Truncate>{names.join(", ")}</Truncate>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="py-3">
                      <DealOutcomeBadge outcome={deal.outcome} label={deal.outcomeLabel} />
                    </TableCell>
                    <TableCell className="py-3 tabular-nums">{deal.subDealCount}</TableCell>
                    <TableCell className="py-3">
                      {deal.leadId != null ? (
                        <Link href={`/leads/${deal.leadId}`} className="text-primary hover:underline">
                          #{deal.leadId}
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="py-3">
                      <span className="text-muted-foreground">{formatDate(deal.createdAt)}</span>
                    </TableCell>
                  </TableRow>
                );
              })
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
    </div>
  );
}
