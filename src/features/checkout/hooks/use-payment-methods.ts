"use client";

import { useQuery } from "@tanstack/react-query";

import { useRolePermissions } from "@/lib/permissions/client";
import { getStudentPaymentMethodsAction } from "../actions/payment-methods.action";
import type { SavedCard } from "../types/checkout.types";

export const paymentMethodsQueryKey = ["student-payment-methods"] as const;

export function usePaymentMethods() {
    const { canCheckout } = useRolePermissions();

    return useQuery<SavedCard[], Error>({
        queryKey: paymentMethodsQueryKey,
        queryFn: getStudentPaymentMethodsAction,
        enabled: canCheckout,
        staleTime: 30_000,
    });
}
