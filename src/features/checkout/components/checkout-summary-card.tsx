"use client";

import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

import type { CheckoutSummaryData } from "../types/checkout.types";

interface CheckoutSummaryCardProps {
    data: CheckoutSummaryData;
    isPaying: boolean;
    error: string | null;
}

export default function CheckoutSummaryCard({
    data,
    isPaying,
    error,
}: CheckoutSummaryCardProps) {
    const t = useTranslations("Checkout");
    const { summary, coupon } = data;

    const formatPrice = (value: number) =>
        `$${value.toFixed(2)} ${summary.currency}`;

    return (
        <aside className="h-fit space-y-4 rounded-sm border border-gray-100 bg-white p-4">
            <h2 className="text-sm font-semibold text-gray-900">
                {t("orderSummary")}
            </h2>

            <div className="space-y-3">
                <div className="flex justify-between text-xs text-gray-500">
                    <span>{t("subtotal")}</span>
                    <span className="text-gray-900">
                        {formatPrice(summary.subtotal)}
                    </span>
                </div>

                <div className="flex justify-between text-xs text-gray-500">
                    <span>{t("discount")}</span>
                    <span className="text-[#FF6636]">
                        -{formatPrice(summary.discount)}
                    </span>
                </div>

                {coupon && (
                    <div className="flex justify-between text-xs text-gray-500">
                        <span>{t("coupon")}</span>
                        <span className="font-medium text-[#FF6636]">
                            {coupon.code}
                        </span>
                    </div>
                )}

                <div className="flex justify-between text-xs text-gray-500">
                    <span>
                        {t("taxes", { percent: summary.tax_percent })}
                    </span>
                    <span className="text-gray-900">
                        {formatPrice(summary.tax)}
                    </span>
                </div>

                <div className="flex justify-between border-t border-gray-100 pt-3">
                    <span className="text-sm font-medium text-gray-900">
                        {t("total")}
                    </span>
                    <span className="text-lg font-bold text-gray-900">
                        {formatPrice(summary.total)}
                    </span>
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
                className="h-11 w-full rounded-sm bg-[#FF6636] text-sm text-white hover:bg-[#E85528]"
            >
                {isPaying ? (
                    <>
                        <Loader2 size={15} className="animate-spin" />
                        {t("processing")}
                    </>
                ) : data.requires_payment ? (
                    t("payNow")
                ) : (
                    t("completeFreeOrder")
                )}
            </Button>

            {error && <p className="text-[11px] text-red-500">{error}</p>}
        </aside>
    );
}
