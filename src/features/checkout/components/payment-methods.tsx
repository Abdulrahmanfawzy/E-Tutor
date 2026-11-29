"use client";

import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { CreditCard, Landmark, Mail } from "lucide-react";
import { useTranslations } from "next-intl";

import type {
    CheckoutFieldErrors,
    PaymentSelection,
    SavedCard,
} from "../types/checkout.types";

interface PaymentMethodsProps {
    savedCards: SavedCard[];
    value: PaymentSelection;
    onChange: (value: PaymentSelection) => void;
    errors?: CheckoutFieldErrors;
    disabled?: boolean;
    idPrefix?: string;
}

export default function PaymentMethods({
    savedCards,
    value,
    onChange,
    errors = {},
    disabled = false,
    idPrefix,
}: PaymentMethodsProps) {
    const t = useTranslations("Checkout");
    const generatedId = useId().replace(/:/g, "");
    const prefix = idPrefix ?? generatedId;
    const fieldId = (field: string) => `${prefix}-${field}`;

    const set = (patch: Partial<PaymentSelection>) =>
        onChange({ ...value, ...patch });

    const method =
        value.method === "saved_card" && savedCards.length === 0
            ? "new_card"
            : value.method;

    const options = [
        {
            id: "saved_card" as const,
            label: t("savedCard"),
            icon: CreditCard,
            disabled: savedCards.length === 0,
        },
        {
            id: "new_card" as const,
            label: t("newCard"),
            icon: Landmark,
            disabled: false,
        },
        {
            id: "paypal" as const,
            label: t("paypal"),
            icon: Mail,
            disabled: false,
        },
    ];

    return (
        <section className="rounded-sm border border-gray-100 bg-white p-4">
            <h2 className="mb-4 text-sm font-semibold text-gray-900">
                {t("paymentMethod")}
            </h2>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {options.map((option) => {
                    const Icon = option.icon;
                    const active = method === option.id;

                    return (
                        <button
                            key={option.id}
                            type="button"
                            disabled={disabled || option.disabled}
                            onClick={() => set({ method: option.id })}
                            aria-pressed={active}
                            className={`flex items-center gap-2 rounded-sm border px-3 py-2.5 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                                active
                                    ? "border-[#FF6636] bg-[#FFF0EB] text-[#FF6636]"
                                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                            }`}
                        >
                            <Icon size={15} />
                            <span>{option.label}</span>
                        </button>
                    );
                })}
            </div>

            {method === "saved_card" && savedCards.length > 0 && (
                <div className="mt-4 space-y-2">
                    {savedCards.map((card) => {
                        const selected =
                            (value.savedCardId ?? savedCards[0].id) === card.id;

                        return (
                            <button
                                key={card.id}
                                type="button"
                                disabled={disabled}
                                onClick={() => set({ savedCardId: card.id })}
                                aria-pressed={selected}
                                className={`flex w-full items-center justify-between rounded-sm border px-3 py-2 text-xs transition-colors ${
                                    selected
                                        ? "border-[#FF6636] bg-[#FFF0EB] text-gray-900"
                                        : "border-gray-200 text-gray-600 hover:border-gray-300"
                                }`}
                            >
                                <span>
                                    {card.masked ??
                                        (card.last4
                                            ? `•••• ${card.last4}`
                                            : t("savedCard"))}
                                </span>
                                {card.brand && (
                                    <span className="text-[10px] uppercase text-gray-400">
                                        {card.brand}
                                    </span>
                                )}
                            </button>
                        );
                    })}

                    {errors.savedCard && (
                        <p
                            id={fieldId("saved-card-error")}
                            className="text-[11px] text-red-500"
                        >
                            {t(errors.savedCard)}
                        </p>
                    )}
                </div>
            )}

            {method === "new_card" && (
                <div className="mt-4 space-y-3">
                    <div>
                        <label
                            htmlFor={fieldId("card-token")}
                            className="mb-1 block text-xs text-gray-600"
                        >
                            {t("cardToken")}
                        </label>

                        <Input
                            id={fieldId("card-token")}
                            value={value.cardToken}
                            onChange={(event) =>
                                set({ cardToken: event.target.value })
                            }
                            disabled={disabled}
                            autoComplete="off"
                            dir="ltr"
                            placeholder={t("cardTokenPlaceholder")}
                            aria-invalid={Boolean(errors.cardToken)}
                            aria-describedby={
                                errors.cardToken
                                    ? fieldId("card-token-error")
                                    : undefined
                            }
                            className="h-9 rounded-sm border-gray-200 text-xs"
                        />

                        {errors.cardToken ? (
                            <p
                                id={fieldId("card-token-error")}
                                className="mt-1 text-[11px] text-red-500"
                            >
                                {t(errors.cardToken)}
                            </p>
                        ) : (
                            <p className="mt-1 text-[10px] text-gray-400">
                                {t("cardTokenHint")}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor={fieldId("holder-name")}
                            className="mb-1 block text-xs text-gray-600"
                        >
                            {t("holderName")}
                        </label>

                        <Input
                            id={fieldId("holder-name")}
                            value={value.holderName}
                            onChange={(event) =>
                                set({ holderName: event.target.value })
                            }
                            disabled={disabled}
                            autoComplete="cc-name"
                            placeholder={t("holderNamePlaceholder")}
                            aria-invalid={Boolean(errors.holderName)}
                            aria-describedby={
                                errors.holderName
                                    ? fieldId("holder-name-error")
                                    : undefined
                            }
                            className="h-9 rounded-sm border-gray-200 text-xs"
                        />

                        {errors.holderName && (
                            <p
                                id={fieldId("holder-name-error")}
                                className="mt-1 text-[11px] text-red-500"
                            >
                                {t(errors.holderName)}
                            </p>
                        )}
                    </div>

                    <label
                        htmlFor={fieldId("remember-card")}
                        className="flex items-center gap-2 text-xs text-gray-600"
                    >
                        <Checkbox
                            id={fieldId("remember-card")}
                            checked={value.rememberCard}
                            onCheckedChange={(checked) =>
                                set({ rememberCard: checked === true })
                            }
                            disabled={disabled}
                        />
                        {t("rememberCard")}
                    </label>
                </div>
            )}

            {method === "paypal" && (
                <div className="mt-4">
                    <label
                        htmlFor={fieldId("paypal-email")}
                        className="mb-1 block text-xs text-gray-600"
                    >
                        {t("paypalEmail")}
                    </label>

                    <Input
                        id={fieldId("paypal-email")}
                        type="email"
                        dir="ltr"
                        value={value.paypalEmail}
                        onChange={(event) =>
                            set({ paypalEmail: event.target.value })
                        }
                        disabled={disabled}
                        autoComplete="email"
                        placeholder={t("paypalEmailPlaceholder")}
                        aria-invalid={Boolean(errors.paypalEmail)}
                        aria-describedby={
                            errors.paypalEmail
                                ? fieldId("paypal-email-error")
                                : undefined
                        }
                        className="h-9 rounded-sm border-gray-200 text-xs"
                    />

                    {errors.paypalEmail && (
                        <p
                            id={fieldId("paypal-email-error")}
                            className="mt-1 text-[11px] text-red-500"
                        >
                            {t(errors.paypalEmail)}
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}
