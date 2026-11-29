"use server";

import { requirePermission } from "@/lib/permissions/server";
import { getCheckoutSummary, payForCheckout } from "../api/checkout.api";
import type {
    CheckoutPayload,
    CheckoutQuery,
    CheckoutResult,
    CheckoutSummaryData,
} from "../types/checkout.types";

/** Both checkout actions are reachable directly, so guard each one. */
export async function getCheckoutSummaryAction(
    params: CheckoutQuery,
): Promise<CheckoutSummaryData> {
    await requirePermission("checkout");
    return getCheckoutSummary(params);
}

export async function payForCheckoutAction(
    payload: CheckoutPayload,
): Promise<CheckoutResult> {
    await requirePermission("checkout");
    return payForCheckout(payload);
}
