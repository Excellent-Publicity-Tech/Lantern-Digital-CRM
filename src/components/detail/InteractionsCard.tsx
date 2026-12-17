"use client";

import { Mail, MessageCircle, MessageSquare, Phone, Users } from "lucide-react";
import { DetailCard } from "@/components/ui/detail-card";
import { Truncate } from "@/components/ui/truncate";
import { formatDate } from "@/lib/format";
import type { Interaction } from "@/lib/crm";

const TYPE_ICON: Record<string, typeof Phone> = {
  call: Phone,
  message: MessageCircle,
  email: Mail,
  meeting: Users,
};

// The CRM's interactions card, read-only. No names anywhere: the CRM never sends them.
export function InteractionsCard({ interactions, index }: { interactions: Interaction[]; index?: number }) {
  return (
    <DetailCard
      icon={MessageSquare}
      title="Interactions"
      index={index}
      afterTitle={<span className="text-xs text-muted-foreground tabular-nums">{interactions.length}</span>}
    >
      {interactions.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing logged yet.</p>
      ) : (
        <ul className="space-y-2">
          {interactions.map((item, i) => (
            <InteractionItem key={i} item={item} />
          ))}
        </ul>
      )}
    </DetailCard>
  );
}

function InteractionItem({ item }: { item: Interaction }) {
  const Icon = TYPE_ICON[item.type] ?? MessageSquare;
  const detail = [item.call?.outcomeLabel, item.call?.reasonLabel, item.meeting?.modeLabel, item.meeting?.platformLabel]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className="rounded-lg border px-3 py-2">
      <div className="flex items-center gap-2">
        <Icon className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="text-xs font-medium">{item.typeLabel ?? item.type}</span>
        {detail && (
          <span className="min-w-0 text-xs text-muted-foreground">
            <Truncate>{detail}</Truncate>
          </span>
        )}
        <span className="ml-auto shrink-0 text-xs text-muted-foreground">{formatDate(item.date)}</span>
      </div>
      {item.notes && <p className="mt-1.5 text-xs whitespace-pre-wrap">{item.notes}</p>}
    </li>
  );
}
