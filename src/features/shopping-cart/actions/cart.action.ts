"use server";

import { getCart } from "../api/cart.api";
import type { CartData } from "../types/cart-api.types";

export async function getCartAction(): Promise<CartData> {
    return getCart();
}
