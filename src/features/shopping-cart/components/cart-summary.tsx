"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Loader2, X } from "lucide-react";
import { toast } from "sonner";

import CheckoutDrawer from "@/features/checkout/components/checkout-drawer";
import { useRolePermissions } from "@/lib/permissions/client";
import { useRemoveCoupon } from "../hooks/use-cart";
import type { CartApiCoupon, CartApiSummary } from "../types/cart-api.types";
import { CartCourse } from "../types/cart.types";
import CouponForm from "./coupon-form";

interface CartSummaryProps {
    courses: CartCourse[];
    summary?: CartApiSummary;
    coupon?: CartApiCoupon | null;
    discountPercentage?: number;
    tax?: number;
}

export default function CartSummary({
    courses,
    summary,
    coupon,
    discountPercentage = 8,
    tax = 17.99,
}: CartSummaryProps) {
    const subtotal =
        summary?.subtotal ??
        courses.reduce((total, course) => total + course.price, 0);

    const discount =
        summary?.discount ?? subtotal * (discountPercentage / 100);

    const taxAmount = summary?.tax ?? tax;
    const total = summary?.total ?? subtotal - discount + taxAmount;

    const formatPrice = (price: number) => `$${price.toFixed(2)} USD`;
    const t = useTranslations("ShoppingCart");
    const router = useRouter();
    const { canCheckout, isGuest } = useRolePermissions();
    const [isCheckoutOpen, setCheckoutOpen] = useState(false);
    const { mutate: removeCoupon, isPending: isRemovingCoupon } =
        useRemoveCoupon();

    const handleRemoveCoupon = () => {
        removeCoupon(undefined, {
            onSuccess: () => toast.success(t("couponRemoved")),
            onError: (error) => toast.error(error.message),
        });
    };

    return (
        <aside className="h-fit w-full space-y-4">
            {/* Price Details */}
            <div className="space-y-3">
                <div className="flex justify-between text-xs text-gray-500">
                    <span>{t("subtotal")}</span>
                    <span className="text-gray-900">
                        {formatPrice(subtotal)}
                    </span>
                </div>

                <div className="flex justify-between text-xs text-gray-500">
                    <span>{t("couponDiscount")}</span>
                    <span>
                        {summary ? formatPrice(discount) : `${discountPercentage}%`}
                    </span>
                </div>

                {coupon && (
                    <div className="flex justify-between text-xs text-gray-500">
                        <span>{t("appliedCoupon")}</span>
                        <div className="flex items-center gap-2">
                            <span className="font-medium text-[#FF6636]">
                                {coupon.code}
                            </span>

                            <button
                                onClick={handleRemoveCoupon}
                                disabled={isRemovingCoupon}
                                aria-label={t("removeCoupon")}
                                className="text-gray-400 hover:text-red-500 disabled:cursor-wait disabled:opacity-60"
                            >
                                {isRemovingCoupon ? (
                                    <Loader2 size={13} className="animate-spin" />
                                ) : (
                                    <X size={13} />
                                )}
                            </button>
                        </div>
                    </div>
                )}

                <div className="flex justify-between text-xs text-gray-500">
                    <span>{t("taxes")}</span>
                    <span className="text-gray-900">
                        {formatPrice(taxAmount)}
                    </span>
                </div>

                <div className="border-t border-gray-100 pt-3">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-900">
                            {t("total")}
                        </span>

                        <span className="text-lg font-bold text-gray-900">
                            {formatPrice(total)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Checkout */}
            <Button
                onClick={() =>
                    canCheckout ? setCheckoutOpen(true) : router.push("/login")
                }
                disabled={courses.length === 0}
                className="h-11 w-full rounded-sm bg-[#FF6636] text-sm text-white hover:bg-[#E85528]"
            >
                {t("proceedToCheckout")}
            </Button>

            {!isGuest && <CouponForm />}

            {canCheckout && (
                <CheckoutDrawer
                    open={isCheckoutOpen}
                    onOpenChange={setCheckoutOpen}
                />
            )}
        </aside>
    );
}
