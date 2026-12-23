import { Suspense } from "react";
import { CrmError, listPipeline, type PipelinePage, type PipelineStageRow } from "@/lib/crm";
import { PIPELINE_SORTS, PIPELINE_STAGES, parseListQuery, toCrmParams } from "@/lib/listQuery";
import { PipelineTable } from "@/components/pipeline/PipelineTable";
import { ListSkeleton } from "@/components/table/ListPagination";
import { CrmUnavailable } from "@/components/layout/CrmUnavailable";

export default function PipelinePageRoute({ searchParams }: PageProps<"/pipeline">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <PipelineData searchParams={searchParams} />
    </Suspense>
  );
}

async function PipelineData({ searchParams }: Pick<PageProps<"/pipeline">, "searchParams">) {
  const query = parseListQuery(await searchParams, PIPELINE_SORTS, [], PIPELINE_STAGES);
  let data: PipelinePage | null = null;
  let stages: PipelineStageRow[] = [];
  let error: string | null = null;
  try {
    // The stage boxes ignore the stage filter, so a selected stage needs a second, unstaged summary.
    const unstaged = query.stage ? listPipeline(toCrmParams({ ...query, stage: "", page: 1, limit: 1 })) : null;
    const [page, all] = await Promise.all([listPipeline(toCrmParams(query)), unstaged]);
    data = page;
    stages = (all ?? page).summary.byStage;
  } catch (err) {
    error = err instanceof CrmError ? err.message : "Something went wrong. Try again in a moment.";
  }
  if (error || !data) return <CrmUnavailable message={error ?? undefined} className="bg-surface-sunken" />;
  return <PipelineTable data={data} stages={stages} query={query} />;
}
