// A list page's URL is its whole state (search, status, created dates, sort,
// page, page size). These turn it into CRM params and back, for every list.

export const LEAD_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "converted", label: "Converted" },
  { value: "lost", label: "Lost" },
] as const;

export const SUBDEAL_STATUSES = [
  { value: "open", label: "Open" },
  { value: "accepted", label: "Accepted" },
  { value: "returned", label: "Returned" },
] as const;

export const SUBDEAL_STAGES = [
  { value: "subdeal_assign", label: "Sub-deal Assign" },
  { value: "proposal_share", label: "Proposal Share" },
  { value: "revised_proposal_share", label: "Revised Proposal Share" },
  { value: "negotiation", label: "Negotiation" },
  { value: "closed", label: "Closed" },
  { value: "rejected", label: "Rejected" },
] as const;

// The open stages: the pipeline endpoint accepts only these.
export const PIPELINE_STAGES = SUBDEAL_STAGES.slice(0, 4);

export const PAGE_SIZES = [20, 50, 100] as const;
const DEFAULT_LIMIT = 20;

export type ListQuery<TSort extends string = string> = {
  q: string;
  status: string;
  // Sub-deal sales stage; empty on lists without one.
  stage: string;
  from: string;
  to: string;
  sort: TSort;
  order: "asc" | "desc";
  page: number;
  limit: number;
};

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const isDay = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

export function parseListQuery<TSort extends string>(
  raw: Raw,
  sorts: readonly TSort[],
  statuses: readonly { value: string }[] = [],
  stages: readonly { value: string }[] = []
): ListQuery<TSort> {
  const sort = one(raw.sort) as TSort;
  const limit = Number(one(raw.limit));
  const status = one(raw.status);
  const stage = one(raw.stage);
  return {
    q: one(raw.q).trim(),
    status: statuses.some((s) => s.value === status) ? status : "",
    stage: stages.some((s) => s.value === stage) ? stage : "",
    from: isDay(one(raw.from)) ? one(raw.from) : "",
    to: isDay(one(raw.to)) ? one(raw.to) : "",
    sort: sorts.includes(sort) ? sort : sorts[0],
    order: one(raw.order) === "asc" ? "asc" : "desc",
    page: Math.max(1, Math.floor(Number(one(raw.page))) || 1),
    limit: (PAGE_SIZES as readonly number[]).includes(limit) ? limit : DEFAULT_LIMIT,
  };
}

// Days are India days: from = that day's 00:00 IST, to = the NEXT day's 00:00 IST (exclusive).
function istStart(day: string, addDays = 0): string {
  const d = new Date(`${day}T00:00:00+05:30`);
  d.setUTCDate(d.getUTCDate() + addDays);
  return d.toISOString();
}

export function toCrmParams(q: ListQuery): URLSearchParams {
  const p = new URLSearchParams({ page: String(q.page), limit: String(q.limit), sort: q.sort, order: q.order });
  if (q.q) p.set("q", q.q);
  if (q.status) p.set("status", q.status);
  if (q.stage) p.set("salesStage", q.stage);
  if (q.from) p.set("createdFrom", istStart(q.from));
  if (q.to) p.set("createdTo", istStart(q.to, 1));
  return p;
}

// `path` with some fields changed. `defaultSort` (the first sort) and the other
// defaults are left out to keep URLs short.
export function listHref<TSort extends string>(
  path: string,
  q: ListQuery<TSort>,
  patch: Partial<ListQuery<TSort>>,
  defaultSort: TSort
): string {
  const next = { ...q, ...patch };
  const p = new URLSearchParams();
  if (next.q) p.set("q", next.q);
  if (next.status) p.set("status", next.status);
  if (next.stage) p.set("stage", next.stage);
  if (next.from) p.set("from", next.from);
  if (next.to) p.set("to", next.to);
  if (next.sort !== defaultSort) p.set("sort", next.sort);
  if (next.order !== "desc") p.set("order", next.order);
  if (next.page > 1) p.set("page", String(next.page));
  if (next.limit !== DEFAULT_LIMIT) p.set("limit", String(next.limit));
  const qs = p.toString();
  return qs ? `${path}?${qs}` : path;
}

export const LEAD_SORTS = ["createdAt", "leadId", "status"] as const;
export type LeadSort = (typeof LEAD_SORTS)[number];
export const DEAL_SORTS = ["createdAt", "dealId"] as const;
export type DealSort = (typeof DEAL_SORTS)[number];
export const SUBDEAL_SORTS = ["createdAt", "salesStage", "status"] as const;
export type SubDealSort = (typeof SUBDEAL_SORTS)[number];
export const PIPELINE_SORTS = ["createdAt", "budget", "salesStage"] as const;
export type PipelineSort = (typeof PIPELINE_SORTS)[number];
