
import type { AddPayoutMethodResponse } from "../types/earning.types";

export async function setDefaultPayoutMethod(
  id: number
): Promise<AddPayoutMethodResponse> {
  const response = await fetch(
    `/api/instructor/payout-methods/${id}/default`,
    {
      method: "PUT",
      headers: {
        Accept: "application/json",
      },
    }
  );

  const data: AddPayoutMethodResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Failed to set default payout method");
  }

  return data;
}
