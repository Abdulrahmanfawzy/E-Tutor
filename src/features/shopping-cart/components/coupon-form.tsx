"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApplyCoupon } from "../hooks/use-cart";

const MAX_CODE_LENGTH = 50;

export default function CouponForm() {
    const t = useTranslations("ShoppingCart");
    const [code, setCode] = useState("");
    const [error, setError] = useState<string | null>(null);
    const { mutate: applyCoupon, isPending } = useApplyCoupon();

    const handleApplyCoupon = () => {
        const trimmed = code.trim();

        if (!trimmed || isPending) return;

        if (trimmed.length > MAX_CODE_LENGTH) {
            setError(t("couponTooLong"));
            return;
        }

        setError(null);
        applyCoupon(trimmed, {
            onSuccess: () => {
                toast.success(t("couponApplied"));
                setCode("");
            },
            onError: (error) => {
                setError(error.message);
                toast.error(error.message);
            },
        });
    };

    return (
        <div className="space-y-3 border-t border-gray-100 pt-4">
            <p className="text-xs font-medium text-gray-900">
                {t("applyCoupon")}
            </p>

            <div className="flex">
                <Input
                    value={code}
                    maxLength={MAX_CODE_LENGTH}
                    onChange={(event) => {
                        setCode(event.target.value);
                        if (error) setError(null);
                    }}
                    placeholder={t("couponPlaceholder")}
                    className="h-9 rounded-sm border-gray-200 text-xs"
                />

                <Button
                    onClick={handleApplyCoupon}
                    disabled={isPending || !code.trim()}
                    className="h-9 rounded-sm text-white bg-gray-900 px-4 text-xs hover:bg-gray-700"
                >
                    {isPending ? t("applying") : t("apply")}
                </Button>
            </div>

            {error && <p className="text-[10px] text-red-500">{error}</p>}
        </div>
    );
}
