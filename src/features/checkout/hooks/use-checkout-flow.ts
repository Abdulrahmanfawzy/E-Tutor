"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useRolePermissions } from "@/lib/permissions/client";
import type { CartApiCourse } from "@/features/shopping-cart/types/cart-api.types";

import type {
    CheckoutFieldErrors,
    CheckoutQuery,
    CheckoutRequestPayload,
    CheckoutResult,
    CheckoutSummaryData,
    GiftRecipientDetails,
    PaymentSelection,
} from "../types/checkout.types";
import {
    buildCheckoutPayload,
    buildGiftCheckoutPayload,
    emptyGiftRecipient,
    getEffectivePayment,
    validateCouponCode,
    validatePayment,
    validateRecipient,
} from "../utils/checkout-validation";
import {
    checkoutSummaryFetchOptions,
    useCheckout,
    useCheckoutSummary,
} from "./use-checkout";
import { usePaymentMethods } from "./use-payment-methods";

interface UseCheckoutFlowInput extends CheckoutQuery {
    /** Enables recipient validation for the dedicated gift course flow. */
    requireRecipient?: boolean;
    /** Lets the gift page render its full layout before the summary loads. */
    fallbackCourse?: CartApiCourse;
    onSuccess?: (result: CheckoutResult) => void;
}

function buildFallbackSummary(
    course?: CartApiCourse,
): CheckoutSummaryData | null {
    if (!course) return null;

    const discount = Math.max(course.price - course.current_price, 0);

    return {
        courses: [course],
        coupon: null,
        summary: {
            items_count: 1,
            original_total: course.price,
            subtotal: course.current_price,
            discount,
            tax_percent: 0,
            tax: 0,
            total: course.current_price,
            currency: "USD",
        },
        requires_payment: !course.is_free,
        saved_cards: [],
    };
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
    requireRecipient = false,
    fallbackCourse,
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
    const [recipient, setRecipient] =
        useState<GiftRecipientDetails>(emptyGiftRecipient);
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
    const checkout = useCheckout<CheckoutRequestPayload>(
        onSuccess,
        requireRecipient,
    );

    const fallbackSummary = useMemo(
        () => buildFallbackSummary(fallbackCourse),
        [fallbackCourse],
    );
    const data = summary.data ?? fallbackSummary;
    const isSummaryUnavailable = summary.isError && !summary.data;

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

    const updateRecipient = (value: GiftRecipientDetails) => {
        setRecipient(value);
        setErrors((previous) => ({
            ...previous,
            recipientName: undefined,
            recipientEmail: undefined,
            message: undefined,
        }));
        setFormError(null);
    };

    const submit = () => {
        if (!data) return;

        const code = couponInput.trim();
        const validation: CheckoutFieldErrors = {
            ...validateCouponCode(code),
            ...validatePayment(payment, savedCards, data.requires_payment),
            ...(requireRecipient ? validateRecipient(recipient) : {}),
        };

        if (Object.keys(validation).length > 0) {
            setErrors(validation);
            setFormError(null);
            toast.error(t("fixErrors"));
            return;
        }

        setErrors({});
        setFormError(null);

        const paymentPayload = buildCheckoutPayload({
            courseId,
            couponCode: code,
            payment,
            data: { ...data, saved_cards: savedCards },
        });
        const requestPayload = requireRecipient
            ? buildGiftCheckoutPayload(paymentPayload, recipient)
            : paymentPayload;

        checkout.mutate(requestPayload, {
            onError: (error) => {
                setFormError(error.message);
                toast.error(error.message);
            },
        });
    };

    return {
        authStatus,
        role,
        isAdmin,
        ...summary,
        data,
        isSummaryUnavailable,
        savedCards,
        couponInput,
        setCouponInput,
        appliedCoupon,
        payment: getEffectivePayment(payment, savedCards),
        recipient,
        errors,
        formError,
        isApplyingCoupon,
        isPaying: checkout.isPending,
        applyCoupon,
        clearCoupon,
        updatePayment,
        updateRecipient,
        submit,
    };
}
