import { Suspense } from "react";
import { CrmError, listSubDeals, type SubDealPage } from "@/lib/crm";
import {
  SUBDEAL_SORTS,
  SUBDEAL_STAGES,
  SUBDEAL_STATUSES,
  parseListQuery,
  toCrmParams,
} from "@/lib/listQuery";
import { SubDealsTable } from "@/components/sub-deals/SubDealsTable";
import { ListSkeleton } from "@/components/table/ListPagination";
import { CrmUnavailable } from "@/components/layout/CrmUnavailable";

export default function SubDealsPage({ searchParams }: PageProps<"/sub-deals">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <SubDealsData searchParams={searchParams} />
    </Suspense>
  );
}

async function SubDealsData({ searchParams }: Pick<PageProps<"/sub-deals">, "searchParams">) {
  const query = parseListQuery(await searchParams, SUBDEAL_SORTS, SUBDEAL_STATUSES, SUBDEAL_STAGES);
  let data: SubDealPage | null = null;
  let error: string | null = null;
  try {
    data = await listSubDeals(toCrmParams(query));
  } catch (err) {
    error = err instanceof CrmError ? err.message : "Something went wrong. Try again in a moment.";
  }
  if (error || !data) return <CrmUnavailable message={error ?? undefined} className="bg-surface-sunken" />;
  return <SubDealsTable data={data} query={query} />;
}
