import "server-only";

import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import type { CartApiResponse, CartData } from "../types/cart-api.types";

/** Fetches the authenticated user's cart from the backend. */
export async function getCart(): Promise<CartData> {
    const accessToken = await getAccessToken();

    if (!accessToken) {
        throw new Error("You must be signed in to view your cart.");
    }

    const response = await fetch(`${process.env.API}api/v1/cart`, {
        method: "GET",
        headers: {
            Accept: "application/json",
            Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
    });

    const result: CartApiResponse = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Failed to retrieve the cart.");
    }

    return result.data;
}
