
import type {
  AddPayoutMethodResponse,
  UpdatePayoutMethodPayload,
} from "../types/earning.types";

export async function updatePayoutMethod(
  id: number,
  payload: UpdatePayoutMethodPayload
): Promise<AddPayoutMethodResponse> {
  const response = await fetch(
    `/api/instructor/payout-methods/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  const data: AddPayoutMethodResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Failed to update payout method");
  }

  return data;
}
