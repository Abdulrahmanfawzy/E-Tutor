"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

import {
    addCourseToCartAction,
    getCartAction,
} from "../actions/cart.action";
import type { CartData } from "../types/cart-api.types";

export const cartQueryKey = ["cart"] as const;

/** Keeps the authenticated user's cart cached on the client. */
export function useCart() {
    const { status } = useSession();

    const query = useQuery<CartData, Error>({
        queryKey: cartQueryKey,
        queryFn: getCartAction,
        enabled: status === "authenticated",
        staleTime: 30_000,
    });

    return {
        ...query,
        isAuthenticated: status === "authenticated",
        isAuthLoading: status === "loading",
        isCourseInCart: (courseId: number | string) =>
            query.data?.items.some(
                (item) => String(item.course.id) === String(courseId),
            ) ?? false,
    };
}

/** Adds a course to the cart and immediately refreshes the cached cart. */
export function useAddToCart() {
    const queryClient = useQueryClient();

    return useMutation<CartData, Error, number>({
        mutationFn: (courseId) => addCourseToCartAction(courseId),
        onSuccess: (cart) => {
            queryClient.setQueryData(cartQueryKey, cart);
        },
    });
}
