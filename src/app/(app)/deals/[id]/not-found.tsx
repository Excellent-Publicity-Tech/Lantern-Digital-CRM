import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DetailMessage } from "@/components/detail/DetailHeader";

export default function DealNotFound() {
  return (
    <DetailMessage fallbackHref="/deals" title="Deal not found">
      <p className="text-sm text-muted-foreground">
        It may have been removed, or it didn&apos;t come from a portal lead.
      </p>
      <Button variant="outline" size="sm" asChild>
        <Link href="/deals">Back to deals</Link>
      </Button>
    </DetailMessage>
  );
}
