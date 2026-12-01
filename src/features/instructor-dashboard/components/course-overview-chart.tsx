
"use client";

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import DashboardCard from "./dashboard-card";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCourseOverview } from "../api/course-overview-api";
import PeriodSelect from "./period-select";
import type { Overview } from "@/features/instructor-courses/types/course-analytics";
import LoadingSkeleton from "@/components/common/loading-skeleton";
import ErrorState from "@/components/common/error-state";
import { useTranslations } from "next-intl";

type CourseOverviewChartProps = {
  chartData?: Overview;
};

export default function CourseOverviewChart({
  chartData,
}: CourseOverviewChartProps) {
  const t = useTranslations("instructorDashboard");
  const [period, setPeriod] = useState("month");

  const chartConfig = {
    comments: {
      label: t("comments"),
      color: "var(--color-purple-400)",
    },
    sales: {
      label: t("sales"),
      color: "var(--color-orange-400)",
    },
  } satisfies ChartConfig;

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["course-overview", period],
    queryFn: () => getCourseOverview(period),
    enabled: !chartData,
  });

  const overview = chartData ?? data?.data;

  if (!chartData && isLoading) return <LoadingSkeleton />;
  if (!chartData && error) return <ErrorState onRetry={refetch} />;

  return (
    <DashboardCard
      title={t("courseOverview")}
      action={
        !chartData ? (
          <PeriodSelect
            defaultValue="month"
            onChange={setPeriod}
          />
        ) : undefined
      }
    >
      <ChartContainer config={chartConfig} className="h-64 w-full">
        <LineChart data={overview?.series ?? []}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} width={40} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line
            dataKey="comments"
            type="monotone"
            stroke="var(--color-comments)"
            strokeWidth={2}
            dot={false}
          />
          <Line
            dataKey="sales"
            type="monotone"
            stroke="var(--color-sales)"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ChartContainer>
    </DashboardCard>
  );
}
