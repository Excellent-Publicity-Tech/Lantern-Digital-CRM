import { Suspense } from "react";
import { CrmError, listDeals, type DealPage } from "@/lib/crm";
import { DEAL_SORTS, parseListQuery, toCrmParams } from "@/lib/listQuery";
import { DealsTable } from "@/components/deals/DealsTable";
import { ListSkeleton } from "@/components/table/ListPagination";

export default function DealsPage({ searchParams }: PageProps<"/deals">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <DealsData searchParams={searchParams} />
    </Suspense>
  );
}

async function DealsData({ searchParams }: Pick<PageProps<"/deals">, "searchParams">) {
  const query = parseListQuery(await searchParams, DEAL_SORTS);
  let data: DealPage | null = null;
  let error: string | null = null;
  try {
    data = await listDeals(toCrmParams(query));
  } catch (err) {
    error = err instanceof CrmError ? err.message : "Something went wrong. Try again in a moment.";
  }
  return <DealsTable data={data} error={error} query={query} />;
}
