"use server";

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

export async function getCartAction(): Promise<CartData> {
    return getCart();
}

export async function addCourseToCartAction(courseId: number): Promise<CartData> {
    return addCourseToCart(courseId);
}

export async function removeCourseFromCartAction(
    courseId: number,
): Promise<CartData> {
    return removeCourseFromCart(courseId);
}

export async function clearCartAction(): Promise<CartData> {
    return clearCart();
}

export async function applyCouponAction(code: string): Promise<CartData> {
    return applyCoupon(code);
}

export async function removeCouponAction(): Promise<CartData> {
    return removeCoupon();
}

export async function mergeGuestCartAction(
    courseIds: number[],
): Promise<CartMergeData> {
    return mergeGuestCart(courseIds);
}
