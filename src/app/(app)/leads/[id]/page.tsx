import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CrmError, getLead, type LeadDetail as Lead } from "@/lib/crm";
import { LeadDetail } from "@/components/leads/LeadDetail";
import { DetailMessage, DetailSkeleton } from "@/components/detail/DetailHeader";
import { CrmUnavailable } from "@/components/layout/CrmUnavailable";

export default function LeadPage({ params }: PageProps<"/leads/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton fallbackHref="/leads" />}>
      <LeadContent params={params} />
    </Suspense>
  );
}

async function LeadContent({ params }: Pick<PageProps<"/leads/[id]">, "params">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  let lead: Lead;
  try {
    lead = await getLead(id);
  } catch (err) {
    if (err instanceof CrmError && err.status === 404) notFound();
    return (
      <DetailMessage fallbackHref="/leads">
        <CrmUnavailable message={err instanceof CrmError ? err.message : undefined} className="p-0" />
      </DetailMessage>
    );
  }
  return <LeadDetail lead={lead} />;
}
