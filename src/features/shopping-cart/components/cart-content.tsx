"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
    useCart,
    useClearCart,
    useRemoveFromCart,
} from "../hooks/use-cart";
import { mapCartItemToCourse } from "../utils/cart.mapper";
import CartItemsList from "./cart-items-list";
import CartEmptyState from "./cart-empty-state";
import CartSkeleton from "./cart-skeleton";
import CartSummary from "./cart-summary";

export default function CartContent() {
    const t = useTranslations("ShoppingCart");
    const { data: cart, isLoading, isError } = useCart();
    const { mutate: removeCourse } = useRemoveFromCart();
    const { mutate: clearCart, isPending: isClearing } = useClearCart();
    const [removingIds, setRemovingIds] = useState<number[]>([]);

    const courses = (cart?.items ?? []).map(mapCartItemToCourse);

    const handleRemoveCourse = (courseId: number) => {
        if (removingIds.includes(courseId)) return;

        setRemovingIds((prev) => [...prev, courseId]);
        removeCourse(courseId, {
            onSuccess: () => toast.success(t("courseRemoved")),
            onError: (error) => toast.error(error.message),
            onSettled: () =>
                setRemovingIds((prev) => prev.filter((id) => id !== courseId)),
        });
    };

    const handleClearCart = () => {
        clearCart(undefined, {
            onSuccess: () => toast.success(t("cartCleared")),
            onError: (error) => toast.error(error.message),
        });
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
                <div aria-busy="true">
                    <CartSkeleton />
                </div>
            ) : isError ? (
                <p className="py-12 text-center text-sm text-red-500">
                    {t("cartError")}
                </p>
            ) : courses.length === 0 ? (
                <CartEmptyState />
            ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
                    <CartItemsList
                        courses={courses}
                        onRemove={handleRemoveCourse}
                        onMoveToWishlist={handleMoveToWishlist}
                        onClearCart={handleClearCart}
                        isClearing={isClearing}
                        removingIds={removingIds}
                    />

                    <CartSummary
                        courses={courses}
                        summary={cart?.summary}
                        coupon={cart?.coupon}
                    />
                </div>
            )}
        </section>
    );
}
