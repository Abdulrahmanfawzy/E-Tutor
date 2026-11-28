import "server-only";

import type {
    CartApiResponse,
    CartData,
    CartMergeData,
} from "../types/cart-api.types";
import { normalizeCourseIds } from "../utils/guest-cart";

interface CartErrorResponse {
    message?: string | string[] | null;
    errors?: Record<string, string | string[]>;
}

function getErrorMessage(payload: CartErrorResponse, fallback: string): string {
    if (typeof payload.message === "string" && payload.message) {
        return payload.message;
    }

    if (Array.isArray(payload.message) && payload.message.length > 0) {
        return payload.message[0];
    }

    for (const value of Object.values(payload.errors ?? {})) {
        if (typeof value === "string" && value) {
            return value;
        }

        if (Array.isArray(value) && value.length > 0) {
            return value[0];
        }
    }

    return fallback;
}

async function parseResponse<TData = CartData>(
    response: Response,
): Promise<CartApiResponse<TData> & CartErrorResponse> {
    try {
        return (await response.json()) as CartApiResponse<TData> &
            CartErrorResponse;
    } catch {
        throw new Error("The server returned an unexpected response.");
    }
}

/** Fetches the authenticated user's cart from the backend. */
export async function getCart(): Promise<CartData> {
    // const accessToken = await getAccessToken();

    const accessToken = process.env.TOKEN;
    // console.log('access token => ', accessToken1)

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

    const result = await parseResponse(response);

    if (!response.ok || !result.success) {
        throw new Error(
            getErrorMessage(result, "Failed to retrieve the cart."),
        );
    }

    return result.data;
}

/** Adds a published course to the authenticated user's cart. */
export async function addCourseToCart(courseId: number): Promise<CartData> {
    // const accessToken1 = await getAccessToken();
    const accessToken = process.env.TOKEN;


    if (!accessToken) {
        throw new Error("You must be signed in to add a course to your cart.");
    }

    let response: Response;

    try {
        response = await fetch(`${process.env.API}api/v1/cart`, {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ course_id: courseId }),
            cache: "no-store",
        });
    } catch (error) {
        console.error("Failed to add course to cart:", error);
        throw new Error("Unable to reach the server. Please try again.");
    }

    const result = await parseResponse(response);

    if (!response.ok || !result.success) {
        throw new Error(
            getErrorMessage(result, "Failed to add the course to your cart."),
        );
    }

    return result.data;
}

/** Removes a course from the cart using its numeric course id. */
export async function removeCourseFromCart(courseId: number): Promise<CartData> {
    const accessToken = process.env.TOKEN;

    if (!accessToken) {
        throw new Error("You must be signed in to update your cart.");
    }

    let response: Response;

    try {
        response = await fetch(
            `${process.env.API}api/v1/cart/${encodeURIComponent(String(courseId))}`,
            {
                method: "DELETE",
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                cache: "no-store",
            },
        );
    } catch (error) {
        console.error("Failed to remove course from cart:", error);
        throw new Error("Unable to reach the server. Please try again.");
    }

    const result = await parseResponse(response);

    if (!response.ok || !result.success) {
        throw new Error(
            getErrorMessage(result, "Failed to remove the course from your cart."),
        );
    }

    return result.data;
}

/** Empties the cart and drops the applied coupon. */
export async function clearCart(): Promise<CartData> {
    const accessToken = process.env.TOKEN;

    if (!accessToken) {
        throw new Error("You must be signed in to clear your cart.");
    }

    let response: Response;

    try {
        response = await fetch(`${process.env.API}api/v1/cart`, {
            method: "DELETE",
            headers: {
                Accept: "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            cache: "no-store",
        });
    } catch (error) {
        console.error("Failed to clear cart:", error);
        throw new Error("Unable to reach the server. Please try again.");
    }

    const result = await parseResponse(response);

    if (!response.ok || !result.success) {
        throw new Error(getErrorMessage(result, "Failed to clear your cart."));
    }

    return result.data;
}

/** Applies a coupon code and returns the cart with recalculated totals. */
export async function applyCoupon(code: string): Promise<CartData> {
    const accessToken = process.env.TOKEN;

    if (!accessToken) {
        throw new Error("You must be signed in to apply a coupon.");
    }

    let response: Response;

    try {
        response = await fetch(`${process.env.API}api/v1/cart/coupon`, {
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
        console.error("Failed to apply coupon:", error);
        throw new Error("Unable to reach the server. Please try again.");
    }

    const result = await parseResponse(response);

    if (!response.ok || !result.success) {
        throw new Error(getErrorMessage(result, "Failed to apply the coupon."));
    }

    return result.data;
}

/** Removes the coupon currently applied to the cart. */
export async function removeCoupon(): Promise<CartData> {
    const accessToken = process.env.TOKEN;

    if (!accessToken) {
        throw new Error("You must be signed in to remove a coupon.");
    }

    let response: Response;

    try {
        response = await fetch(`${process.env.API}api/v1/cart/coupon`, {
            method: "DELETE",
            headers: {
                Accept: "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            cache: "no-store",
        });
    } catch (error) {
        console.error("Failed to remove coupon:", error);
        throw new Error("Unable to reach the server. Please try again.");
    }

    const result = await parseResponse(response);

    if (!response.ok || !result.success) {
        throw new Error(getErrorMessage(result, "Failed to remove the coupon."));
    }

    return result.data;
}

/** Merges the guest cart ids into the signed-in user's cart. */
export async function mergeGuestCart(courseIds: number[]): Promise<CartMergeData> {
    const ids = normalizeCourseIds(courseIds);
    const accessToken = process.env.TOKEN;

    if (!accessToken) {
        throw new Error("You must be signed in to merge your cart.");
    }

    let response: Response;

    try {
        response = await fetch(`${process.env.API}api/v1/cart/merge`, {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ course_ids: ids }),
            cache: "no-store",
        });
    } catch (error) {
        console.error("Failed to merge guest cart:", error);
        throw new Error("Unable to reach the server. Please try again.");
    }

    const result = await parseResponse<CartMergeData>(response);

    if (!response.ok || !result.success) {
        throw new Error(getErrorMessage(result, "Failed to merge your cart."));
    }

    return result.data;
}
