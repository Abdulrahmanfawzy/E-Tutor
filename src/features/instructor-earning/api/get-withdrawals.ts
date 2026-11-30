import type {
  GetWithdrawalsParams,
  WithdrawalsResponse,
} from "../types/earning.types";

export async function getWithdrawals(
  params: GetWithdrawalsParams = {}
): Promise<WithdrawalsResponse> {
  const searchParams = new URLSearchParams();

  if (params.status) {
    searchParams.set("status", params.status);
  }

  searchParams.set("per_page", String(params.per_page ?? 10));

  if (params.page) {
    searchParams.set("page", String(params.page));
  }

  const response = await fetch(
    `/api/instructor/withdrawals?${searchParams.toString()}`
  );

  const data: WithdrawalsResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Failed to retrieve withdrawals");
  }

  return data;
}