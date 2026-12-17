import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CrmError, getDeal, type DealDetail as Deal } from "@/lib/crm";
import { DealDetail } from "@/components/deals/DealDetail";
import { DetailMessage, DetailSkeleton } from "@/components/detail/DetailHeader";

export default function DealPage({ params }: PageProps<"/deals/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton fallbackHref="/deals" />}>
      <DealContent params={params} />
    </Suspense>
  );
}

async function DealContent({ params }: Pick<PageProps<"/deals/[id]">, "params">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  let deal: Deal;
  try {
    deal = await getDeal(id);
  } catch (err) {
    if (err instanceof CrmError && err.status === 404) notFound();
    return (
      <DetailMessage fallbackHref="/deals">
        <p className="text-sm text-muted-foreground">
          {err instanceof CrmError ? err.message : "Something went wrong. Try again in a moment."}
        </p>
      </DetailMessage>
    );
  }
  return <DealDetail deal={deal} />;
}
