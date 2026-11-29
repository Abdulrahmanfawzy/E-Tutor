import "server-only";

import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import type {
    PaymentMethodsResponse,
    SavedCard,
} from "../types/checkout.types";

interface PaymentMethodsErrorResponse {
    message?: string | string[] | null;
}

function getErrorMessage(payload: PaymentMethodsErrorResponse): string {
    if (typeof payload.message === "string" && payload.message) {
        return payload.message;
    }

    if (Array.isArray(payload.message) && payload.message.length > 0) {
        return payload.message[0];
    }

    return "Failed to load payment methods.";
}

/** Returns saved payment cards for the signed-in student, default card first. */
export async function getStudentPaymentMethods(): Promise<SavedCard[]> {
    const accessToken = await getAccessToken();

    if (!accessToken) {
        throw new Error("You must be signed in to view payment methods.");
    }

    let response: Response;

    try {
        response = await fetch(
            `${process.env.API}api/v1/student/payment-methods`,
            {
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                cache: "no-store",
            },
        );
    } catch (error) {
        if (error instanceof Error) throw error;
        throw new Error("Unable to reach the server. Please try again.");
    }

    let result: PaymentMethodsResponse & PaymentMethodsErrorResponse;

    try {
        result = (await response.json()) as PaymentMethodsResponse &
            PaymentMethodsErrorResponse;
    } catch {
        throw new Error("The server returned an unexpected response.");
    }

    if (!response.ok || !result.success) {
        throw new Error(getErrorMessage(result));
    }

    // The API returns only payment-purpose cards with the default first; sort
    // defensively so the UI stays correct if that ordering ever changes.
    return [...(result.data ?? [])]
        .filter((card) => !card.type || card.type === "card")
        .sort((a, b) => Number(b.is_default) - Number(a.is_default))
        .map((card) => ({
            id: card.id,
            type: card.type,
            brand: card.brand,
            last4: card.last4,
            masked: card.masked_number,
            masked_number: card.masked_number,
            expiry: card.expiry,
            holder_name: card.holder_name,
            is_default: card.is_default,
        }));
}
