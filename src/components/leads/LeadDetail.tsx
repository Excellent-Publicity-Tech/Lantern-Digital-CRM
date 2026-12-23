"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import { DetailCard, EMPTY_VALUE, Fact } from "@/components/ui/detail-card";
import { DetailHeader } from "@/components/detail/DetailHeader";
import { InteractionsCard } from "@/components/detail/InteractionsCard";
import { Truncate } from "@/components/ui/truncate";
import { LeadStatusBadge } from "./LeadStatusBadge";
import { formatDate, formatDateTime } from "@/lib/format";
import type { LeadDetail as Lead } from "@/lib/crm";

// The CRM's lead page, read-only: a bare identity bar, then cards on the sunken plane.
export function LeadDetail({ lead }: { lead: Lead }) {
  const salesPersons = lead.salesPersons.map((p) => p.name).join(", ");
  const services = lead.services.join(", ");

  return (
    <div className="flex h-full min-h-0 flex-col">
      <DetailHeader fallbackHref="/leads">
        <h1 className="text-lg font-semibold">Lead #{lead.leadId ?? "—"}</h1>
        <LeadStatusBadge status={lead.status} label={lead.statusLabel} />
      </DetailHeader>

      <div className="thin-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto bg-surface-sunken p-4">
        <DetailCard icon={Info} title="Lead information" index={0}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            <Fact label="Company">
              <Truncate>{lead.companyName}</Truncate>
            </Fact>
            <Fact label="Contact person">{lead.contactName ? <Truncate>{lead.contactName}</Truncate> : EMPTY_VALUE}</Fact>
            <Fact label="Status">{lead.statusLabel}</Fact>
            <Fact label="Source">{lead.source ?? EMPTY_VALUE}</Fact>
            <Fact label="Services">{services ? <Truncate>{services}</Truncate> : EMPTY_VALUE}</Fact>
            <Fact label="Sales persons">
              {salesPersons ? <Truncate>{salesPersons}</Truncate> : <span className="font-normal text-muted-foreground">Unassigned</span>}
            </Fact>
            <Fact label="Created">{formatDate(lead.createdAt)}</Fact>
            <Fact label="Updated">{formatDateTime(lead.updatedAt)}</Fact>
            <Fact label="Converted deal">
              {lead.deal ? (
                <Link href={`/deals/${lead.deal.dealId}`} className="text-primary hover:underline">
                  Deal #{lead.deal.dealId}
                </Link>
              ) : (
                EMPTY_VALUE
              )}
            </Fact>
          </div>
        </DetailCard>

        <InteractionsCard interactions={lead.interactions} index={1} />
      </div>
    </div>
  );
}


