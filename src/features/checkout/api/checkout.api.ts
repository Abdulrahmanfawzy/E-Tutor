import "server-only";

import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import type {
    CheckoutApiResponse,
    CheckoutPayload,
    CheckoutQuery,
    CheckoutResult,
    CheckoutSummaryData,
    GiftCheckoutPayload,
} from "../types/checkout.types";

interface CheckoutErrorResponse {
    message?: string | string[] | null;
    errors?: Record<string, string | string[]>;
}

function getErrorMessage(
    payload: CheckoutErrorResponse,
    fallback: string,
): string {
    if (typeof payload.message === "string" && payload.message) {
        return payload.message;
    }

    if (Array.isArray(payload.message) && payload.message.length > 0) {
        return payload.message[0];
    }

    for (const value of Object.values(payload.errors ?? {})) {
        if (typeof value === "string" && value) return value;

        if (Array.isArray(value) && value.length > 0) return value[0];
    }

    return fallback;
}

async function parseResponse<TData>(
    response: Response,
): Promise<CheckoutApiResponse<TData> & CheckoutErrorResponse> {
    try {
        return (await response.json()) as CheckoutApiResponse<TData> &
            CheckoutErrorResponse;
    } catch {
        throw new Error("The server returned an unexpected response.");
    }
}

/** Loads the order summary for the cart or for a single "Buy Now" course. */
export async function getCheckoutSummary(
    params: CheckoutQuery,
): Promise<CheckoutSummaryData> {
    const accessToken = await getAccessToken();

    if (!accessToken) {
        throw new Error("You must be signed in to check out.");
    }

    const query = new URLSearchParams();

    if (params.courseId) query.set("course_id", String(params.courseId));
    if (params.couponCode?.trim()) {
        query.set("coupon_code", params.couponCode.trim());
    }
    if (params.gift) query.set("gift", "true");

    const queryString = query.toString();
    const url = `${process.env.API}api/v1/checkout/summary${queryString ? `?${queryString}` : ""}`;

    let response: Response;

    try {
        response = await fetch(url, {
            method: "GET",
            headers: {
                Accept: "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            cache: "no-store",
        });
    } catch (error) {
        if (error instanceof Error) throw error;
        throw new Error("Unable to reach the server. Please try again.");
    }

    const result = await parseResponse<CheckoutSummaryData>(response);

    if (!response.ok || !result.success) {
        throw new Error(
            getErrorMessage(result, "Failed to load the checkout summary."),
        );
    }

    return result.data;
}

async function postCheckout(
    path: "checkout" | "checkout/gift",
    payload: CheckoutPayload | GiftCheckoutPayload,
): Promise<CheckoutResult> {
    const accessToken = await getAccessToken();

    if (!accessToken) {
        throw new Error("You must be signed in to check out.");
    }

    let response: Response;

    try {
        response = await fetch(`${process.env.API}api/v1/${path}`, {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify(payload),
            cache: "no-store",
        });
    } catch (error) {
        if (error instanceof Error) throw error;
        throw new Error("Unable to reach the server. Please try again.");
    }

    const result = await parseResponse<CheckoutResult>(response);

    if (!response.ok || !result.success) {
        // 402 carries the gateway message; 422 carries field-level errors.
        throw new Error(getErrorMessage(result, "Payment failed."));
    }

    return result.data;
}

/** Pays for the cart, or for one course when course_id is provided. */
export function payForCheckout(
    payload: CheckoutPayload,
): Promise<CheckoutResult> {
    return postCheckout("checkout", payload);
}

/** Buys a course for someone else using the dedicated gift checkout endpoint. */
export function payForGiftCheckout(
    payload: GiftCheckoutPayload,
): Promise<CheckoutResult> {
    return postCheckout("checkout/gift", payload);
}
