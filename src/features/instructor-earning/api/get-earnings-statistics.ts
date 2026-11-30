import type {
  EarningPeriod,
  EarningsStatisticsResponse,
} from "../types/earning.types";

export async function getEarningsStatistics(
  period: EarningPeriod
): Promise<EarningsStatisticsResponse> {
  const response = await fetch(
    `/api/instructor/earnings/statistics?period=${period}`
  );

  const data: EarningsStatisticsResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch earnings statistics");
  }

  return data;
}