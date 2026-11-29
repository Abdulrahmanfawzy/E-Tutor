"use server";

import { requirePermission } from "@/lib/permissions/server";
import {
    addCourseToCart,
    applyCoupon,
    clearCart,
    getCart,
    mergeGuestCart,
    removeCoupon,
    removeCourseFromCart,
} from "../api/cart.api";
import type { CartData, CartMergeData } from "../types/cart-api.types";

/** Authenticated cart actions are student/instructor only; admins have no cart. */
async function requireCartAccess() {
    return requirePermission("useAuthenticatedCart");
}

export async function getCartAction(): Promise<CartData> {
    await requireCartAccess();
    return getCart();
}

export async function addCourseToCartAction(courseId: number): Promise<CartData> {
    await requireCartAccess();
    return addCourseToCart(courseId);
}

export async function removeCourseFromCartAction(
    courseId: number,
): Promise<CartData> {
    await requireCartAccess();
    return removeCourseFromCart(courseId);
}

export async function clearCartAction(): Promise<CartData> {
    await requireCartAccess();
    return clearCart();
}

export async function applyCouponAction(code: string): Promise<CartData> {
    await requireCartAccess();
    return applyCoupon(code);
}

export async function removeCouponAction(): Promise<CartData> {
    await requireCartAccess();
    return removeCoupon();
}

export async function mergeGuestCartAction(
    courseIds: number[],
): Promise<CartMergeData> {
    await requirePermission("mergeGuestCart");
    return mergeGuestCart(courseIds);
}
