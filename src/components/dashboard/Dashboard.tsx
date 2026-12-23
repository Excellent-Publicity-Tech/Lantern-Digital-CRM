"use client";

import { useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  CircleDot,
  Handshake,
  IndianRupee,
  Layers,
  Orbit,
  PieChart,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
} from "lucide-react";
import {
  CategoryBarChart,
  CategoryPieChart,
  GroupedBarChart,
  TrendAreaChart,
} from "@/components/dashboard/charts";
import { DashboardCard, EmptyChart, Tile } from "@/components/dashboard/DashboardCard";
import type { Dashboard as DashboardData } from "@/lib/crm";
import { formatInr } from "@/lib/format";
import { periodDays, periodLabel, type Period } from "@/lib/period";

const count = new Intl.NumberFormat("en-IN");

// Lantern's overview: counts over portal leads, the deals they became and those
// deals' sub-deals, for one period, plus the open pipeline's estimated profit.
export function Dashboard({ data, period }: { data: DashboardData; period: Period }) {
  const router = useRouter();
  const label = periodLabel(period);
  const days = periodDays(period);
  const list = (path: string, extra?: Record<string, string>) => {
    const qs = new URLSearchParams(extra);
    if (days) {
      qs.set("from", days.from);
      qs.set("to", days.to);
    }
    const s = qs.toString();
    return s ? `${path}?${s}` : path;
  };
  const { kpis } = data;
  const sum = (rows: { count: number }[]) => rows.reduce((n, r) => n + r.count, 0);

  const tiles = [
    {
      icon: Orbit,
      label: "Portal leads",
      value: count.format(kpis.leads),
      hint: "Created in the period",
      href: list("/leads"),
      info: "Live leads from the Inbound · Portal source created in the period, in any status.",
    },
    {
      icon: Sparkles,
      label: "Not contacted",
      value: count.format(kpis.newLeads),
      hint: "Still in New",
      href: list("/leads", { status: "new" }),
      info: "Portal leads created in the period that are still in the New status: nobody has logged a conversation yet.",
    },
    {
      icon: Handshake,
      label: "Converted",
      value: count.format(kpis.converted),
      hint: "Became a deal",
      href: list("/leads", { status: "converted" }),
      info: "Portal leads created in the period that have since been converted into a deal.",
    },
    {
      icon: Trophy,
      label: "Won deals",
      value: count.format(kpis.wonDeals),
      hint: "At least one sub-deal closed",
      info: "Deals created in the period from portal leads where at least one sub-deal has been closed (signed off on both sides).",
    },
    {
      icon: Layers,
      label: "Sub-deals",
      value: count.format(kpis.subDeals),
      hint: "Raised in the period",
      href: list("/sub-deals"),
      info: "Sub-deals (one per service) raised in the period on deals from portal leads.",
    },
  ];
  // Older CRM builds don't send `pipeline`: skip the tile rather than crash.
  const pipeline = data.pipeline as DashboardData["pipeline"] | undefined;
  if (pipeline) {
    tiles.push({
      icon: IndianRupee,
      label: "Pipeline · Estimated profit",
      value: formatInr(pipeline.estimatedProfit),
      hint: `${count.format(pipeline.openSubDeals)} open sub-deals · ${formatInr(pipeline.budget)} budget`,
      href: list("/pipeline"),
      info: `Open sub-deals (not closed or rejected) raised in the period on deals from portal leads, estimated at ${pipeline.marginPercent}% of each sub-deal's budget. An estimate, not booked revenue.`,
    });
  }

  const toCategory = <K extends string>(rows: ({ [P in K]: string } & { label: string; count: number })[], key: K) =>
    rows.map((r) => ({ key: r[key], label: r.label, count: r.count }));

  const trendHasData = data.monthly.some((m) => m.leads > 0);
  const trendLabel = period.key === "all" ? "Last 12 months" : label;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((tile, i) => (
          <Tile key={tile.label} index={i} {...tile} />
        ))}
      </div>

      <div className="grid grid-flow-row-dense grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="xl:col-span-2">
          <DashboardCard icon={TrendingUp} title="Portal leads by month" index={8} periodLabel={trendLabel} href={list("/leads")}>
            {trendHasData ? (
              <TrendAreaChart
                data={data.monthly}
                series={[
                  { key: "leads", label: "Leads", color: "var(--chart-1)" },
                  { key: "converted", label: "Converted", color: "var(--chart-2)" },
                ]}
              />
            ) : (
              <EmptyChart />
            )}
          </DashboardCard>
        </div>

        <DashboardCard icon={CircleDot} title="Lead status" index={9} periodLabel={label} href={list("/leads")}>
          {sum(data.leadsByStatus) ? (
            <CategoryPieChart
              data={toCategory(data.leadsByStatus, "status")}
              onSelect={(status) => router.push(list("/leads", { status }))}
            />
          ) : (
            <EmptyChart />
          )}
        </DashboardCard>

        <DashboardCard icon={Users} title="Leads by sales person" index={10} periodLabel={label}>
          {data.salesPeople.length ? (
            <GroupedBarChart
              data={data.salesPeople}
              categoryKey="name"
              series={[
                { key: "leads", label: "Leads", color: "var(--chart-1)" },
                { key: "converted", label: "Converted", color: "var(--chart-2)" },
              ]}
            />
          ) : (
            <EmptyChart>No assigned leads in this period.</EmptyChart>
          )}
        </DashboardCard>

        <DashboardCard icon={PieChart} title="Deal outcome" index={11} periodLabel={label} href={list("/deals")}>
          {sum(data.dealOutcomes) ? <CategoryPieChart data={toCategory(data.dealOutcomes, "outcome")} /> : <EmptyChart />}
        </DashboardCard>

        <DashboardCard icon={Activity} title="Interactions by type" index={12} periodLabel={label}>
          {sum(data.interactionsByType) ? (
            <CategoryPieChart data={toCategory(data.interactionsByType, "type")} />
          ) : (
            <EmptyChart />
          )}
        </DashboardCard>

        <DashboardCard icon={BarChart3} title="Sub-deals by sales stage" index={13} periodLabel={label} href={list("/sub-deals")}>
          {sum(data.subDealsByStage) ? (
            <CategoryBarChart data={toCategory(data.subDealsByStage, "stage")} />
          ) : (
            <EmptyChart />
          )}
        </DashboardCard>

        <DashboardCard icon={Layers} title="Sub-deals by service" index={14} periodLabel={label} href={list("/sub-deals")}>
          {data.subDealsByService.length ? (
            <CategoryBarChart
              data={data.subDealsByService.map((s) => ({ key: s.service, label: s.service, count: s.count }))}
            />
          ) : (
            <EmptyChart />
          )}
        </DashboardCard>
      </div>
    </div>
  );
}
