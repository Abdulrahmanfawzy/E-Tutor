"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useRolePermissions } from "@/lib/permissions/client";

import type {
    CheckoutFieldErrors,
    CheckoutQuery,
    CheckoutResult,
    PaymentSelection,
} from "../types/checkout.types";
import {
    buildCheckoutPayload,
    getEffectivePayment,
    validateCouponCode,
    validatePayment,
} from "../utils/checkout-validation";
import { useCheckout, useCheckoutSummary } from "./use-checkout";

interface UseCheckoutFlowInput extends CheckoutQuery {
    onSuccess?: (result: CheckoutResult) => void;
}

const initialPayment: PaymentSelection = {
    method: "saved_card",
    savedCardId: null,
    cardToken: "",
    holderName: "",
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
    const { status: authStatus, role, isAdmin } = useRolePermissions();

    const [couponInput, setCouponInput] = useState(couponCode ?? "");
    const [appliedCoupon, setAppliedCoupon] = useState(couponCode ?? "");
    const [payment, setPayment] = useState<PaymentSelection>(initialPayment);
    const [errors, setErrors] = useState<CheckoutFieldErrors>({});
    const [formError, setFormError] = useState<string | null>(null);

    const params = useMemo<CheckoutQuery>(
        () => ({
            courseId,
            couponCode: appliedCoupon || undefined,
            gift,
        }),
        [courseId, appliedCoupon, gift],
    );

    const summary = useCheckoutSummary(params);
    const checkout = useCheckout(onSuccess);

    const applyCoupon = () => {
        const code = couponInput.trim();
        const validation = validateCouponCode(code);

        if (validation.coupon) {
            setErrors((previous) => ({ ...previous, ...validation }));
            return;
        }

        setErrors((previous) => ({ ...previous, coupon: undefined }));
        setFormError(null);
        setAppliedCoupon(code);
    };

    const clearCoupon = () => {
        setCouponInput("");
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
            ...validatePayment(payment, data.saved_cards, data.requires_payment),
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
            buildCheckoutPayload({ courseId, couponCode: code, payment, data }),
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
        couponInput,
        setCouponInput,
        appliedCoupon,
        payment: getEffectivePayment(payment, summary.data?.saved_cards ?? []),
        errors,
        formError,
        isPaying: checkout.isPending,
        applyCoupon,
        clearCoupon,
        updatePayment,
        submit,
    };
}
