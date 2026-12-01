"use client";

import { Cell, Pie, PieChart } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { ROLE_LABEL } from "@/lib/constants/roles";
import type { Role } from "@/types";

import type { RolePoint } from "../types";

const ROLE_COLOR: Record<Role, string> = {
  admin: "var(--chart-1)",
  guard: "var(--chart-2)",
  coordinador: "var(--chart-3)",
  professor: "var(--chart-4)",
  student: "var(--chart-5)",
  visitor: "var(--chart-6)",
};

export function RoleDistributionChart({ data }: { data: RolePoint[] }) {
  const total = data.reduce((acc, p) => acc + p.count, 0);
  const config = Object.fromEntries(
    data.map((p) => [
      p.role,
      {
        label: ROLE_LABEL[p.role] ?? p.role,
        color: ROLE_COLOR[p.role] ?? "var(--chart-neutral)",
      },
    ]),
  ) as ChartConfig;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="relative mx-auto w-full max-w-56 shrink-0">
        <ChartContainer config={config} className="h-56 w-full">
          <PieChart>
            <ChartTooltip
              content={<ChartTooltipContent nameKey="role" hideLabel />}
            />
            <Pie
              data={data}
              dataKey="count"
              nameKey="role"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              stroke="none"
              isAnimationActive={false}
            >
              {data.map((p) => (
                <Cell
                  key={p.role}
                  fill={ROLE_COLOR[p.role] ?? "var(--chart-neutral)"}
                />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tabular-nums">{total}</span>
          <span className="text-xs text-muted-foreground">personas ahora</span>
        </div>
      </div>

      <ul className="flex-1 space-y-2 text-sm">
        {data.map((p) => {
          const pct = total > 0 ? (p.count / total) * 100 : 0;
          return (
            <li key={p.role} className="flex items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: ROLE_COLOR[p.role] ?? "var(--chart-neutral)",
                }}
                aria-hidden
              />
              <span className="flex-1 truncate">
                {ROLE_LABEL[p.role] ?? p.role}
              </span>
              <span className="tabular-nums text-muted-foreground">
                {p.count} · {pct.toFixed(0)}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
