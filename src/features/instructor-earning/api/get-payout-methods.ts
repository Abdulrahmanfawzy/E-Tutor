import type { PayoutMethodsResponse } from "../types/earning.types";

export async function getPayoutMethods(): Promise<PayoutMethodsResponse> {
  const response = await fetch("/api/instructor/payout-methods");

  const data: PayoutMethodsResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch payout methods");
  }

  return data;
}