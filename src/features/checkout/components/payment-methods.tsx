"use client";

import { useId, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Check, CreditCard, Loader2, Star, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
    useCreatePaymentMethod,
    useDeletePaymentMethod,
    useSetDefaultPaymentMethod,
} from "../hooks/use-payment-methods";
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

function BrandMark({ brand }: { brand?: string | null }) {
    const normalized = brand?.trim().toLowerCase();

    if (normalized === "visa") {
        return (
            <span className="flex w-10 shrink-0 items-center justify-center text-[13px] font-bold italic tracking-tight text-[#1A1F71]">
                VISA
            </span>
        );
    }

    if (normalized === "mastercard" || normalized === "master") {
        return (
            <span className="flex w-10 shrink-0 items-center justify-center">
                <span className="size-5 rounded-full bg-[#EB001B]" />
                <span className="-ms-2 size-5 rounded-full bg-[#F79E1B]" />
            </span>
        );
    }

    if (normalized === "paypal") {
        return (
            <span className="flex w-10 shrink-0 items-center justify-center text-[12px] font-bold italic">
                <span className="text-[#003087]">Pay</span>
                <span className="text-[#009CDE]">Pal</span>
            </span>
        );
    }

    return (
        <span className="flex w-10 shrink-0 items-center justify-center text-gray-400">
            <CreditCard size={18} />
        </span>
    );
}

interface PaymentOptionProps {
    selected: boolean;
    disabled?: boolean;
    onSelect: () => void;
    children: ReactNode;
    actions?: ReactNode;
}

