import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DetailMessage } from "@/components/detail/DetailHeader";

export default function LeadNotFound() {
  return (
    <DetailMessage fallbackHref="/leads" title="Lead not found">
      <p className="text-sm text-muted-foreground">It may have been removed, or it isn&apos;t a portal lead.</p>
      <Button variant="outline" size="sm" asChild>
        <Link href="/leads">Back to leads</Link>
      </Button>
    </DetailMessage>
  );
}
