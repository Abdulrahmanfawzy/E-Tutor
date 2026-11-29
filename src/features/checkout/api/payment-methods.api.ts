import "server-only";

import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import type {
    CreatePaymentMethodInput,
    PaymentMethodCard,
    PaymentMethodMutationResponse,
    PaymentMethodsResponse,
    SavedCard,
} from "../types/checkout.types";

interface PaymentMethodsErrorResponse {
    message?: string | string[] | null;
}

function getErrorMessage(
    payload: PaymentMethodsErrorResponse,
    fallback: string,
): string {
    if (typeof payload.message === "string" && payload.message) {
        return payload.message;
    }

    if (Array.isArray(payload.message) && payload.message.length > 0) {
        return payload.message[0];
    }

    return fallback;
}

async function requestPaymentMethods<T>(
    path: string,
    init: RequestInit = {},
): Promise<T> {
    const accessToken = await getAccessToken();

    if (!accessToken) {
        throw new Error("You must be signed in to manage payment methods.");
    }

    let response: Response;

    try {
        response = await fetch(
            `${process.env.API}api/v1/student/payment-methods${path}`,
            {
                ...init,
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${accessToken}`,
                    ...(init.body ? { "Content-Type": "application/json" } : {}),
                    ...init.headers,
                },
                cache: "no-store",
            },
        );
    } catch (error) {
        if (error instanceof Error) throw error;
        throw new Error("Unable to reach the server. Please try again.");
    }

    const body = await response.text();
    let result: T & PaymentMethodsErrorResponse;

    if (!body) {
        if (!response.ok) {
            throw new Error("Payment method request failed.");
        }

        return {} as T & PaymentMethodsErrorResponse;
    }

    try {
        result = JSON.parse(body) as T & PaymentMethodsErrorResponse;
    } catch {
        throw new Error("The server returned an unexpected response.");
    }

    if (!response.ok || (result as { success?: boolean }).success === false) {
        throw new Error(getErrorMessage(result, "Payment method request failed."));
    }

    return result;
}

function mapPaymentMethod(card: PaymentMethodCard): SavedCard {
    return {
        id: card.id,
        type: card.type,
        brand: card.brand,
        last4: card.last4,
        masked: card.masked_number,
        masked_number: card.masked_number,
        expiry: card.expiry,
        holder_name: card.holder_name,
        is_default: card.is_default,
    };
}

/** Returns saved payment cards for the signed-in student, default card first. */
export async function getStudentPaymentMethods(): Promise<SavedCard[]> {
    const result = await requestPaymentMethods<PaymentMethodsResponse>("");

    // The API returns only payment-purpose cards with the default first; sort
    // defensively so the UI stays correct if that ordering ever changes.
    return [...(result.data ?? [])]
        .filter((card) => !card.type || card.type === "card")
        .sort((a, b) => Number(b.is_default) - Number(a.is_default))
        .map(mapPaymentMethod);
}

/** Saves a card from a gateway token. The first card becomes the default. */
export async function createStudentPaymentMethod(
    input: CreatePaymentMethodInput,
): Promise<SavedCard | null> {
    const result = await requestPaymentMethods<PaymentMethodMutationResponse>(
        "",
        {
            method: "POST",
            body: JSON.stringify({
                card_token: input.cardToken.trim(),
                ...(input.holderName?.trim()
                    ? { holder_name: input.holderName.trim().slice(0, 100) }
                    : {}),
                ...(input.makeDefault !== undefined
                    ? { make_default: input.makeDefault }
                    : {}),
            }),
        },
    );

    const card = Array.isArray(result.data) ? result.data[0] : result.data;
    return card ? mapPaymentMethod(card) : null;
}

/** Marks one of the current user's cards as the default. */
export async function setStudentDefaultPaymentMethod(
    paymentMethodId: number,
): Promise<void> {
    await requestPaymentMethods<PaymentMethodMutationResponse>(
        `/${encodeURIComponent(paymentMethodId)}/default`,
        { method: "PATCH" },
    );
}

/** Deletes one of the current user's cards. */
export async function deleteStudentPaymentMethod(
    paymentMethodId: number,
): Promise<void> {
    await requestPaymentMethods<PaymentMethodMutationResponse>(
        `/${encodeURIComponent(paymentMethodId)}`,
        { method: "DELETE" },
    );
}
