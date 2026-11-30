
"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import DashboardCard from "./dashboard-card";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getRevenue } from "../api/revenue-chart-api";
import PeriodSelect from "./period-select";
import LoadingSkeleton from "@/components/common/loading-skeleton";
import ErrorState from "@/components/common/error-state";
import { useTranslations } from "next-intl";

type RevenueChartProps = {
  chartData?: {
    key: string;
    label: string;
    value: number;
  }[];
};

export default function RevenueChart({ chartData }: RevenueChartProps) {
  const t = useTranslations("instructorDashboard");
  const [period, setPeriod] = useState("month");

  const chartConfig = {
    value: {
      label: t("revenue"),
      color: "var(--color-purple-400)",
    },
  } satisfies ChartConfig;

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["revenue", period],
    queryFn: () => getRevenue(period),
    enabled: !chartData,
  });

  if (!chartData && isLoading) return <LoadingSkeleton />;
  if (error) return <ErrorState onRetry={refetch} />;

  const series = chartData ?? data?.data.series ?? [];

  return (
    <DashboardCard
      title={t("revenue")}
      action={
        !chartData ? (
          <PeriodSelect
            options={[
              { label: t("week"), value: "week" },
              { label: t("month"), value: "month" },
              { label: t("year"), value: "year" },
            ]}
            defaultValue="month"
            onChange={setPeriod}
          />
        ) : undefined
      }
    >
      <ChartContainer config={chartConfig} className="h-56 w-full">
        <AreaChart data={series}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            interval={9}
          />
          <YAxis tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Area
            dataKey="value"
            type="monotone"
            stroke="var(--color-value)"
            fill="var(--color-value)"
            fillOpacity={0.05}
          />
        </AreaChart>
      </ChartContainer>
    </DashboardCard>
  );
}
