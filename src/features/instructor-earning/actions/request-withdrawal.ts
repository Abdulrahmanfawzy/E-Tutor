
import type {
  RequestWithdrawalPayload,
  WithdrawalResponse,
} from "../types/earning.types";

export async function requestWithdrawal(
  payload: RequestWithdrawalPayload
): Promise<WithdrawalResponse> {
  const response = await fetch("/api/instructor/withdrawals", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data: WithdrawalResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Failed to request withdrawal");
  }

  return data;
}
