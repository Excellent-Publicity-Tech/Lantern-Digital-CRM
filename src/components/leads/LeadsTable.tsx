"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Calendar,
  CircleDot,
  Hash,
  Radio,
  Search,
  SlidersHorizontal,
  UserRound,
  Users,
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
import { LeadStatusBadge } from "./LeadStatusBadge";
import { formatDate } from "@/lib/format";
import { formatDateRange, parseDateRange, type SortableColumn } from "@/lib/table";
import { LEAD_SORTS, LEAD_STATUSES, type LeadSort, type ListQuery } from "@/lib/listQuery";
import type { LeadPage } from "@/lib/crm";
import { cn } from "@/lib/utils";

const SORTABLE_COLUMNS: SortableColumn<LeadSort>[] = [
  { field: "leadId", label: "Lead ID" },
  { field: "status", label: "Status" },
  { field: "createdAt", label: "Created" },
];

// Fixed widths + table-fixed, the CRM's rule: every long cell goes through <Truncate>.
const WIDTHS = [90, 220, 180, 200, 130, 150, 128];
const MIN_WIDTH = WIDTHS.reduce((a, b) => a + b, 0) + 32;

// The CRM's Leads list, read-only. The URL is the state: each control replaces it,
// the server component refetches, and the old rows stay (dimmed) until the new ones land.
export function LeadsTable({
  data,
  error,
  query,
}: {
  data: LeadPage | null;
  error: string | null;
  query: ListQuery<LeadSort>;
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { navigate, isPending, search, setSearch } = useListNavigation("/leads", query, LEAD_SORTS[0]);

  function toggleSort(field: LeadSort) {
    const order = query.sort === field ? (query.order === "asc" ? "desc" : "asc") : field === "status" ? "asc" : "desc";
    navigate({ sort: field, order, page: 1 });
  }

  const activeFilterCount = query.status ? 1 : 0;
  const isFiltered = Boolean(query.q || query.status || query.from || query.to);
  const clearFilters = () => {
    setSearch("");
    navigate({ q: "", status: "", from: "", to: "", page: 1 });
  };

  const total = data?.total ?? 0;
  const pageSize = data?.limit ?? query.limit;
  const page = data?.page ?? query.page;
  const sort = { field: query.sort, order: query.order };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 p-4">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <div className="relative max-w-sm min-w-48 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by lead ID or company…"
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
              <TableHead aria-sort={ariaSort(query, "leadId")}>
                <SortableHeader icon={Hash} label="Lead ID" field="leadId" sort={sort} onSort={toggleSort} />
              </TableHead>
              <TableHead>
                <SortableHeader icon={Building2} label="Company" />
              </TableHead>
              <TableHead>
                <SortableHeader icon={UserRound} label="Contact person" />
              </TableHead>
              <TableHead>
                <SortableHeader icon={Users} label="Sales persons" />
              </TableHead>
              <TableHead aria-sort={ariaSort(query, "status")}>
                <SortableHeader icon={CircleDot} label="Status" field="status" sort={sort} onSort={toggleSort} />
              </TableHead>
              <TableHead>
                <SortableHeader icon={Radio} label="Source" />
              </TableHead>
              <TableHead aria-sort={ariaSort(query, "createdAt")}>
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
                      <p>No leads match these filters.</p>
                      <Button variant="outline" size="sm" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    </div>
                  ) : (
                    "No portal leads yet."
                  )}
                </TableCell>
              </TableRow>
            ) : (
              data.items.map((lead, i) => {
                const names = lead.salesPersons.map((p) => p.name);
                return (
                  <TableRow key={lead.leadId ?? `row-${i}`} className="border-border/60 bg-background hover:bg-row-hover">
                    <TableCell className="py-3">
                      {lead.leadId != null ? (
                        <Link href={`/leads/${lead.leadId}`} className="block font-medium text-primary hover:underline">
                          {lead.leadId}
                        </Link>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell className="py-3">
                      <Truncate className="font-medium">{lead.companyName}</Truncate>
                    </TableCell>
                    <TableCell className="py-3">
                      <Truncate>{lead.contactName ?? "—"}</Truncate>
                    </TableCell>
                    <TableCell className="py-3">
                      {names.length ? (
                        <Truncate
                          tooltip={
                            <ul className="list-inside list-disc space-y-0.5">
                              {names.map((name, j) => (
                                <li key={`${name}-${j}`}>{name}</li>
                              ))}
                            </ul>
                          }
                        >
                          {names.join(", ")}
                        </Truncate>
                      ) : (
                        <span className="text-muted-foreground">Unassigned</span>
                      )}
                    </TableCell>
                    <TableCell className="py-3">
                      <LeadStatusBadge status={lead.status} label={lead.statusLabel} />
                    </TableCell>
                    <TableCell className="py-3">
                      <Truncate className="text-muted-foreground">{lead.source ?? "—"}</Truncate>
                    </TableCell>
                    <TableCell className="py-3">
                      <span className="text-muted-foreground">{formatDate(lead.createdAt)}</span>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <ListPagination
        total={total}
        page={page}
        pageSize={pageSize}
        disabled={isPending}
        onPage={(next) => navigate({ page: next })}
        onPageSize={(limit) => navigate({ limit, page: 1 })}
      />

      <FilterPanel
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        activeCount={activeFilterCount}
        onClear={() => navigate({ status: "", page: 1 })}
      >
        <FilterSelect
          label="Status"
          value={query.status || undefined}
          options={LEAD_STATUSES}
          onChange={(status) => navigate({ status: status ?? "", page: 1 })}
        />
      </FilterPanel>
    </div>
  );
}

function ariaSort(query: ListQuery<LeadSort>, field: LeadSort) {
  if (query.sort !== field) return undefined;
  return query.order === "asc" ? ("ascending" as const) : ("descending" as const);
}
