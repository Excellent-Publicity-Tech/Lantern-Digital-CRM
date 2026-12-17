// The dashboard's period, the CRM's way: a financial-year quarter (Q1 = Apr–Jun),
// the whole financial year, or all time. Days are IST calendar days.

export type PeriodKey = "0" | "1" | "2" | "3" | "year" | "all";
export type Period = { key: PeriodKey; year: number };

const KEYS: PeriodKey[] = ["0", "1", "2", "3", "year", "all"];

export const PERIOD_OPTIONS: { value: PeriodKey; label: string }[] = [
  { value: "0", label: "Q1 (Apr–Jun)" },
  { value: "1", label: "Q2 (Jul–Sep)" },
  { value: "2", label: "Q3 (Oct–Dec)" },
  { value: "3", label: "Q4 (Jan–Mar)" },
  { value: "year", label: "Whole year" },
  { value: "all", label: "All time" },
];

function istToday() {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" })
    .format(new Date())
    .split("-")
    .map(Number);
  return { y, m, d };
}

// The current quarter of the current financial year.
export function currentPeriod(): Period {
  const { y, m } = istToday();
  const fyStartsThisYear = m >= 4;
  return { year: fyStartsThisYear ? y : y - 1, key: String(Math.floor(((m + 8) % 12) / 3)) as PeriodKey };
}

// The quarter's first month as [calendar year, month 1-12].
function quarterStart(year: number, quarter: number): [number, number] {
  return quarter === 3 ? [year + 1, 1] : [year, 4 + quarter * 3];
}

export function quarterHasStarted(year: number, quarter: number) {
  const { y, m } = istToday();
  const [qy, qm] = quarterStart(year, quarter);
  return qy < y || (qy === y && qm <= m);
}

export function financialYearLabel(year: number) {
  return `FY ${year}–${String((year + 1) % 100).padStart(2, "0")}`;
}

export function yearOptions() {
  const now = currentPeriod().year;
  return Array.from({ length: 5 }, (_, i) => now - i);
}

export function parsePeriod(raw: Record<string, string | string[] | undefined>): Period {
  const fallback = currentPeriod();
  const key = typeof raw.period === "string" && KEYS.includes(raw.period as PeriodKey) ? (raw.period as PeriodKey) : fallback.key;
  const year = typeof raw.fy === "string" && /^\d{4}$/.test(raw.fy) ? Number(raw.fy) : fallback.year;
  const valid = yearOptions().includes(year) ? year : fallback.year;
  // A quarter that hasn't started yet reads as the current one.
  if (/^\d$/.test(key) && !quarterHasStarted(valid, Number(key))) return fallback;
  return { key, year: valid };
}

const pad = (n: number) => String(n).padStart(2, "0");

// Inclusive IST days, as the list pages take them in ?from=&to=. All time = none.
export function periodDays(p: Period): { from: string; to: string } | null {
  if (p.key === "all") return null;
  if (p.key === "year") return { from: `${p.year}-04-01`, to: `${p.year + 1}-03-31` };
  const [y, m] = quarterStart(p.year, Number(p.key));
  const last = new Date(Date.UTC(y, m + 2, 0)).getUTCDate();
  return { from: `${y}-${pad(m)}-01`, to: `${y}-${pad(m + 2)}-${pad(last)}` };
}

export function periodLabel(p: Period) {
  if (p.key === "all") return "All time";
  const fy = financialYearLabel(p.year);
  if (p.key === "year") return fy;
  return `Q${Number(p.key) + 1} · ${fy}`;
}

// The dashboard URL for a period; the current quarter keeps the URL bare.
export function periodHref(p: Period) {
  const now = currentPeriod();
  if (p.key === now.key && p.year === now.year) return "/dashboard";
  const qs = new URLSearchParams({ period: p.key });
  if (p.key !== "all") qs.set("fy", String(p.year));
  return `/dashboard?${qs}`;
}
