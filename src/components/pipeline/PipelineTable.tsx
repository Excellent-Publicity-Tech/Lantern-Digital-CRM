"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Calendar,
  CircleDot,
  Hash,
  IndianRupee,
  Layers,
  Search,
  SlidersHorizontal,
  Check,
  TrendingUp,
  Wallet,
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
import { formatDate, formatInr, formatInrFull } from "@/lib/format";
import { formatDateRange, parseDateRange, type SortableColumn } from "@/lib/table";
import { PIPELINE_SORTS, PIPELINE_STAGES, type ListQuery, type PipelineSort } from "@/lib/listQuery";
import type { PipelinePage, PipelineStageRow, PipelineSummary } from "@/lib/crm";
import { cn } from "@/lib/utils";

const SORTABLE_COLUMNS: SortableColumn<PipelineSort>[] = [
  { field: "createdAt", label: "Raised on" },
  { field: "budget", label: "Budget" },
  { field: "salesStage", label: "Sales stage" },
];

const WIDTHS = [90, 200, 170, 170, 120, 120, 120, 128];
const MIN_WIDTH = WIDTHS.reduce((a, b) => a + b, 0) + 32;
const count = new Intl.NumberFormat("en-IN");

// Open sub-deals on portal deals with their budget and estimated profit; the deal cell links to the deal.
export function PipelineTable({
  data,
  stages,
  error,
  query,
}: {
  data: PipelinePage | null;
  // Per-stage totals that ignore the stage filter.
  stages: PipelineStageRow[];
  error: string | null;
  query: ListQuery<PipelineSort>;
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { navigate, isPending, search, setSearch } = useListNavigation("/pipeline", query, PIPELINE_SORTS[0]);

  function toggleSort(field: PipelineSort) {
    const order = query.sort === field ? (query.order === "asc" ? "desc" : "asc") : field === "salesStage" ? "asc" : "desc";
    navigate({ sort: field, order, page: 1 });
  }

  const activeFilterCount = query.stage ? 1 : 0;
  const isFiltered = Boolean(query.q || query.stage || query.from || query.to);
  const clearFilters = () => {
    setSearch("");
    navigate({ q: "", stage: "", from: "", to: "", page: 1 });
  };
  const sort = { field: query.sort, order: query.order };
  const ariaSort = (field: PipelineSort) =>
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
          label="Raised on"
          value={formatDateRange(query.from || undefined, query.to || undefined)}
          onChange={(value) => {
            const { from, to } = parseDateRange(value);
            navigate({ from: from ?? "", to: to ?? "", page: 1 });
          }}
        />
      </div>

      {data && (
        <PipelineSummaryPanel
          summary={data.summary}
          stages={stages}
          pending={isPending}
          activeStage={query.stage}
          onStage={(stage) => navigate({ stage: stage === query.stage ? "" : stage, page: 1 })}
        />
      )}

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
                <SortableHeader icon={Hash} label="Deal ID" />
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
              <TableHead>
                <SortableHeader icon={CircleDot} label="Status" />
              </TableHead>
              <TableHead aria-sort={ariaSort("budget")}>
                <SortableHeader icon={Wallet} label="Budget" field="budget" sort={sort} onSort={toggleSort} />
              </TableHead>
              <TableHead>
                <SortableHeader icon={IndianRupee} label="Est. profit" />
              </TableHead>
              <TableHead aria-sort={ariaSort("createdAt")}>
                <SortableHeader icon={Calendar} label="Raised on" field="createdAt" sort={sort} onSort={toggleSort} />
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
                      <p>No open sub-deals match these filters.</p>
                      <Button variant="outline" size="sm" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    </div>
                  ) : (
                    "No open sub-deals on portal deals."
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
                  <TableCell className="py-3 tabular-nums" title={formatInrFull(line.budget)}>
                    {formatInr(line.budget)}
                  </TableCell>
                  <TableCell
                    className="py-3 font-medium tabular-nums"
                    title={line.budget == null ? undefined : formatInrFull(line.estimatedProfit)}
                  >
                    {line.budget == null ? <span className="font-normal text-muted-foreground">—</span> : formatInr(line.estimatedProfit)}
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
        onClear={() => navigate({ stage: "", page: 1 })}
      >
        <FilterSelect
          label="Sales stage"
          value={query.stage || undefined}
          options={PIPELINE_STAGES}
          onChange={(stage) => navigate({ stage: stage ?? "", page: 1 })}
        />
      </FilterPanel>
    </div>
  );
}

// Totals for every row matching the filters, then the four stages as a clickable funnel.
function PipelineSummaryPanel({
  summary,
  stages,
  pending,
  activeStage,
  onStage,
}: {
  summary: PipelineSummary;
  stages: PipelineStageRow[];
  pending: boolean;
  activeStage: string;
  onStage: (stage: string) => void;
}) {
  const stageTotal = stages.reduce((n, r) => n + r.estimatedProfit, 0);
  const activeLabel = stages.find((r) => r.stage === activeStage)?.label;

  return (
    <div className={cn("space-y-3 px-4 pb-4 transition-opacity", pending && "opacity-60")}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          icon={IndianRupee}
          label="Estimated profit"
          value={formatInr(summary.estimatedProfit)}
          full={formatInrFull(summary.estimatedProfit)}
          hint={`At ${summary.marginPercent}% of budget · not booked revenue`}
          highlight
        />
        <StatCard icon={Layers} label="Open sub-deals" value={count.format(summary.openSubDeals)} hint={activeLabel ? `In ${activeLabel}` : "Across all open stages"} />
        <StatCard
          icon={Wallet}
          label="Budget"
          value={formatInr(summary.budget)}
          full={formatInrFull(summary.budget)}
          hint="Client's stated spend"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stages.map((row, i) => {
          const active = activeStage === row.stage;
          const share = stageTotal > 0 ? Math.round((row.estimatedProfit / stageTotal) * 100) : 0;
          return (
            <button
              key={row.stage}
              type="button"
              onClick={() => onStage(row.stage)}
              aria-pressed={active}
              title={active ? "Show all stages" : `Show only ${row.label}`}
              className={cn(
                "group flex flex-col gap-2 rounded-xl border bg-card p-3 text-left shadow-xs transition-colors hover:border-primary/50",
                active && "border-primary ring-1 ring-primary"
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground",
                    active && "bg-primary text-primary-foreground"
                  )}
                >
                  {active ? <Check className="size-3" /> : i + 1}
                </span>
                <span className="truncate text-xs font-medium text-muted-foreground">{row.label}</span>
                <span className="ml-auto text-[11px] text-muted-foreground tabular-nums">{share}%</span>
              </div>
              <p
                className={cn("text-lg font-semibold tabular-nums", row.openSubDeals === 0 && "text-muted-foreground")}
                title={formatInrFull(row.estimatedProfit)}
              >
                {formatInr(row.estimatedProfit)}
              </p>
              <p className="text-xs text-muted-foreground tabular-nums">
                {count.format(row.openSubDeals)} open · {formatInr(row.budget)} budget
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  full,
  hint,
  highlight,
}: {
  icon: typeof IndianRupee;
  label: string;
  value: string;
  full?: string;
  hint: string;
  highlight?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-3 rounded-xl border bg-card p-3 shadow-xs", highlight && "border-primary/30 bg-primary/5")}>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground",
          highlight && "bg-primary/10 text-primary"
        )}
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xl leading-tight font-semibold tabular-nums" title={full}>
          {value}
        </p>
        <p className="truncate text-[11px] text-muted-foreground">{hint}</p>
      </div>
    </div>
  );
}
