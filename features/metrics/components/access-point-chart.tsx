"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

import type { AccessPointSlice } from "../types";

const config = {
  count: { label: "Accesos", color: "var(--chart-2)" },
} satisfies ChartConfig;

const ROW_HEIGHT = 40;
const MIN_HEIGHT = 200;

function truncate(s: string, max = 20) {
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

export function AccessPointChart({ data }: { data: AccessPointSlice[] }) {
  const height = Math.max(MIN_HEIGHT, data.length * ROW_HEIGHT + 40);

  return (
    <ChartContainer config={config} className="w-full" style={{ height }}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ left: 8, right: 16, top: 8 }}
      >
        <CartesianGrid horizontal={false} strokeDasharray="3 3" />
        <XAxis
          type="number"
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          tickLine={false}
          axisLine={false}
          width={140}
          tickFormatter={(v: string) => truncate(String(v))}
        />
        <ChartTooltip
          cursor={{ fill: "var(--muted)", opacity: 0.5 }}
          content={<ChartTooltipContent />}
        />
        <Bar
          dataKey="count"
          fill="var(--color-count)"
          radius={[0, 4, 4, 0]}
          maxBarSize={22}
          isAnimationActive={false}
        />
      </BarChart>
    </ChartContainer>
  );
}
