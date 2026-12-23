import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CrmError, getDeal, type DealDetail as Deal } from "@/lib/crm";
import { DealDetail } from "@/components/deals/DealDetail";
import { DetailMessage, DetailSkeleton } from "@/components/detail/DetailHeader";
import { CrmUnavailable } from "@/components/layout/CrmUnavailable";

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
        <CrmUnavailable message={err instanceof CrmError ? err.message : undefined} className="p-0" />
      </DetailMessage>
    );
  }
  return <DealDetail deal={deal} />;
}
