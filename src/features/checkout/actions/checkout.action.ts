"use server";

import { requirePermission } from "@/lib/permissions/server";
import {
    getCheckoutSummary,
    payForCheckout,
    payForGiftCheckout,
} from "../api/checkout.api";
import type {
    CheckoutPayload,
    CheckoutQuery,
    CheckoutResult,
    CheckoutSummaryData,
    GiftCheckoutPayload,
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

/** The gift purchase is a separate backend endpoint with the same response. */
export async function payForGiftCheckoutAction(
    payload: GiftCheckoutPayload,
): Promise<CheckoutResult> {
    await requirePermission("giftCourse");
    return payForGiftCheckout(payload);
}
