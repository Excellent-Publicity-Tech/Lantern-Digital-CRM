import { Suspense } from "react";
import { io } from "next/cache";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { PeriodFilter } from "@/components/dashboard/PeriodFilter";
import { Skeleton } from "@/components/ui/skeleton";
import { CrmUnavailable } from "@/components/layout/CrmUnavailable";
import { CrmError, getDashboard, type Dashboard as DashboardData } from "@/lib/crm";
import { parsePeriod, periodDays, type Period } from "@/lib/period";

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto bg-surface-sunken">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardData searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

// IST day boundaries, half-open, the same way the list pages send them.
function crmParams(period: Period) {
  const days = periodDays(period);
  const p = new URLSearchParams();
  if (days) {
    p.set("createdFrom", new Date(`${days.from}T00:00:00+05:30`).toISOString());
    const end = new Date(`${days.to}T00:00:00+05:30`);
    end.setUTCDate(end.getUTCDate() + 1);
    p.set("createdTo", end.toISOString());
  }
  return p;
}

async function DashboardData({ searchParams }: Pick<PageProps<"/dashboard">, "searchParams">) {
  const raw = await searchParams;
  // The default period is "this quarter", which reads the clock: keep it out of the prerender.
  await io();
  const period = parsePeriod(raw);
  let data: DashboardData | null = null;
  let error: string | null = null;
  try {
    data = await getDashboard(crmParams(period));
  } catch (err) {
    error = err instanceof CrmError ? err.message : "Something went wrong. Try again in a moment.";
  }

  return (
    <div className="flex min-h-full flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">Portal leads, the deals they became and their sub-deals.</p>
        <PeriodFilter period={period} />
      </div>
      {data ? (
        <Dashboard data={data} period={period} />
      ) : (
        <CrmUnavailable message={error ?? undefined} />
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4 p-4">
      <div className="flex justify-end gap-2">
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-8 w-32" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-xl" />
    </div>
  );
}
