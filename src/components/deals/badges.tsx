import {
  CircleCheck,
  CircleDashed,
  CircleDot,
  Hourglass,
  Trophy,
  Undo2,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Icon + one --status-* token per state, the CRM's badge rule. Unknown values
// fall back to a neutral style and show the raw label rather than vanishing.
type Tone = { style: string; icon: typeof Trophy };

const NEUTRAL: Tone = { style: "border-border bg-muted text-muted-foreground", icon: CircleDashed };

// A deal's derived outcome (won / loss / in progress).
const OUTCOME: Record<string, Tone> = {
  won: { style: "border-status-approved/30 bg-status-approved/10 text-status-approved", icon: Trophy },
  loss: { style: "border-status-rejected/30 bg-status-rejected/10 text-status-rejected", icon: XCircle },
  draft: { style: "border-status-pending/30 bg-status-pending/10 text-status-pending", icon: Hourglass },
};

// A sub-deal's delivery status: open → pending, accepted → approved, returned → changes (the CRM's mapping).
const SUBDEAL_STATUS: Record<string, Tone> = {
  open: { style: "border-status-pending/30 bg-status-pending/10 text-status-pending", icon: CircleDot },
  accepted: { style: "border-status-approved/30 bg-status-approved/10 text-status-approved", icon: CircleCheck },
  returned: { style: "border-status-changes/30 bg-status-changes/10 text-status-changes", icon: Undo2 },
};

function ToneBadge({ tone, label, className }: { tone: Tone; label: string; className?: string }) {
  const Icon = tone.icon;
  return (
    <span
      className={cn(
        "inline-flex max-w-full min-w-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        tone.style,
        className
      )}
    >
      <Icon className="size-3 shrink-0" />
      <span className="truncate">{label}</span>
    </span>
  );
}

export function DealOutcomeBadge({ outcome, label }: { outcome: string; label: string }) {
  return <ToneBadge tone={OUTCOME[outcome] ?? NEUTRAL} label={label} />;
}

export function SubDealStatusBadge({ status, label }: { status: string | null; label: string | null }) {
  if (!status) return <span className="text-muted-foreground">—</span>;
  return <ToneBadge tone={SUBDEAL_STATUS[status] ?? NEUTRAL} label={label ?? status} />;
}