function PaymentOption({
    selected,
    disabled,
    onSelect,
    children,
    actions,
}: PaymentOptionProps) {
    return (
        <div
            className={`flex min-h-14 items-center gap-1 rounded-sm border transition-colors ${
                selected
                    ? "border-[#2E7D32] bg-[#F7FBF8]"
                    : "border-gray-200 bg-white hover:border-gray-300"
            }`}
        >
            <button
                type="button"
                disabled={disabled}
                onClick={onSelect}
                aria-pressed={selected}
                className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2 text-start disabled:cursor-not-allowed disabled:opacity-50"
            >
                {children}
            </button>

            {actions && (
                <div className="flex shrink-0 items-center gap-0.5 pe-1">
                    {actions}
                </div>
            )}

            {selected && (
                <span className="me-3 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#E7F4E9] text-[#2E7D32]">
                    <Check size={13} strokeWidth={3} />
                </span>
            )}
        </div>
    );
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

    const createPaymentMethod = useCreatePaymentMethod();
    const setDefaultPaymentMethod = useSetDefaultPaymentMethod();
    const deletePaymentMethod = useDeletePaymentMethod();

    const set = (patch: Partial<PaymentSelection>) =>
        onChange({ ...value, ...patch });

    const mutationDisabled =
        disabled ||
        createPaymentMethod.isPending ||
        setDefaultPaymentMethod.isPending ||
        deletePaymentMethod.isPending;

    const method =
        value.method === "saved_card" && savedCards.length === 0
            ? "new_card"
            : value.method;

    const showError = (error: Error) => {
        toast.error(error.message || t("paymentMethodError"));
    };

    const handleSetDefault = (card: SavedCard) => {
        setDefaultPaymentMethod.mutate(card.id, {
            onSuccess: () => {
                toast.success(t("defaultUpdated"));
                onChange({
                    ...value,
                    method: "saved_card",
                    savedCardId: card.id,
                });
            },
            onError: showError,
        });
    };

    const handleDelete = (card: SavedCard) => {
        const remaining = savedCards.filter((item) => item.id !== card.id);
        const fallback = remaining.find((item) => item.is_default) ?? remaining[0];

        deletePaymentMethod.mutate(card.id, {
            onSuccess: () => {
                toast.success(t("cardDeleted"));
                onChange({
                    ...value,
                    method: fallback ? "saved_card" : "new_card",
                    savedCardId: fallback?.id ?? null,
                });
            },
            onError: showError,
        });
    };

    const cardToken = value.cardToken.trim();
    const canSaveCard = /^tok_(visa|mastercard|amex)$/.test(cardToken);

    const handleSaveCard = () => {
        if (!canSaveCard) return;

        createPaymentMethod.mutate(
            {
                cardToken,
                ...(value.holderName.trim()
                    ? { holderName: value.holderName.trim().slice(0, 100) }
                    : {}),
            },
            {
                onSuccess: (card) => {
                    toast.success(t("cardSaved"));
                    onChange({
                        ...value,
                        method: "saved_card",
                        savedCardId: card?.id ?? null,
                        cardToken: "",
                        holderName: "",
                        expiry: "",
                        cvc: "",
                        rememberCard: false,
                    });
                },
                onError: showError,
            },
        );
    };

    return (
        <section className="rounded-sm border border-gray-100 bg-white">
            <div className="border-b border-gray-100 px-4 py-3">
                <h2 className="text-sm font-semibold text-gray-900">
                    {t("paymentMethod")}
                </h2>
            </div>

            <div className="space-y-2 p-4">
                {savedCards.map((card) => {
                    const selected =
                        method === "saved_card" &&
                        (value.savedCardId ?? savedCards[0]?.id) === card.id;

                    return (
                        <PaymentOption
                            key={card.id}
                            selected={selected}
                            disabled={mutationDisabled}
                            onSelect={() =>
                                set({
                                    method: "saved_card",
                                    savedCardId: card.id,
                                })
                            }
                            actions={
                                <>
                                    {!card.is_default && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            title={t("setDefault")}
                                            aria-label={t("setDefault")}
                                            disabled={mutationDisabled}
                                            onClick={() => handleSetDefault(card)}
                                            className="size-7 text-gray-400 hover:text-gray-700"
                                        >
                                            <Star size={14} />
                                        </Button>
                                    )}

                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        title={t("deleteCard")}
                                        aria-label={t("deleteCard")}
                                        disabled={mutationDisabled}
                                        onClick={() => handleDelete(card)}
                                        className="size-7 text-gray-400 hover:text-red-500"
                                    >
                                        <Trash2 size={14} />
                                    </Button>
                                </>
                            }
                        >
                            <BrandMark brand={card.brand} />

                            <span className="min-w-0 flex-1">
                                <span
                                    dir="ltr"
                                    className="block truncate text-xs font-medium text-gray-900"
                                >
                                    {card.masked_number ??
                                        card.masked ??
                                        (card.last4
                                            ? `•••• ${card.last4}`
                                            : t("savedCard"))}
                                </span>

                                <span className="mt-0.5 block truncate text-[10px] text-gray-500">
                                    {[card.expiry, card.holder_name]
                                        .filter(Boolean)
                                        .join(" · ")}
                                </span>
                            </span>

                            {card.is_default && (
                                <span className="shrink-0 rounded-sm bg-gray-100 px-1.5 py-0.5 text-[9px] text-gray-500">
                                    {t("defaultCard")}
                                </span>
                            )}
                        </PaymentOption>
                    );
                })}

                <PaymentOption
                    selected={method === "paypal"}
                    disabled={mutationDisabled}
                    onSelect={() => set({ method: "paypal" })}
                >
                    <BrandMark brand="paypal" />

                    <span className="min-w-0 flex-1">
                        <span className="block text-xs font-medium text-gray-900">
                            {t("paypal")}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-gray-500">
                            {t("paypalNote")}
                        </span>
                    </span>
                </PaymentOption>

                <PaymentOption
                    selected={method === "new_card"}
                    disabled={mutationDisabled}
                    onSelect={() => set({ method: "new_card" })}
                >
                    <span className="flex w-10 shrink-0 items-center justify-center text-gray-500">
                        <CreditCard size={18} />
                    </span>

                    <span className="block flex-1 text-xs font-medium text-gray-900">
                        {t("newPaymentCards")}
                    </span>
                </PaymentOption>

                {errors.savedCard && (
                    <p className="text-[11px] text-red-500">
                        {t(errors.savedCard)}
                    </p>
                )}

                {method === "paypal" && (
                    <div className="pt-1">
                        <label
                            htmlFor={fieldId("paypal-email")}
                            className="mb-1 block text-[11px] text-gray-600"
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
                            disabled={mutationDisabled}
                            autoComplete="email"
                            placeholder={t("paypalEmailPlaceholder")}
                            aria-invalid={Boolean(errors.paypalEmail)}
                            className="h-9 rounded-sm border-gray-200 text-xs"
                        />

                        {errors.paypalEmail && (
                            <p className="mt-1 text-[11px] text-red-500">
                                {t(errors.paypalEmail)}
                            </p>
                        )}
                    </div>
                )}

                {method === "new_card" && (
                    <div className="space-y-3 pt-1">
                        <div>
                            <label
                                htmlFor={fieldId("holder-name")}
                                className="mb-1 block text-[11px] text-gray-600"
                            >
                                {t("name")}
                            </label>

                            <Input
                                id={fieldId("holder-name")}
                                value={value.holderName}
                                onChange={(event) =>
                                    set({ holderName: event.target.value })
                                }
                                disabled={mutationDisabled}
                                autoComplete="cc-name"
                                placeholder={t("holderNamePlaceholder")}
                                aria-invalid={Boolean(errors.holderName)}
                                className="h-9 rounded-sm border-gray-200 text-xs"
                            />

                            {errors.holderName && (
                                <p className="mt-1 text-[11px] text-red-500">
                                    {t(errors.holderName)}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor={fieldId("card-token")}
                                className="mb-1 block text-[11px] text-gray-600"
                            >
                                {t("cardNumber")}
                            </label>

                            <div className="relative">
                                <CreditCard
                                    size={14}
                                    className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <Input
                                    id={fieldId("card-token")}
                                    value={value.cardToken}
                                    onChange={(event) =>
                                        set({ cardToken: event.target.value })
                                    }
                                    disabled={mutationDisabled}
                                    autoComplete="off"
                                    dir="ltr"
                                    placeholder={t("cardNumberPlaceholder")}
                                    aria-invalid={Boolean(errors.cardToken)}
                                    className="h-9 rounded-sm border-gray-200 ps-9 text-xs"
                                />
                            </div>

                            {errors.cardToken ? (
                                <p className="mt-1 text-[11px] text-red-500">
                                    {t(errors.cardToken)}
                                </p>
                            ) : (
                                <p className="mt-1 text-[10px] text-gray-400">
                                    {t("cardTokenHint")}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor={fieldId("expiry")}
                                    className="mb-1 block text-[11px] text-gray-600"
                                >
                                    {t("expirationDate")}
                                </label>

                                <Input
                                    id={fieldId("expiry")}
                                    value={value.expiry}
                                    onChange={(event) =>
                                        set({ expiry: event.target.value })
                                    }
                                    disabled={mutationDisabled}
                                    inputMode="numeric"
                                    dir="ltr"
                                    placeholder={t("expirationDate")}
                                    className="h-9 rounded-sm border-gray-200 text-xs"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor={fieldId("cvc")}
                                    className="mb-1 block text-[11px] text-gray-600"
                                >
                                    {t("cvc")}
                                </label>

                                <Input
                                    id={fieldId("cvc")}
                                    value={value.cvc}
                                    onChange={(event) =>
                                        set({ cvc: event.target.value })
                                    }
                                    disabled={mutationDisabled}
                                    inputMode="numeric"
                                    dir="ltr"
                                    placeholder={t("cvcPlaceholder")}
                                    className="h-9 rounded-sm border-gray-200 text-xs"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <label
                                htmlFor={fieldId("remember-card")}
                                className="flex items-start gap-2 text-[11px] text-gray-600"
                            >
                                <Checkbox
                                    id={fieldId("remember-card")}
                                    checked={value.rememberCard}
                                    onCheckedChange={(checked) =>
                                        set({ rememberCard: checked === true })
                                    }
                                    disabled={mutationDisabled}
                                    className="mt-0.5"
                                />

                                <span>{t("rememberCardLong")}</span>
                            </label>

                            <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={handleSaveCard}
                                disabled={!canSaveCard || mutationDisabled}
                                className="h-7 rounded-sm text-[10px]"
                            >
                                {createPaymentMethod.isPending ? (
                                    <>
                                        <Loader2 size={12} className="animate-spin" />
                                        {t("savingCard")}
                                    </>
                                ) : (
                                    t("saveCard")
                                )}
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
