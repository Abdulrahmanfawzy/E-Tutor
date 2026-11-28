"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { useCart } from "../hooks/use-cart";
import { mapCartItemToCourse } from "../utils/cart.mapper";
import CartItemsList from "./cart-items-list";
import CartSummary from "./cart-summary";

export default function CartContent() {
    const t = useTranslations("ShoppingCart");
    const { data: cart, isLoading, isError } = useCart();

    // No remove endpoint yet, so removals are local until the cart data changes.
    const [removed, setRemoved] = useState<{
        cart: typeof cart;
        ids: number[];
    }>({ cart, ids: [] });

    const removedIds = removed.cart === cart ? removed.ids : [];

    const courses = (cart?.items ?? [])
        .filter((item) => !removedIds.includes(item.course.id))
        .map(mapCartItemToCourse);

    const handleRemoveCourse = (id: number) => {
        setRemoved({ cart, ids: [...removedIds, id] });
    };

    const handleMoveToWishlist = (id: number) => {
        console.log("Move to wishlist:", id);
    };

    return (
        <section className="mx-auto w-full max-w-[1180px] px-4 py-8">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
                {t("cartTitle")} ({cart?.summary.items_count ?? courses.length})
            </h2>

            {isLoading ? (
                <p className="py-12 text-center text-sm text-gray-500">
                    {t("loadingCart")}
                </p>
            ) : isError ? (
                <p className="py-12 text-center text-sm text-red-500">
                    {t("cartError")}
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
                    <CartItemsList
                        courses={courses}
                        onRemove={handleRemoveCourse}
                        onMoveToWishlist={handleMoveToWishlist}
                    />

                    <CartSummary courses={courses} summary={cart?.summary} />
                </div>
            )}
        </section>
    );
}
