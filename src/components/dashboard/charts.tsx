"use client";

import type { ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// The dashboard's chart kit. Promoted here at the third consumer — five charts
// now share the tooltip and the axis styling, where the line chart originally
// carried its own copy.
//
// ⚠️ Every colour is a CSS-variable reference, never a literal. --chart-1..5 are
// ordered in globals.css so CONSECUTIVE entries are far apart in hue.

export const AXIS_TICK = { fill: "var(--muted-foreground)", fontSize: 11 };
export const AXIS_LINE = { stroke: "var(--border)" };
export const BAR_LABEL = { fill: "var(--muted-foreground)", fontSize: 11 };

const monthFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  year: "2-digit",
});

// "2026-08" -> "Aug'26", matching the app's other compact date labels.
export function monthLabel(month: string) {
  const [year, m] = month.split("-").map(Number);
  if (!year || !m) return month;
  return monthFormatter.format(new Date(year, m - 1, 1)).replace(" ", "'");
}

export type TooltipItem = { dataKey?: string | number; value?: number | string };

export type TooltipSeries = { key: string; label: string; color: string };

// Recharts clones `content` with its own render props, so these are optional.
// Styled off our tokens rather than recharts' default, which knows none of them.
export function ChartTooltip({
  active,
  payload,
  label,
  series,
  labelFormatter,
  valueFormatter,
}: {
  active?: boolean;
  payload?: TooltipItem[];
  label?: string | number;
  series: TooltipSeries[];
  labelFormatter?: (label: string) => string;
  valueFormatter?: (value: number) => string;
}) {
  if (!active || !payload?.length) return null;

  const heading = labelFormatter ? labelFormatter(String(label)) : String(label);

  return (
    <div className="rounded-md border bg-popover px-2.5 py-2 text-xs shadow-md">
      <p className="mb-1 font-medium">{heading}</p>
      <ul className="space-y-0.5">
        {series.map((entry) => {
          const item = payload.find((p) => p.dataKey === entry.key);
          const value = Number(item?.value ?? 0);
          return (
            <li key={entry.key} className="flex items-center gap-1.5">
              <span
                className="size-2 shrink-0 rounded-xs"
                style={{ background: entry.color }}
              />
              <span className="text-muted-foreground">{entry.label}</span>
              <span className="ml-auto pl-3 font-medium tabular-nums">
                {valueFormatter ? valueFormatter(value) : value}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// The swatch legend, so it matches the tooltip and needs no recharts overrides.
export function ChartLegend({ series }: { series: TooltipSeries[] }) {
  return (
    <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
      {series.map((entry) => (
        <span key={entry.key} className="flex items-center gap-1.5 text-xs">
          <span
            className="size-2 rounded-xs"
            style={{ background: entry.color }}
          />
          {entry.label}
        </span>
      ))}
    </div>
  );
}

// --- Vertical bars over months ---
// Backs BOTH Deals Won and Deal Revenue — same shape, different formatter.

export function MonthlyBarChart({
  data,
  dataKey,
  label,
  color = "var(--chart-1)",
  valueFormatter,
  height = 260,
}: {
  data: Record<string, unknown>[];
  dataKey: string;
  label: string;
  color?: string;
  valueFormatter?: (value: number) => string;
  height?: number;
}) {
  const series = [{ key: dataKey, label, color }];

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 8, bottom: 4, left: -8 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="month"
            tickFormatter={monthLabel}
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={AXIS_LINE}
          />
          <YAxis
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            tickFormatter={valueFormatter}
            width={valueFormatter ? 64 : 40}
          />
          <Tooltip
            cursor={{ fill: "var(--row-hover)" }}
            content={
              <ChartTooltip
                series={series}
                labelFormatter={monthLabel}
                valueFormatter={valueFormatter}
              />
            }
          />
          <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// --- Horizontal bars over a category ---
// Backs BOTH Deal Status and Deal Stage.

export type CategoryDatum = { key: string; label: string; count: number };

export function CategoryBarChart({
  data,
  height = 260,
}: {
  data: CategoryDatum[];
  height?: number;
}) {
  const total = data.reduce((sum, row) => sum + row.count, 0);
  const series = [{ key: "count", label: "Count", color: "var(--chart-1)" }];

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 48, bottom: 0, left: 8 }}
        >
          {/* The count axis is HIDDEN, not removed — recharts still needs it to
              build the scale the bars are drawn against. The gridlines go with
              it: ruled lines with no scale to read them against are decoration,
              and the count is already on every bar's own label. */}
          <XAxis type="number" allowDecimals={false} hide />
          <YAxis
            type="category"
            dataKey="label"
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            width={130}
          />
          <Tooltip
            cursor={{ fill: "var(--row-hover)" }}
            content={<ChartTooltip series={series} />}
          />
          <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={28}>
            {/* A colour per category, so the bars are distinguishable at a glance
                rather than one block of the same fill. */}
            {data.map((row, i) => (
              <Cell key={row.key} fill={categoryColor(i)} />
            ))}
            {/* Separated by a dot: with the count axis hidden this label is the
                ONLY place the number appears, and "1 50%" reads as 150%. */}
            <LabelList
              dataKey="count"
              position="right"
              style={BAR_LABEL}
              formatter={(value) =>
                total > 0 ? `${value} · ${Math.round((Number(value) / total) * 100)}%` : String(value)
              }
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// --- One category as a share of the whole ---
// A pie answers "how is the total split", which is the question Deal status
// asks. It is the wrong shape for Deal stage: seven ordered pipeline steps read
// as a sequence, not as slices of one thing.

export function categoryColor(index: number) {
  return `var(--chart-${(index % 5) + 1})`;
}

function PieTooltip({
  active,
  payload,
  total,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number | string }[];
  total: number;
}) {
  const item = payload?.[0];
  if (!active || !item) return null;

  const value = Number(item.value ?? 0);
  return (
    <div className="rounded-md border bg-popover px-2.5 py-2 text-xs shadow-md">
      <p className="font-medium">{item.name}</p>
      <p className="text-muted-foreground tabular-nums">
        {value}
        {total > 0 && ` · ${Math.round((value / total) * 100)}%`}
      </p>
    </div>
  );
}

// A legend row: a button when the chart is clickable.
function LegendRow({ onClick, children }: { onClick?: () => void; children: ReactNode }) {
  return onClick ? (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-2 rounded-sm text-left hover:bg-card-row-hover">
      {children}
    </button>
  ) : (
    <div className="flex items-center gap-2">{children}</div>
  );
}

export function CategoryPieChart({
  data,
  height = 260,
  onSelect,
}: {
  data: CategoryDatum[];
  height?: number;
  // Makes slices and legend rows clickable.
  onSelect?: (key: string) => void;
}) {
  const total = data.reduce((sum, row) => sum + row.count, 0);
  // ⚠️ A zero-count slice has no arc to draw, so it cannot go in the pie — but it
  // MUST stay in the legend, or an enum value with no deals looks like an enum
  // value that does not exist. Same rule the bar chart follows by drawing it.
  const slices = data.filter((row) => row.count > 0);

  return (
    <div className="flex flex-wrap items-center justify-center gap-4" style={{ minHeight: height }}>
      <div className="h-50 w-50 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="count"
              nameKey="label"
              cx="50%"
              cy="50%"
              outerRadius={90}
              // A donut, so the eye compares arc length rather than trying to
              // judge the area of a wedge.
              innerRadius={52}
              paddingAngle={2}
              stroke="var(--card)"
              strokeWidth={2}
              onClick={onSelect ? (_entry: unknown, index: number) => slices[index] && onSelect(slices[index].key) : undefined}
              className={onSelect ? "cursor-pointer" : undefined}
            >
              {slices.map((row) => (
                <Cell
                  key={row.key}
                  fill={categoryColor(data.findIndex((d) => d.key === row.key))}
                />
              ))}
            </Pie>
            <Tooltip content={<PieTooltip total={total} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="min-w-40 space-y-1.5 text-xs">
        {data.map((row, i) => (
          <li key={row.key}>
            <LegendRow
              onClick={onSelect ? () => onSelect(row.key) : undefined}
            >
              <span
                className="size-2.5 shrink-0 rounded-[3px]"
                style={{ background: categoryColor(i) }}
              />
              <span className="min-w-0 flex-1 truncate">{row.label}</span>
              <span className="shrink-0 font-medium tabular-nums">
                {row.count}
                {total > 0 && (
                  <span className="ml-1.5 font-normal text-muted-foreground">
                    {Math.round((row.count / total) * 100)}%
                  </span>
                )}
              </span>
            </LegendRow>
          </li>
        ))}
      </ul>
    </div>
  );
}

// --- Multi-series trend over months ---
// Two quantities that move together (raised vs converted) read better as filled
// areas than as paired bars: the gap between the bands IS the story, where two
// bars per month make the eye compare heights across a gutter.

export function TrendAreaChart({
  data,
  series,
  height = 260,
}: {
  data: Record<string, unknown>[];
  series: TooltipSeries[];
  height?: number;
}) {
  // Gradient ids must be unique per series or the second area reuses the first
  // one's fill.
  const gradientId = (key: string) => `trend-fill-${key}`;

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: -12 }}>
          <defs>
            {series.map((entry) => (
              <linearGradient
                key={entry.key}
                id={gradientId(entry.key)}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                {/* stopColor takes the CSS variable directly, so the gradient
                    still hardcodes no colour and re-themes with the rest. */}
                <stop offset="0%" stopColor={entry.color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={entry.color} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>

          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="month"
            tickFormatter={monthLabel}
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={AXIS_LINE}
          />
          <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip
            cursor={{ stroke: "var(--border)" }}
            content={<ChartTooltip series={series} labelFormatter={monthLabel} />}
          />
          {series.map((entry) => (
            <Area
              key={entry.key}
              type="monotone"
              dataKey={entry.key}
              stroke={entry.color}
              strokeWidth={2}
              fill={`url(#${gradientId(entry.key)})`}
              // The smaller series is drawn over the larger, so a converted band
              // sitting inside a created band stays visible.
              activeDot={{ r: 4 }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// --- Two bars per category ---
// Backs Deal source: how much each channel produced, against how much converted.

export function GroupedBarChart({
  data,
  series,
  categoryKey = "label",
  height = 280,
  valueFormatter,
}: {
  data: Record<string, unknown>[];
  series: TooltipSeries[];
  categoryKey?: string;
  height?: number;
  // Formats the value axis and tooltip (e.g. ₹ amounts); counts need none.
  valueFormatter?: (value: number) => string;
}) {
  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {/* ⚠️ The bottom margin is deep because the ticks are angled — eight
            source names will not fit horizontally in a half-width card. */}
        <BarChart data={data} margin={{ top: 16, right: 8, bottom: 44, left: -8 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey={categoryKey}
            tick={{ ...AXIS_TICK, textAnchor: "end" }}
            tickLine={false}
            axisLine={AXIS_LINE}
            angle={-35}
            interval={0}
            height={44}
          />
          <YAxis
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            tickFormatter={valueFormatter}
            width={valueFormatter ? 64 : 40}
          />
          <Tooltip
            cursor={{ fill: "var(--row-hover)" }}
            content={<ChartTooltip series={series} valueFormatter={valueFormatter} />}
          />
          {series.map((entry) => (
            <Bar
              key={entry.key}
              dataKey={entry.key}
              fill={entry.color}
              radius={[3, 3, 0, 0]}
              maxBarSize={22}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// --- A running total against its pace line ---
// Backs the pod dashboard's GP trend: cumulative booked GP per week, with the
// pro-rata target drawn dashed so "ahead of pace" reads as the solid line above.

const dayFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

// "2026-10-05" -> "5 Oct".
export function dayLabel(day: string) {
  const d = new Date(`${day}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? day : dayFormatter.format(d);
}

export function PaceLineChart({
  data,
  valueKey,
  paceKey,
  xKey,
  valueLabel,
  paceLabel = "Pace",
  valueFormatter,
  height = 240,
}: {
  data: Record<string, unknown>[];
  valueKey: string;
  paceKey: string;
  xKey: string;
  valueLabel: string;
  paceLabel?: string;
  valueFormatter?: (value: number) => string;
  height?: number;
}) {
  const series = [
    { key: valueKey, label: valueLabel, color: "var(--chart-1)" },
    { key: paceKey, label: paceLabel, color: "var(--muted-foreground)" },
  ];
  return (
    <div className="w-full">
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 8, right: 8, bottom: 4, left: -8 }}
          >
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey={xKey}
              tickFormatter={dayLabel}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={AXIS_LINE}
              minTickGap={16}
            />
            <YAxis
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              tickFormatter={valueFormatter}
              width={valueFormatter ? 64 : 40}
            />
            <Tooltip
              cursor={{ stroke: "var(--border)" }}
              content={
                <ChartTooltip
                  series={series}
                  labelFormatter={(l) => `Week of ${dayLabel(l)}`}
                  valueFormatter={valueFormatter}
                />
              }
            />
            <Line
              type="monotone"
              dataKey={valueKey}
              stroke="var(--chart-1)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
            <Line
              type="linear"
              dataKey={paceKey}
              stroke="var(--muted-foreground)"
              strokeWidth={1.5}
              strokeDasharray="5 4"
              dot={false}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      {/* Outside the fixed-height box, so the legend is never clipped. */}
      <ChartLegend series={series} />
    </div>
  );
}
