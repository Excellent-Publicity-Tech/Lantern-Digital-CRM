"use client";

import Link from "next/link";
import { Info, Layers } from "lucide-react";
import { DetailCard, EMPTY_VALUE, Fact } from "@/components/ui/detail-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Truncate } from "@/components/ui/truncate";
import { DetailHeader } from "@/components/detail/DetailHeader";
import { InteractionsCard } from "@/components/detail/InteractionsCard";
import { DealOutcomeBadge, SubDealStatusBadge } from "./badges";
import { formatDate, formatDateTime } from "@/lib/format";
import type { DealDetail as Deal } from "@/lib/crm";

// The CRM's deal page, read-only and without money: identity bar, then cards on the sunken plane.
export function DealDetail({ deal }: { deal: Deal }) {
  const managers = deal.accountManagers.map((p) => p.name).join(", ");

  return (
    <div className="flex h-full min-h-0 flex-col">
      <DetailHeader fallbackHref="/deals">
        <h1 className="text-lg font-semibold">Deal #{deal.dealId ?? "—"}</h1>
        <DealOutcomeBadge outcome={deal.outcome} label={deal.outcomeLabel} />
      </DetailHeader>

      <div className="thin-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto bg-surface-sunken p-4">
        <DetailCard icon={Info} title="Deal information" index={0}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            <Fact label="Company">
              <Truncate>{deal.companyName}</Truncate>
            </Fact>
            <Fact label="Outcome">{deal.outcomeLabel}</Fact>
            <Fact label="Account managers">{managers ? <Truncate>{managers}</Truncate> : EMPTY_VALUE}</Fact>
            <Fact label="From lead">
              {deal.leadId != null ? (
                <Link href={`/leads/${deal.leadId}`} className="text-primary hover:underline">
                  Lead #{deal.leadId}
                </Link>
              ) : (
                EMPTY_VALUE
              )}
            </Fact>
            <Fact label="Created">{formatDate(deal.createdAt)}</Fact>
            <Fact label="Updated">{formatDateTime(deal.updatedAt)}</Fact>
          </div>
        </DetailCard>

        <DetailCard
          icon={Layers}
          title="Sub-deals"
          index={1}
          bodyClassName="p-0"
          afterTitle={<span className="text-xs text-muted-foreground tabular-nums">{deal.subDeals.length}</span>}
        >
          {deal.subDeals.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">No sub-deals raised on this deal yet.</p>
          ) : (
            <Table className="table-fixed [&_td]:overflow-hidden">
              <colgroup>
                <col />
                <col style={{ width: 200 }} />
                <col style={{ width: 140 }} />
                <col style={{ width: 128 }} />
              </colgroup>
              <TableHeader className="bg-card">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-4 text-xs text-muted-foreground">Service</TableHead>
                  <TableHead className="text-xs text-muted-foreground">Sales stage</TableHead>
                  <TableHead className="text-xs text-muted-foreground">Status</TableHead>
                  <TableHead className="text-xs text-muted-foreground">Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deal.subDeals.map((line, i) => (
                  <TableRow key={i} className="hover:bg-card-row-hover">
                    <TableCell className="px-4 py-3 font-medium">
                      <Truncate>{line.service ?? "—"}</Truncate>
                    </TableCell>
                    <TableCell className="py-3">
                      <Truncate>{line.salesStageLabel ?? "—"}</Truncate>
                    </TableCell>
                    <TableCell className="py-3">
                      <SubDealStatusBadge status={line.status} label={line.statusLabel} />
                    </TableCell>
                    <TableCell className="py-3 text-muted-foreground">{formatDate(line.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DetailCard>

        <InteractionsCard interactions={deal.interactions} index={2} />
      </div>
    </div>
  );
}
