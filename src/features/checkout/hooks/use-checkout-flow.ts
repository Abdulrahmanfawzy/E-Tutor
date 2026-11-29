"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useRolePermissions } from "@/lib/permissions/client";

import type {
    CheckoutFieldErrors,
    CheckoutQuery,
    CheckoutResult,
    CheckoutSummaryData,
    PaymentSelection,
} from "../types/checkout.types";
import {
    buildCheckoutPayload,
    getEffectivePayment,
    validateCouponCode,
    validatePayment,
} from "../utils/checkout-validation";
import {
    checkoutSummaryFetchOptions,
    useCheckout,
    useCheckoutSummary,
} from "./use-checkout";
import { usePaymentMethods } from "./use-payment-methods";

interface UseCheckoutFlowInput extends CheckoutQuery {
    onSuccess?: (result: CheckoutResult) => void;
}

const initialPayment: PaymentSelection = {
    method: "saved_card",
    savedCardId: null,
    cardToken: "",
    holderName: "",
    expiry: "",
    cvc: "",
    rememberCard: false,
    paypalEmail: "",
};

/** Owns the form state and validation shared by the checkout page and drawer. */
export function useCheckoutFlow({
    courseId,
    couponCode,
    gift = false,
    onSuccess,
}: UseCheckoutFlowInput) {
    const t = useTranslations("Checkout");
    const queryClient = useQueryClient();
    const { status: authStatus, role, isAdmin } = useRolePermissions();

    const [couponInput, setCouponInput] = useState(couponCode ?? "");
    const [appliedCoupon, setAppliedCoupon] = useState(couponCode ?? "");
    const [payment, setPayment] = useState<PaymentSelection>(initialPayment);
    const [errors, setErrors] = useState<CheckoutFieldErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    // Local to Apply; background summary refetches must not spin this button.
    const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

    const params = useMemo<CheckoutQuery>(
        () => ({
            courseId,
            couponCode: appliedCoupon || undefined,
            gift,
        }),
        [courseId, appliedCoupon, gift],
    );

    const summary = useCheckoutSummary(params);
    const paymentMethods = usePaymentMethods();
    const checkout = useCheckout(onSuccess);

    // The dedicated endpoint is the source of truth; the summary's embedded
    // cards are kept only as a fallback while it loads or if it is unavailable.
    const savedCards =
        paymentMethods.data ?? summary.data?.saved_cards ?? [];

    const applyCoupon = async () => {
        const code = couponInput.trim();
        const validation = validateCouponCode(code);

        if (validation.coupon) {
            setErrors((previous) => ({ ...previous, ...validation }));
            return;
        }

        if (code === appliedCoupon) return;

        setErrors((previous) => ({ ...previous, coupon: undefined }));
        setFormError(null);
        setIsApplyingCoupon(true);

        try {
            // Prefetch the new summary so switching the query key does not
            // trigger a second fetch or a generic loading state.
            await queryClient.fetchQuery<CheckoutSummaryData, Error>(
                checkoutSummaryFetchOptions({
                    courseId,
                    couponCode: code || undefined,
                    gift,
                }),
            );
            setAppliedCoupon(code);
        } catch (error) {
            const message =
                error instanceof Error ? error.message : t("loadError");
            setFormError(message);
            toast.error(message);
        } finally {
            setIsApplyingCoupon(false);
        }
    };

    const clearCoupon = () => {
        setCouponInput("");
        setIsApplyingCoupon(false);
        setAppliedCoupon("");
        setErrors((previous) => ({ ...previous, coupon: undefined }));
        setFormError(null);
    };

    const updatePayment = (value: PaymentSelection) => {
        setPayment(value);
        setErrors((previous) => ({
            ...previous,
            savedCard: undefined,
            cardToken: undefined,
            holderName: undefined,
            paypalEmail: undefined,
        }));
        setFormError(null);
    };

    const submit = () => {
        const data = summary.data;
        if (!data) return;

        const code = couponInput.trim();
        const validation: CheckoutFieldErrors = {
            ...validateCouponCode(code),
            ...validatePayment(payment, savedCards, data.requires_payment),
        };

        if (Object.keys(validation).length > 0) {
            setErrors(validation);
            setFormError(null);
            toast.error(t("fixErrors"));
            return;
        }

        setErrors({});
        setFormError(null);

        checkout.mutate(
            buildCheckoutPayload({
                courseId,
                couponCode: code,
                payment,
                data: { ...data, saved_cards: savedCards },
            }),
            {
                onError: (error) => {
                    setFormError(error.message);
                    toast.error(error.message);
                },
            },
        );
    };

    return {
        authStatus,
        role,
        isAdmin,
        ...summary,
        savedCards,
        couponInput,
        setCouponInput,
        appliedCoupon,
        payment: getEffectivePayment(payment, savedCards),
        errors,
        formError,
        isApplyingCoupon,
        isPaying: checkout.isPending,
        applyCoupon,
        clearCoupon,
        updatePayment,
        submit,
    };
}
