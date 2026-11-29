"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useRolePermissions } from "@/lib/permissions/client";
import {
    createPaymentMethodAction,
    deletePaymentMethodAction,
    getStudentPaymentMethodsAction,
    setDefaultPaymentMethodAction,
} from "../actions/payment-methods.action";
import type { CreatePaymentMethodInput, SavedCard } from "../types/checkout.types";

export const paymentMethodsQueryKey = ["student-payment-methods"] as const;

function useInvalidatePaymentData() {
    const queryClient = useQueryClient();

    return () =>
        Promise.all([
            queryClient.invalidateQueries({ queryKey: paymentMethodsQueryKey }),
            queryClient.invalidateQueries({ queryKey: ["checkout-summary"] }),
        ]);
}

export function usePaymentMethods() {
    const { canCheckout } = useRolePermissions();

    return useQuery<SavedCard[], Error>({
        queryKey: paymentMethodsQueryKey,
        queryFn: getStudentPaymentMethodsAction,
        enabled: canCheckout,
        staleTime: 30_000,
    });
}

export function useCreatePaymentMethod() {
    const invalidate = useInvalidatePaymentData();

    return useMutation({
        mutationFn: (input: CreatePaymentMethodInput) =>
            createPaymentMethodAction(input),
        onSuccess: invalidate,
    });
}

export function useSetDefaultPaymentMethod() {
    const invalidate = useInvalidatePaymentData();

    return useMutation({
        mutationFn: (paymentMethodId: number) =>
            setDefaultPaymentMethodAction(paymentMethodId),
        onSuccess: invalidate,
    });
}

export function useDeletePaymentMethod() {
    const invalidate = useInvalidatePaymentData();

    return useMutation({
        mutationFn: (paymentMethodId: number) =>
            deletePaymentMethodAction(paymentMethodId),
        onSuccess: invalidate,
    });
}
