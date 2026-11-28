"use server";

import { addCourseToCart, getCart } from "../api/cart.api";
import type { CartData } from "../types/cart-api.types";

export async function getCartAction(): Promise<CartData> {
    return getCart();
}

export async function addCourseToCartAction(courseId: number): Promise<CartData> {
    return addCourseToCart(courseId);
}
