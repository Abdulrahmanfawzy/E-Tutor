"use server";

import { getCheckoutSummary, payForCheckout } from "../api/checkout.api";
import type {
    CheckoutPayload,
    CheckoutQuery,
    CheckoutResult,
    CheckoutSummaryData,
} from "../types/checkout.types";

export async function getCheckoutSummaryAction(
    params: CheckoutQuery,
): Promise<CheckoutSummaryData> {
    return getCheckoutSummary(params);
}

export async function payForCheckoutAction(
    payload: CheckoutPayload,
): Promise<CheckoutResult> {
    return payForCheckout(payload);
}
