
import type { Withdrawal } from "../types/earning.types";

interface CancelWithdrawalResponse {
  success: boolean;
  message: string;
  data: Withdrawal;
}

export async function cancelWithdrawal(
  withdrawalId: number
): Promise<CancelWithdrawalResponse> {
  const response = await fetch(
    `/api/instructor/withdrawals/${withdrawalId}/cancel`,
    {
      method: "POST",
    }
  );

  const data: CancelWithdrawalResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Failed to cancel withdrawal");
  }

  return data;
}