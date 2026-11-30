"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { useGiftRedeem } from "../hooks/use-gift-redeem";

interface GiftRedeemFormProps {
    initialCode?: string;
}

/** Authenticated form for FR-GFT-02: redeem any paid gift code. */
export default function GiftRedeemForm({ initialCode = "" }: GiftRedeemFormProps) {
    const t = useTranslations("giftRedeem");
    const [code, setCode] = useState(initialCode.trim().toUpperCase());
    const [localError, setLocalError] = useState<string | null>(null);
    const redeem = useGiftRedeem();

    const errorMessage = localError
        ? localError
        : redeem.isError
          ? t("errors.unavailable")
          : redeem.data && !redeem.data.ok
            ? t(`errors.${redeem.data.code}`)
            : null;

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const normalizedCode = code.trim().toUpperCase();

        if (!normalizedCode) {
            setLocalError(t("enterCode"));
            return;
        }

        setLocalError(null);
        redeem.reset();
        redeem.mutate(normalizedCode);
    };

    return (
        <form
            noValidate
            onSubmit={submit}
            className="mx-auto w-full max-w-lg rounded-sm border border-gray-100 bg-white p-5 sm:p-6"
        >
            <h1 className="text-lg font-semibold text-gray-900">
                {t("title")}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
                {t("subtitle")}
            </p>

            <div className="mt-5 space-y-1.5">
                <Label htmlFor="gift-redeem-code">{t("codeLabel")}</Label>
                <Input
                    id="gift-redeem-code"
                    name="code"
                    value={code}
                    onChange={(event) => {
                        setCode(event.target.value.toUpperCase());
                        setLocalError(null);
                        redeem.reset();
                    }}
                    placeholder={t("codePlaceholder")}
                    dir="ltr"
                    maxLength={100}
                    autoComplete="off"
                    autoCapitalize="characters"
                    aria-invalid={Boolean(errorMessage)}
                    aria-describedby={
                        errorMessage ? "gift-redeem-error" : undefined
                    }
                    className="h-11 rounded-sm border-gray-200 font-mono text-sm tracking-wide"
                />

                {errorMessage && (
                    <p
                        id="gift-redeem-error"
                        role="alert"
                        className="text-[11px] text-red-500"
                    >
                        {errorMessage}
                    </p>
                )}
            </div>

            <Button
                type="submit"
                disabled={redeem.isPending}
                className="mt-5 h-10 w-full rounded-sm bg-[#FF6636] text-sm text-white hover:bg-[#E85528] disabled:opacity-60"
            >
                {redeem.isPending ? (
                    <>
                        <Loader2 size={15} className="animate-spin" />
                        {t("redeeming")}
                    </>
                ) : (
                    t("redeemButton")
                )}
            </Button>
        </form>
    );
}
