
import type { AddPayoutMethodResponse } from "../types/earning.types";

export type AddPayoutMethodPayload =
  | {
      type: "card";
      holder_name: string;
      card_number: string;
      exp_month: number;
      exp_year: number;
      cvc: string;
    }
  | {
      type: "paypal";
      paypal_email: string;
      is_default?: boolean;
    };
export async function addPayoutMethod(
  payload: AddPayoutMethodPayload
): Promise<AddPayoutMethodResponse> {
  const response = await fetch("/api/instructor/payout-methods", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data: AddPayoutMethodResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Failed to add payout method");
  }

  return data;
}
