"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

import { getCartAction } from "../actions/cart.action";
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
        isCourseInCart: (courseId: number | string) =>
            query.data?.items.some(
                (item) => String(item.course.id) === String(courseId),
            ) ?? false,
    };
}
