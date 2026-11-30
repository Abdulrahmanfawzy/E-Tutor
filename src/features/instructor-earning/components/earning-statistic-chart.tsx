"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

import DashboardCard from "@/features/instructor-dashboard/components/dashboard-card";
import PeriodSelect from "@/features/instructor-dashboard/components/period-select";

import { useTranslations } from "next-intl";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { getEarningsStatistics } from "@/features/instructor-earning/api/get-earnings-statistics";
import type { EarningPeriod } from "@/features/instructor-earning/types/earning.types";

const chartConfig = {
  statistics: {
    label: "Revenue",
    color: "var(--color-green-400)",
  },
} satisfies ChartConfig;

export default function EarningStatisticChart() {
  const t = useTranslations("instructorEarning.statistic");

  const [period, setPeriod] = useState<EarningPeriod>("month");

  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["instructor-earnings-statistics", period],
    queryFn: () => getEarningsStatistics(period),
  });

  const chartData =
    response?.data.series.map((item) => ({
      date: item.label,
      statistics: item.value,
    })) ?? [];

  return (
    <DashboardCard
      title={t("title")}
      action={
        <PeriodSelect
          options={[
            { label: t("week"), value: "week" },
            { label: t("month"), value: "month" },
            { label: t("year"), value: "year" },
          ]}
          defaultValue="month"
          onChange={(value) => setPeriod(value as EarningPeriod)}
        />
      }
    >
      {isLoading ? (
        <div className="flex h-56 items-center justify-center">
          Loading...
        </div>
      ) : isError ? (
        <div className="flex h-56 items-center justify-center">
          <button onClick={() => refetch()}>
            Retry
          </button>
        </div>
      ) : (
        <>
          <p className="mb-4 text-xl font-semibold">
            {response?.data.total.toLocaleString()}
          </p>

          <ChartContainer config={chartConfig} className="h-56 w-full">
            <AreaChart data={chartData}>
              <CartesianGrid vertical={false} />

              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />

              <YAxis
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value / 1000}k`}
              />

              <ChartTooltip content={<ChartTooltipContent />} />

              <Area
                dataKey="statistics"
                type="monotone"
                stroke="var(--color-statistics)"
                fill="var(--color-statistics)"
                fillOpacity={0.05}
              />
            </AreaChart>
          </ChartContainer>
        </>
      )}
    </DashboardCard>
  );
}