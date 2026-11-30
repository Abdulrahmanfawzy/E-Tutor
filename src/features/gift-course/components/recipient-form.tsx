"use client";

import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type {
    CheckoutFieldErrors,
    GiftRecipientDetails,
} from "@/features/checkout/types/checkout.types";
import { useTranslations } from "next-intl";

interface RecipientFormProps {
    value: GiftRecipientDetails;
    onChange: (value: GiftRecipientDetails) => void;
    errors?: CheckoutFieldErrors;
    disabled?: boolean;
    idPrefix?: string;
}

const RecipientForm = ({
    value,
    onChange,
    errors = {},
    disabled = false,
    idPrefix,
}: RecipientFormProps) => {
    const t = useTranslations("giftCourse.recipient");
    const checkoutT = useTranslations("Checkout");
    const generatedId = useId().replace(/:/g, "");
    const prefix = idPrefix ?? generatedId;

    const fieldId = (field: string) => `${prefix}-${field}`;
    const set = (patch: Partial<GiftRecipientDetails>) =>
        onChange({ ...value, ...patch });

    return (
        <section className="rounded-sm border border-gray-100 bg-white">
            <div className="border-b border-gray-100 px-4 py-3">
                <h2 className="text-sm font-semibold text-gray-900">
                    {t("title")}
                </h2>
            </div>

            <div className="space-y-4 p-4">
                <div className="space-y-1.5">
                    <Label htmlFor={fieldId("recipient-name")}>
                        {t("name")}
                    </Label>

                    <Input
                        id={fieldId("recipient-name")}
                        name="recipientName"
                        type="text"
                        value={value.name}
                        onChange={(event) => set({ name: event.target.value })}
                        disabled={disabled}
                        placeholder={t("namePlaceholder")}
                        autoComplete="name"
                        maxLength={100}
                        aria-invalid={Boolean(errors.recipientName)}
                        aria-describedby={
                            errors.recipientName
                                ? `${fieldId("recipient-name")}-error`
                                : undefined
                        }
                        className="h-10 w-full rounded-sm border-gray-200 text-sm"
                    />

                    {errors.recipientName && (
                        <p
                            id={`${fieldId("recipient-name")}-error`}
                            className="text-[11px] text-red-500"
                        >
                            {checkoutT(errors.recipientName)}
                        </p>
                    )}
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor={fieldId("recipient-email")}>
                        {t("email")}
                    </Label>

                    <Input
                        id={fieldId("recipient-email")}
                        name="recipientEmail"
                        type="email"
                        dir="ltr"
                        value={value.email}
                        onChange={(event) => set({ email: event.target.value })}
                        disabled={disabled}
                        placeholder={t("emailPlaceholder")}
                        autoComplete="email"
                        aria-invalid={Boolean(errors.recipientEmail)}
                        aria-describedby={
                            errors.recipientEmail
                                ? `${fieldId("recipient-email")}-error`
                                : undefined
                        }
                        className="h-10 w-full rounded-sm border-gray-200 text-sm"
                    />

                    {errors.recipientEmail && (
                        <p
                            id={`${fieldId("recipient-email")}-error`}
                            className="text-[11px] text-red-500"
                        >
                            {checkoutT(errors.recipientEmail)}
                        </p>
                    )}
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor={fieldId("gift-message")}>
                        {t("message")}
                    </Label>

                    <Textarea
                        id={fieldId("gift-message")}
                        name="message"
                        value={value.message}
                        onChange={(event) => set({ message: event.target.value })}
                        disabled={disabled}
                        placeholder={t("messagePlaceholder")}
                        maxLength={500}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={
                            errors.message
                                ? `${fieldId("gift-message")}-error`
                                : undefined
                        }
                        className="min-h-28 w-full resize-y rounded-sm border-gray-200 text-sm"
                    />

                    {errors.message && (
                        <p
                            id={`${fieldId("gift-message")}-error`}
                            className="text-[11px] text-red-500"
                        >
                            {checkoutT(errors.message)}
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
};

export default RecipientForm;
