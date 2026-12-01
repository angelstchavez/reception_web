"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";

import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { HourlyPoint } from "../types";

const config = {
  entries: { label: "Entradas", color: "var(--chart-entry)" },
  exits: { label: "Salidas", color: "var(--chart-exit)" },
} satisfies ChartConfig;

const hh = (h: number | string) => `${String(h).padStart(2, "0")}`;

export function HourlyFlowChart({
  data,
  busiest,
}: {
  data: HourlyPoint[];
  busiest?: { hour: number } | number | null;
}) {
  const busiestHour =
    busiest === null || busiest === undefined
      ? null
      : typeof busiest === "number"
        ? busiest
        : busiest.hour;

  return (
    <ChartContainer config={config} className="h-64 w-full">
      <BarChart data={data} margin={{ left: 0, right: 0, top: 8 }} barGap={2}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis
          dataKey="hour"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(h: number) => `${hh(h)}h`}
          interval={2}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={32}
          allowDecimals={false}
        />
        <ChartTooltip
          cursor={{ fill: "var(--muted)", opacity: 0.5 }}
          content={
            <ChartTooltipContent
              labelFormatter={(h) => `${hh(h as number)}:00`}
            />
          }
        />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar
          dataKey="entries"
          fill="var(--color-entries)"
          radius={[4, 4, 0, 0]}
          maxBarSize={18}
          isAnimationActive={false}
        />
        <Bar
          dataKey="exits"
          fill="var(--color-exits)"
          radius={[4, 4, 0, 0]}
          maxBarSize={18}
          isAnimationActive={false}
        />
        {busiestHour !== null ? (
          <ReferenceLine
            x={busiestHour}
            stroke="var(--muted-foreground)"
            strokeDasharray="4 4"
            strokeOpacity={0.6}
          />
        ) : null}
      </BarChart>
    </ChartContainer>
  );
}
