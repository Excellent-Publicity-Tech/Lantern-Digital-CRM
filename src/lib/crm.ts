// Server-only client for the CRM's read-only Lantern API. The API key lives in
// env and never reaches the browser: only server components and actions call this.
import "server-only";

export type SalesPerson = { name: string };

export type LeadRow = {
  leadId: number | null;
  companyName: string;
  // The client's contact person: the name only.
  contactName: string | null;
  salesPersons: SalesPerson[];
  status: string;
  statusLabel: string;
  source: string | null;
  createdAt: string | null;
};

export type Interaction = {
  type: string;
  typeLabel?: string;
  date: string;
  notes: string | null;
  call?: { outcome: string; outcomeLabel?: string; reason: string | null; reasonLabel: string | null };
  meeting?: { mode: string; modeLabel?: string; platform: string | null; platformLabel: string | null };
};

export type LeadDetail = LeadRow & {
  services: string[];
  updatedAt: string | null;
  // The deal this lead was converted into, while it is live.
  deal: { dealId: number } | null;
  interactions: Interaction[];
};

export type DealRow = {
  dealId: number | null;
  companyName: string;
  accountManagers: SalesPerson[];
  outcome: string;
  outcomeLabel: string;
  subDealCount: number;
  leadId: number | null;
  createdAt: string | null;
};

export type SubDealLine = {
  service: string | null;
  salesStage: string | null;
  salesStageLabel: string | null;
  status: string | null;
  statusLabel: string | null;
  createdAt: string | null;
};

export type SubDealListRow = SubDealLine & { dealId: number | null; companyName: string };

export type DealDetail = DealRow & {
  updatedAt: string | null;
  subDeals: SubDealLine[];
  interactions: Interaction[];
};

export type PipelineStage = "subdeal_assign" | "proposal_share" | "revised_proposal_share" | "negotiation";

// An open sub-deal with its budget and estimated profit (budget × marginPercent).
export type PipelineItem = SubDealListRow & { budget: number | null; estimatedProfit: number };

export type PipelineStageRow = {
  stage: PipelineStage;
  label: string;
  openSubDeals: number;
  budget: number;
  estimatedProfit: number;
};

export type PipelineSummary = {
  marginPercent: number;
  openSubDeals: number;
  budget: number;
  estimatedProfit: number;
  byStage: PipelineStageRow[];
};

export type Page<T> = { items: T[]; total: number; page: number; limit: number };
export type LeadPage = Page<LeadRow>;
export type DealPage = Page<DealRow>;
export type SubDealPage = Page<SubDealListRow>;
// `summary` covers every row matching the filters, not just this page.
export type PipelinePage = Page<PipelineItem> & { summary: PipelineSummary };

type Count<K extends string> = { [P in K]: string } & { label: string; count: number };

export type Dashboard = {
  range: { from: string | null; to: string | null };
  kpis: {
    leads: number;
    newLeads: number;
    converted: number;
    conversionRate: number | null;
    deals: number;
    wonDeals: number;
    subDeals: number;
    interactions: number;
  };
  leadsByStatus: Count<"status">[];
  monthly: { month: string; leads: number; converted: number }[];
  dealOutcomes: Count<"outcome">[];
  subDealsByStage: Count<"stage">[];
  subDealsByService: { service: string; count: number }[];
  interactionsByType: Count<"type">[];
  pipeline: PipelineSummary;
  salesPeople: { name: string; leads: number; converted: number }[];
};

export class CrmError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function config() {
  const url = process.env.CRM_API_URL;
  const key = process.env.LANTERN_AUTH_KEY;
  if (!url || !key) throw new CrmError(503, "The CRM connection is not configured.");
  return { url: url.replace(/\/+$/, ""), key };
}

async function crmGet<T>(path: string, params?: URLSearchParams): Promise<T> {
  const { url, key } = config();
  const qs = params?.toString();
  let res: Response;
  try {
    res = await fetch(`${url}/api/external/lantern${path}${qs ? `?${qs}` : ""}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new CrmError(502, "The CRM could not be reached. Try again in a moment.");
  }
  if (!res.ok) {
    const message =
      res.status === 404
        ? "Not found."
        : res.status === 401 || res.status === 503
          ? "The CRM refused this app's API key. Check LANTERN_AUTH_KEY."
          : res.status === 400
            ? "Those filters aren't valid."
            : "The CRM returned an error. Try again in a moment.";
    throw new CrmError(res.status, message);
  }
  const body = (await res.json().catch(() => null)) as { data?: T } | null;
  if (!body || body.data == null) throw new CrmError(502, "The CRM sent a response this app couldn't read. Try again in a moment.");
  return body.data;
}

export function listLeads(params: URLSearchParams) {
  return crmGet<LeadPage>("/leads", params);
}

export function getLead(leadId: string) {
  return crmGet<LeadDetail>(`/leads/${encodeURIComponent(leadId)}`);
}

export function listDeals(params: URLSearchParams) {
  return crmGet<DealPage>("/deals", params);
}

export function getDeal(dealId: string) {
  return crmGet<DealDetail>(`/deals/${encodeURIComponent(dealId)}`);
}

export function listSubDeals(params: URLSearchParams) {
  return crmGet<SubDealPage>("/sub-deals", params);
}

export function listPipeline(params: URLSearchParams) {
  return crmGet<PipelinePage>("/pipeline", params);
}

export function getDashboard(params: URLSearchParams) {
  return crmGet<Dashboard>("/dashboard", params);
}
