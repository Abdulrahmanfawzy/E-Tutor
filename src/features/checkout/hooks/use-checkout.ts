"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cartQueryKey } from "@/features/shopping-cart/hooks/use-cart";
import { useRolePermissions } from "@/lib/permissions/client";
import { paymentMethodsQueryKey } from "./use-payment-methods";
import {
    getCheckoutSummaryAction,
    payForCheckoutAction,
} from "../actions/checkout.action";
import type {
    CheckoutPayload,
    CheckoutQuery,
    CheckoutResult,
    CheckoutSummaryData,
} from "../types/checkout.types";

export const checkoutSummaryQueryKey = (params: CheckoutQuery) =>
    [
        "checkout-summary",
        params.courseId ?? null,
        params.couponCode ?? null,
        params.gift ?? false,
    ] as const;

/** Shared by the live query and the coupon's explicit prefetch. */
export function checkoutSummaryFetchOptions(params: CheckoutQuery) {
    return {
        queryKey: checkoutSummaryQueryKey(params),
        queryFn: () => getCheckoutSummaryAction(params),
        staleTime: 15_000,
    };
}

/** Loads the summary for the cart or a single "Buy Now" course. */
export function useCheckoutSummary(params: CheckoutQuery) {
    const { canCheckout } = useRolePermissions();

    return useQuery<CheckoutSummaryData, Error>({
        ...checkoutSummaryFetchOptions(params),
        enabled: canCheckout,
        // A coupon change creates a new key; keep the current total visible
        // while the new summary loads instead of replacing the whole form.
        placeholderData: (_previousData, previousQuery) =>
            previousQuery?.state.data,
    });
}

/** Pays for the order and refreshes the cart cache afterwards. */
export function useCheckout(onPaid?: (result: CheckoutResult) => void) {
    const queryClient = useQueryClient();

    return useMutation<CheckoutResult, Error, CheckoutPayload>({
        mutationFn: payForCheckoutAction,
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: cartQueryKey });
            queryClient.invalidateQueries({ queryKey: paymentMethodsQueryKey });
            onPaid?.(result);
        },
    });
}
