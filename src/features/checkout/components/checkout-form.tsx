"use client";

import { useId } from "react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { useTranslations } from "next-intl";

import RecipientForm from "@/features/gift-course/components/recipient-form";
import type { CartApiCourse } from "@/features/shopping-cart/types/cart-api.types";

import { useCheckoutFlow } from "../hooks/use-checkout-flow";
import type { CheckoutResult } from "../types/checkout.types";
import CheckoutSkeleton from "./checkout-skeleton";
import CheckoutSummaryCard from "./checkout-summary-card";
import PaymentMethods from "./payment-methods";

interface CheckoutFormProps {
    courseId?: number;
    couponCode?: string;
    gift?: boolean;
    /** Shows and validates recipient fields for the gift course route. */
    requireRecipient?: boolean;
    /** Keeps the layout visible if the summary request fails on the gift page. */
    fallbackCourse?: CartApiCourse;
    onSuccess: (result: CheckoutResult) => void;
    compact?: boolean;
}

export default function CheckoutForm({
    courseId,
    couponCode,
    gift = false,
    requireRecipient = false,
    fallbackCourse,
    onSuccess,
    compact = false,
}: CheckoutFormProps) {
    const t = useTranslations("Checkout");
    const giftT = useTranslations("giftCourse");
    const permissionsT = useTranslations("Permissions");
    const fieldId = useId().replace(/:/g, "");

    const {
        authStatus,
        isAdmin,
        data,
        isLoading,
        isError,
        isSummaryUnavailable,
        refetch,
        savedCards,
        couponInput,
        setCouponInput,
        appliedCoupon,
        payment,
        recipient,
        errors,
        formError,
        isApplyingCoupon,
        isPaying,
        applyCoupon,
        clearCoupon,
        updatePayment,
        updateRecipient,
        submit,
    } = useCheckoutFlow({
        courseId,
        couponCode,
        gift,
        requireRecipient,
        fallbackCourse,
        onSuccess,
    });

    if (isAdmin) {
        return (
            <div className="rounded-sm border border-gray-100 bg-white px-4 py-12 text-center">
                <p className="text-sm text-gray-600">
                    {permissionsT("adminCheckoutNotAllowed")}
                </p>
            </div>
        );
    }

    if (authStatus === "unauthenticated") {
        return (
            <div className="rounded-sm border border-gray-100 bg-white px-4 py-12 text-center">
                <p className="text-sm text-gray-600">
                    {t("signInRequired")}
                </p>

                <Link href="/login" className="mt-4 inline-block">
                    <Button className="h-10 rounded-sm bg-[#FF6636] px-6 text-sm text-white hover:bg-[#E85528]">
                        {t("signIn")}
                    </Button>
                </Link>
            </div>
        );
    }

    if (authStatus === "loading" || (isLoading && !data)) {
        return (
            <div aria-busy="true">
                <CheckoutSkeleton />
            </div>
        );
    }

    if (isError || !data) {
        return (
            <div
                role="alert"
                className="mx-auto w-full max-w-md rounded-sm border border-gray-100 bg-white px-5 py-8 text-center"
            >
                <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-[#FFF0EB] text-[#FF6636]">
                    <AlertCircle size={18} />
                </div>

                <h1 className="mt-3 text-sm font-semibold text-gray-900">
                    {requireRecipient
                        ? t("giftLoadErrorTitle")
                        : t("loadErrorTitle")}
                </h1>

                <p className="mt-1 text-xs leading-relaxed text-gray-500">
                    {requireRecipient ? t("giftLoadError") : t("loadError")}
                </p>

                <Button
                    type="button"
                    onClick={() => void refetch()}
                    className="mt-4 h-9 rounded-sm bg-[#FF6636] px-5 text-xs text-white hover:bg-[#E85528]"
                >
                    {t("retry")}
                </Button>
            </div>
        );
    }

    return (
        <form
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                submit();
            }}
            className={
                compact
                    ? "space-y-4"
                    : "grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]"
            }
        >
            <div className="space-y-4">
                {isSummaryUnavailable && (
                    <p
                        role="status"
                        className="rounded-sm border border-gray-100 bg-gray-50 px-3 py-2 text-xs leading-relaxed text-gray-600"
                    >
                        {t("summaryUnavailable")}
                    </p>
                )}

                {requireRecipient && (
                    <>
                        <h1 className="text-xl font-semibold text-gray-900">
                            {giftT("title")}
                        </h1>

                        <RecipientForm
                            value={recipient}
                            onChange={updateRecipient}
                            errors={errors}
                            disabled={isPaying}
                            idPrefix={fieldId}
                        />
                    </>
                )}

                {gift && !requireRecipient && (
                    <p className="rounded-sm bg-[#FFF0EB] px-3 py-2 text-xs text-[#FF6636]">
                        {t("giftNote")}
                    </p>
                )}

                {data.requires_payment && (
                    <PaymentMethods
                        savedCards={savedCards}
                        value={payment}
                        onChange={updatePayment}
                        errors={errors}
                        disabled={isPaying}
                        idPrefix={fieldId}
                    />
                )}
            </div>

            <div className={compact ? undefined : "sticky top-4"}>
                <CheckoutSummaryCard
                    data={data}
                    isPaying={isPaying}
                    error={formError}
                    couponInput={couponInput}
                    appliedCoupon={appliedCoupon}
                    couponError={errors.coupon}
                    isFetchingCoupon={isApplyingCoupon}
                    idPrefix={fieldId}
                    onCouponInputChange={setCouponInput}
                    onApplyCoupon={applyCoupon}
                    onClearCoupon={clearCoupon}
                />
            </div>
        </form>
    );
}
