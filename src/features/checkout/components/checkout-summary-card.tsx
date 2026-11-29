"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

import type { CheckoutFieldErrors, CheckoutSummaryData } from "../types/checkout.types";
import CheckoutCourseRow from "./checkout-course-row";

interface CheckoutSummaryCardProps {
    data: CheckoutSummaryData;
    isPaying: boolean;
    error: string | null;
    couponInput: string;
    appliedCoupon: string;
    couponError?: CheckoutFieldErrors["coupon"];
    isFetchingCoupon: boolean;
    idPrefix: string;
    onCouponInputChange: (value: string) => void;
    onApplyCoupon: () => void;
    onClearCoupon: () => void;
}

export default function CheckoutSummaryCard({
    data,
    isPaying,
    error,
    couponInput,
    appliedCoupon,
    couponError,
    isFetchingCoupon,
    idPrefix,
    onCouponInputChange,
    onApplyCoupon,
    onClearCoupon,
}: CheckoutSummaryCardProps) {
    const t = useTranslations("Checkout");
    const { summary } = data;
    const couponFieldId = `${idPrefix}-coupon`;

    const formatPrice = (value: number) => `$${value.toFixed(2)}`;

    return (
        <aside className="h-fit overflow-hidden rounded-sm border border-gray-100 bg-white">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                <h2 className="text-sm font-semibold text-gray-900">
                    {t("courses")} {String(summary.items_count).padStart(2, "0")}
                </h2>
            </div>

            {data.courses.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs text-gray-400">
                    {t("emptyOrder")}
                </p>
            ) : (
                <div className="max-h-72 overflow-y-auto">
                    {data.courses.map((course) => (
                        <CheckoutCourseRow key={course.id} course={course} />
                    ))}
                </div>
            )}

            <div className="space-y-4 border-t border-gray-100 p-4">
                <div className="space-y-1">
                    <div className="flex flex-wrap gap-2">
                        <div className="min-w-[130px] flex-1">
                            <Input
                                id={couponFieldId}
                                value={couponInput}
                                onChange={(event) =>
                                    onCouponInputChange(event.target.value)
                                }
                                placeholder={t("couponPlaceholder")}
                                aria-invalid={Boolean(couponError)}
                                aria-describedby={
                                    couponError
                                        ? `${couponFieldId}-error`
                                        : undefined
                                }
                                className="h-9 rounded-sm border-gray-200 text-xs"
                            />

                            {couponError && (
                                <p
                                    id={`${couponFieldId}-error`}
                                    className="mt-1 text-[11px] text-red-500"
                                >
                                    {t(couponError)}
                                </p>
                            )}
                        </div>

                        <Button
                            type="button"
                            onClick={onApplyCoupon}
                            disabled={
                                isFetchingCoupon ||
                                couponInput.trim() === appliedCoupon
                            }
                            className="h-9 rounded-sm bg-gray-900 px-4 text-xs text-white hover:bg-gray-700"
                        >
                            {isFetchingCoupon ? (
                                <>
                                    <Loader2 size={13} className="animate-spin" />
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
                                onClick={onClearCoupon}
                                className="h-9 rounded-sm px-3 text-xs"
                            >
                                {t("clear")}
                            </Button>
                        )}
                    </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                    <h3 className="mb-3 text-sm font-semibold text-gray-900">
                        {t("orderSummary")}
                    </h3>

                    <div className="space-y-2.5">
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>{t("subtotal")}</span>
                            <span className="text-gray-900">
                                {formatPrice(summary.subtotal)}
                            </span>
                        </div>

                        <div className="flex justify-between text-xs text-gray-500">
                            <span>{t("couponDiscount")}</span>
                            <span className="text-[#FF6636]">
                                -{formatPrice(summary.discount)}
                            </span>
                        </div>

                        <div className="flex justify-between border-t border-gray-100 pt-3">
                            <span className="text-sm font-medium text-gray-900">
                                {t("total")}
                            </span>
                            <span className="text-base font-bold text-gray-900">
                                {formatPrice(summary.total)}
                            </span>
                        </div>
                    </div>
                </div>

                {!data.requires_payment && (
                    <p className="rounded-sm bg-[#F1F8F2] px-3 py-2 text-[11px] text-[#2E7D32]">
                        {t("noPaymentRequired")}
                    </p>
                )}

                <Button
                    type="submit"
                    disabled={isPaying || data.courses.length === 0}
                    className="h-10 w-full rounded-sm bg-[#FF6636] text-sm font-medium text-white hover:bg-[#E85528]"
                >
                    {isPaying ? (
                        <>
                            <Loader2 size={14} className="animate-spin" />
                            {t("processing")}
                        </>
                    ) : (
                        t("completePayment")
                    )}
                </Button>

                {error && <p className="text-[11px] text-red-500">{error}</p>}
            </div>
        </aside>
    );
}
