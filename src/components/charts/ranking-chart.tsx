"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { AlternativeScore } from "@/lib/ahp/aggregation";
import { useThemeStore } from "@/store/theme-store";

export function RankingChart({ scores }: { scores: AlternativeScore[] }) {
  const theme = useThemeStore((state) => state.getActiveTheme());
  const colors = theme.chartPalette.length > 0 ? theme.chartPalette : [
    "var(--app-chart-1)",
    "var(--app-chart-2)",
    "var(--app-chart-3)",
    "var(--app-chart-4)",
    "var(--app-chart-5)"
  ];

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={scores}>
        <CartesianGrid vertical={false} stroke="color-mix(in srgb, var(--app-border) 82%, transparent)" />
        <XAxis
          dataKey="alternativeName"
          tick={{ fill: "var(--app-muted-foreground)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tickFormatter={(value) => `${Math.round(value * 100)}%`}
          tick={{ fill: "var(--app-muted-foreground)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          formatter={(value: number) => `${(value * 100).toFixed(1)}%`}
          contentStyle={{
            borderRadius: "calc(var(--app-radius) * 0.95)",
            border: "1px solid color-mix(in srgb, var(--app-border) 90%, transparent)",
            backgroundColor: "color-mix(in srgb, var(--app-card) 96%, transparent)",
            color: "var(--app-card-foreground)"
          }}
        />
        <Bar dataKey="total" radius={[12, 12, 0, 0]}>
          {scores.map((score, index) => (
            <Cell key={score.alternativeId} fill={colors[index % colors.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
