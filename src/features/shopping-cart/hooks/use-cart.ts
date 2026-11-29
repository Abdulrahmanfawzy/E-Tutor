"use client";

import {
    type QueryClient,
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import { useRolePermissions } from "@/lib/permissions/client";

import {
    addCourseToCartAction,
    applyCouponAction,
    clearCartAction,
    getCartAction,
    mergeGuestCartAction,
    removeCouponAction,
    removeCourseFromCartAction,
} from "../actions/cart.action";
import type { CartData, CartMergeData } from "../types/cart-api.types";
import { clearGuestCart } from "../utils/guest-cart";

export const cartQueryKey = ["cart"] as const;

/** Cart contents change what checkout can buy, so drop cached summaries too. */
function invalidateCheckoutSummary(queryClient: QueryClient) {
    return queryClient.invalidateQueries({ queryKey: ["checkout-summary"] });
}

function useCartMutation<TVariables, TData extends CartData = CartData>(
    mutationFn: (variables: TVariables) => Promise<TData>,
    onMutated?: (cart: TData) => void,
) {
    const queryClient = useQueryClient();

    return useMutation<TData, Error, TVariables>({
        mutationFn,
        onSuccess: (cart) => {
            queryClient.setQueryData(cartQueryKey, cart);
            invalidateCheckoutSummary(queryClient);
            onMutated?.(cart);
        },
    });
}

/** Keeps the authenticated user's cart cached on the client. */
export function useCart() {
    const { canUseAuthenticatedCart, status } = useRolePermissions();

    const query = useQuery<CartData, Error>({
        queryKey: cartQueryKey,
        queryFn: getCartAction,
        enabled: canUseAuthenticatedCart,
        staleTime: 30_000,
    });

    return {
        ...query,
        isAuthenticated: canUseAuthenticatedCart,
        isAuthLoading: status === "loading",
        isCourseInCart: (courseId: number | string) =>
            query.data?.items.some(
                (item) => String(item.course.id) === String(courseId),
            ) ?? false,
    };
}

/** Adds a course to the cart and immediately refreshes the cached cart. */
export function useAddToCart() {
    return useCartMutation<number>((courseId) =>
        addCourseToCartAction(courseId),
    );
}

/** Removes a course from the cart after its exit animation finishes. */
export function useRemoveFromCart() {
    const queryClient = useQueryClient();

    return useMutation<CartData, Error, number>({
        mutationFn: (courseId) => removeCourseFromCartAction(courseId),
        onSuccess: async (cart) => {
            // Let the row animate out before it unmounts from the cached cart.
            await new Promise((resolve) => setTimeout(resolve, 260));
            queryClient.setQueryData(cartQueryKey, cart);
            invalidateCheckoutSummary(queryClient);
        },
    });
}

/** Empties the cart and updates the shared cache. */
export function useClearCart() {
    return useCartMutation<void>(() => clearCartAction());
}

/** Applies a coupon and refreshes the cart totals in the shared cache. */
export function useApplyCoupon() {
    return useCartMutation<string>((code) => applyCouponAction(code));
}

/** Removes the applied coupon and refreshes the shared cart cache. */
export function useRemoveCoupon() {
    return useCartMutation<void>(() => removeCouponAction());
}

/** Merges the localStorage guest cart after sign-in, then clears it. */
export function useMergeGuestCart() {
    return useCartMutation<number[], CartMergeData>(
        (courseIds) => mergeGuestCartAction(courseIds),
        () => clearGuestCart(),
    );
}
