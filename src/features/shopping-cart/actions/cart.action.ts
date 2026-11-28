"use server";

import {
    addCourseToCart,
    clearCart,
    getCart,
    removeCourseFromCart,
} from "../api/cart.api";
import type { CartData } from "../types/cart-api.types";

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
