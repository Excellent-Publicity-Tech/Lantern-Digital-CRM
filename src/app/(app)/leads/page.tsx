import { Suspense } from "react";
import { CrmError, listLeads, type LeadPage } from "@/lib/crm";
import { LEAD_SORTS, LEAD_STATUSES, parseListQuery, toCrmParams } from "@/lib/listQuery";
import { LeadsTable } from "@/components/leads/LeadsTable";
import { ListSkeleton } from "@/components/table/ListPagination";
import { CrmUnavailable } from "@/components/layout/CrmUnavailable";

export default function LeadsPage({ searchParams }: PageProps<"/leads">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <LeadsData searchParams={searchParams} />
    </Suspense>
  );
}

async function LeadsData({ searchParams }: Pick<PageProps<"/leads">, "searchParams">) {
  const query = parseListQuery(await searchParams, LEAD_SORTS, LEAD_STATUSES);
  let data: LeadPage | null = null;
  let error: string | null = null;
  try {
    data = await listLeads(toCrmParams(query));
  } catch (err) {
    error = err instanceof CrmError ? err.message : "Something went wrong. Try again in a moment.";
  }
  if (error || !data) return <CrmUnavailable message={error ?? undefined} className="bg-surface-sunken" />;
  return <LeadsTable data={data} query={query} />;
}
