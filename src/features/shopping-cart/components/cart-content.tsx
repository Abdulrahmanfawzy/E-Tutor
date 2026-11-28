"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
    useCart,
    useClearCart,
    useRemoveFromCart,
} from "../hooks/use-cart";
import { mapCartItemToCourse } from "../utils/cart.mapper";
import CartItemsList from "./cart-items-list";
import CartSummary from "./cart-summary";

export default function CartContent() {
    const t = useTranslations("ShoppingCart");
    const { data: cart, isLoading, isError } = useCart();
    const { mutate: removeCourse, isPending: isRemoving } = useRemoveFromCart();
    const { mutate: clearCart, isPending: isClearing } = useClearCart();

    const courses = (cart?.items ?? []).map(mapCartItemToCourse);

    const handleRemoveCourse = (courseId: number) => {
        removeCourse(courseId, {
            onSuccess: () => toast.success(t("courseRemoved")),
            onError: (error) => toast.error(error.message),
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
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-gray-900">
                    {t("cartTitle")} ({cart?.summary.items_count ?? courses.length})
                </h2>

                {courses.length > 0 && (
                    <Button
                        variant="outline"
                        onClick={handleClearCart}
                        disabled={isClearing || isRemoving}
                        className="h-8 rounded-sm px-3 text-[10px] font-normal cursor-pointer text-gray-600 hover:text-[#FF6636]"
                    >
                        {isClearing ? t("clearingCart") : t("clearCart")}
                    </Button>
                )}
            </div>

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
