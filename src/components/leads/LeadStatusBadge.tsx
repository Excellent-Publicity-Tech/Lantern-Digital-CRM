import { CircleDashed, Handshake, PhoneCall, Sparkles, ThumbsUp, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// The CRM's LeadStatusBadge: icon + the --status-* tokens, never colour alone.
const STATUS_STYLE: Record<string, string> = {
  new: "border-status-pending/30 bg-status-pending/10 text-status-pending",
  contacted: "border-status-changes/30 bg-status-changes/10 text-status-changes",
  qualified: "border-status-approved/30 bg-status-approved/10 text-status-approved",
  converted: "border-status-approved/30 bg-status-approved/10 text-status-approved",
  lost: "border-status-rejected/30 bg-status-rejected/10 text-status-rejected",
};

const STATUS_ICON: Record<string, typeof Sparkles> = {
  new: Sparkles,
  contacted: PhoneCall,
  qualified: ThumbsUp,
  converted: Handshake,
  lost: XCircle,
};

const UNKNOWN_STYLE = "border-border bg-muted text-muted-foreground";

export function LeadStatusBadge({
  status,
  label,
  className,
}: {
  status: string;
  label: string;
  className?: string;
}) {
  const known = status in STATUS_ICON;
  const Icon = known ? STATUS_ICON[status] : CircleDashed;
  return (
    <span
      className={cn(
        "inline-flex max-w-full min-w-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        known ? STATUS_STYLE[status] : UNKNOWN_STYLE,
        className
      )}
    >
      <Icon className="size-3 shrink-0" />
      <span className="truncate">{label}</span>
    </span>
  );
}
