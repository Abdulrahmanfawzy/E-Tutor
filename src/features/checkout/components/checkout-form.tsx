"use client";

import { useId } from "react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { useCheckoutFlow } from "../hooks/use-checkout-flow";
import type { CheckoutResult } from "../types/checkout.types";
import CheckoutCourseRow from "./checkout-course-row";
import CheckoutSkeleton from "./checkout-skeleton";
import CheckoutSummaryCard from "./checkout-summary-card";
import PaymentMethods from "./payment-methods";

interface CheckoutFormProps {
    courseId?: number;
    couponCode?: string;
    gift?: boolean;
    onSuccess: (result: CheckoutResult) => void;
    compact?: boolean;
}

export default function CheckoutForm({
    courseId,
    couponCode,
    gift = false,
    onSuccess,
    compact = false,
}: CheckoutFormProps) {
    const t = useTranslations("Checkout");
    const permissionsT = useTranslations("Permissions");
    const fieldId = useId().replace(/:/g, "");

    const {
        authStatus,
        isAdmin,
        data,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
        couponInput,
        setCouponInput,
        appliedCoupon,
        payment,
        errors,
        formError,
        isPaying,
        applyCoupon,
        clearCoupon,
        updatePayment,
        submit,
    } = useCheckoutFlow({ courseId, couponCode, gift, onSuccess });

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

    if (authStatus === "loading" || isLoading) {
        return (
            <div aria-busy="true">
                <CheckoutSkeleton />
            </div>
        );
    }

    if (isError || !data) {
        return (
            <div className="space-y-4 rounded-sm border border-red-100 bg-red-50 p-5">
                <p className="text-sm text-red-600">
                    {error?.message ?? t("loadError")}
                </p>

                <div className="flex flex-wrap gap-2">
                    <div className="min-w-[160px] flex-1">
                        <Input
                            id={`${fieldId}-coupon`}
                            value={couponInput}
                            onChange={(event) =>
                                setCouponInput(event.target.value)
                            }
                            placeholder={t("couponPlaceholder")}
                            aria-invalid={Boolean(errors.coupon)}
                            className="h-9 rounded-sm border-gray-200 bg-white text-xs"
                        />

                        {errors.coupon && (
                            <p className="mt-1 text-[11px] text-red-500">
                                {t(errors.coupon)}
                            </p>
                        )}
                    </div>

                    <Button
                        onClick={applyCoupon}
                        disabled={isFetching}
                        className="h-9 rounded-sm bg-gray-900 px-4 text-xs text-white hover:bg-gray-700"
                    >
                        {isFetching ? (
                            <>
                                <Loader2 size={13} className="animate-spin" />
                                {t("applying")}
                            </>
                        ) : (
                            t("apply")
                        )}
                    </Button>

                    {couponInput && (
                        <Button
                            variant="outline"
                            onClick={clearCoupon}
                            className="h-9 rounded-sm px-3 text-xs"
                        >
                            {t("clear")}
                        </Button>
                    )}
                </div>

                <Button
                    variant="link"
                    onClick={() => void refetch()}
                    className="h-auto p-0 text-xs text-[#FF6636]"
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
                    : "grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]"
            }
        >
            <div className="space-y-4">
                {gift && (
                    <p className="rounded-sm bg-[#FFF0EB] px-3 py-2 text-xs text-[#FF6636]">
                        {t("giftNote")}
                    </p>
                )}

                <div className="overflow-hidden rounded-sm border border-gray-100 bg-white">
                    <h2 className="border-b border-gray-100 px-4 py-3 text-sm font-semibold text-gray-900">
                        {t("courses")} ({data.summary.items_count})
                    </h2>

                    {data.courses.length === 0 ? (
                        <p className="px-4 py-8 text-center text-xs text-gray-400">
                            {t("emptyOrder")}
                        </p>
                    ) : (
                        <div className={compact ? "max-h-64 overflow-y-auto" : undefined}>
                            {data.courses.map((course) => (
                                <CheckoutCourseRow
                                    key={course.id}
                                    course={course}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div className="space-y-3 rounded-sm border border-gray-100 bg-white p-4">
                    <h2 className="text-sm font-semibold text-gray-900">
                        {t("coupon")}
                    </h2>

                    <div className="flex flex-wrap gap-2">
                        <div className="min-w-[160px] flex-1">
                            <Input
                                id={`${fieldId}-coupon`}
                                value={couponInput}
                                onChange={(event) =>
                                    setCouponInput(event.target.value)
                                }
                                placeholder={t("couponPlaceholder")}
                                aria-invalid={Boolean(errors.coupon)}
                                aria-describedby={
                                    errors.coupon
                                        ? `${fieldId}-coupon-error`
                                        : undefined
                                }
                                className="h-9 rounded-sm border-gray-200 text-xs"
                            />

                            {errors.coupon && (
                                <p
                                    id={`${fieldId}-coupon-error`}
                                    className="mt-1 text-[11px] text-red-500"
                                >
                                    {t(errors.coupon)}
                                </p>
                            )}
                        </div>

                        <Button
                            type="button"
                            onClick={applyCoupon}
                            disabled={
                                isFetching ||
                                couponInput.trim() === appliedCoupon
                            }
                            className="h-9 rounded-sm bg-gray-900 px-4 text-xs text-white hover:bg-gray-700"
                        >
                            {isFetching ? (
                                <>
                                    <Loader2
                                        size={13}
                                        className="animate-spin"
                                    />
                                    {t("applying")}
                                </>
                            ) : (
                                t("apply")
                            )}
                        </Button>

                        {appliedCoupon && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={clearCoupon}
                                className="h-9 rounded-sm px-3 text-xs"
                            >
                                {t("clear")}
                            </Button>
                        )}
                    </div>
                </div>

                {data.requires_payment && (
                    <PaymentMethods
                        savedCards={data.saved_cards}
                        value={payment}
                        onChange={updatePayment}
                        errors={errors}
                        idPrefix={fieldId}
                    />
                )}
            </div>

            <div className={compact ? undefined : "sticky top-4"}>
                <CheckoutSummaryCard
                    data={data}
                    isPaying={isPaying}
                    error={formError}
                />
            </div>
        </form>
    );
}
