import type {
    CheckoutFieldErrors,
    CheckoutPayload,
    CheckoutSummaryData,
    PaymentSelection,
} from "../types/checkout.types";

const CARD_TOKENS = new Set([
    "tok_visa",
    "tok_mastercard",
    "tok_amex",
    "tok_fail",
]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Coupon codes are optional, but the API accepts at most 50 characters. */
export function validateCouponCode(value: string): CheckoutFieldErrors {
    const code = value.trim();

    if (code.length > 50) return { coupon: "couponTooLong" };

    return {};
}

/** Resolves the method the user actually sees when no saved cards exist. */
export function getEffectivePayment(
    payment: PaymentSelection,
    savedCards: CheckoutSummaryData["saved_cards"],
): PaymentSelection {
    if (payment.method === "saved_card" && savedCards.length === 0) {
        return { ...payment, method: "new_card" };
    }

    return payment;
}

/** Client-side validation before the payment request reaches the API. */
export function validatePayment(
    payment: PaymentSelection,
    savedCards: CheckoutSummaryData["saved_cards"],
    requiresPayment: boolean,
): CheckoutFieldErrors {
    if (!requiresPayment) return {};

    const effective = getEffectivePayment(payment, savedCards);

    if (effective.method === "saved_card") {
        const exists = savedCards.some((card) => card.id === effective.savedCardId);

        if (!exists && effective.savedCardId !== null) {
            return { savedCard: "selectSavedCard" };
        }

        return {};
    }

    if (effective.method === "new_card") {
        const errors: CheckoutFieldErrors = {};
        const cardToken = effective.cardToken.trim();

        if (!cardToken) {
            errors.cardToken = "cardTokenRequired";
        } else if (!CARD_TOKENS.has(cardToken)) {
            errors.cardToken = "cardTokenInvalid";
        }

        const holderName = effective.holderName.trim();

        if (!holderName) {
            errors.holderName = "holderNameRequired";
        } else if (holderName.length < 2) {
            errors.holderName = "holderNameShort";
        }

        return errors;
    }

    const paypalEmail = effective.paypalEmail.trim();

    if (!paypalEmail) return { paypalEmail: "paypalEmailRequired" };
    if (!EMAIL_PATTERN.test(paypalEmail)) {
        return { paypalEmail: "paypalEmailInvalid" };
    }

    return {};
}

interface BuildPayloadInput {
    courseId?: number;
    couponCode?: string;
    payment: PaymentSelection;
    data: CheckoutSummaryData;
}

/** Builds the API payload, omitting payment fields for free orders. */
export function buildCheckoutPayload({
    courseId,
    couponCode,
    payment,
    data,
}: BuildPayloadInput): CheckoutPayload {
    const payload: CheckoutPayload = {};

    if (courseId) payload.course_id = courseId;
    if (couponCode) payload.coupon_code = couponCode;

    if (!data.requires_payment) return payload;

    const effective = getEffectivePayment(payment, data.saved_cards);
    payload.payment_method = effective.method;

    if (effective.method === "saved_card") {
        payload.payment_method_id =
            effective.savedCardId ?? data.saved_cards[0]?.id;
    } else if (effective.method === "new_card") {
        payload.card_token = effective.cardToken.trim();
        payload.holder_name = effective.holderName.trim();
        payload.remember_card = effective.rememberCard;
    } else {
        payload.paypal_email = effective.paypalEmail.trim();
    }

    return payload;
}
