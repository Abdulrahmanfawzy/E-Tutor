import "server-only";

import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import type {
    GiftApiResponse,
    GiftPreviewData,
    GiftRedeemResult,
} from "../types/gift.types";

export class GiftApiError extends Error {
    readonly status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = "GiftApiError";
        this.status = status;
    }
}

interface GiftErrorBody {
    message?: string | string[] | null;
    errors?: Record<string, string | string[]>;
}

function getErrorMessage(body: GiftErrorBody, fallback: string): string {
    if (typeof body.message === "string" && body.message) return body.message;

    if (Array.isArray(body.message) && body.message.length > 0) {
        return body.message[0];
    }

    for (const value of Object.values(body.errors ?? {})) {
        if (typeof value === "string" && value) return value;
        if (Array.isArray(value) && value.length > 0) return value[0];
    }

    return fallback;
}

async function parseGiftResponse<TData>(
    response: Response,
): Promise<GiftApiResponse<TData> & GiftErrorBody> {
    try {
        return (await response.json()) as GiftApiResponse<TData> & GiftErrorBody;
    } catch {
        throw new GiftApiError(
            "The server returned an unexpected response.",
            response.status,
        );
    }
}

/** Public preview for the emailed redeem link. No token is required. */
export async function getGiftPreview(code: string): Promise<GiftPreviewData> {
    let response: Response;

    try {
        response = await fetch(
            `${process.env.API}api/v1/gifts/${encodeURIComponent(code)}`,
            {
                method: "GET",
                headers: { Accept: "application/json" },
                cache: "no-store",
            },
        );
    } catch (error) {
        if (error instanceof Error) throw error;
        throw new Error("Unable to reach the server. Please try again.");
    }

    const result = await parseGiftResponse<GiftPreviewData>(response);

    if (!response.ok || !result.success) {
        throw new GiftApiError(
            getErrorMessage(result, "Failed to load this gift."),
            response.status,
        );
    }

    return result.data;
}

/** Redeems a gift code for the signed-in learner. */
export async function redeemGift(code: string): Promise<GiftRedeemResult> {
    const accessToken = await getAccessToken();

    if (!accessToken) {
        throw new GiftApiError("You must be signed in.", 401);
    }

    let response: Response;

    try {
        response = await fetch(`${process.env.API}api/v1/gifts/redeem`, {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ code }),
            cache: "no-store",
        });
    } catch (error) {
        if (error instanceof Error) throw error;
        throw new Error("Unable to reach the server. Please try again.");
    }

    const result = await parseGiftResponse<GiftRedeemResult>(response);

    if (!response.ok || !result.success) {
        throw new GiftApiError(
            getErrorMessage(result, "Failed to redeem this gift."),
            response.status,
        );
    }

    return result.data;
}
