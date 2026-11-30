
import type { EarningsSummaryResponse } from "../types/earning.types";

export async function getEarningsSummary(): Promise<EarningsSummaryResponse> {
  const response = await fetch("/api/instructor/earnings");

  const data: EarningsSummaryResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch earnings summary");
  }

  return data;
}
