"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { toast } from "sonner";

import { useRolePermissions } from "@/lib/permissions/client";
import {
    useCart,
    useClearCart,
    useRemoveFromCart,
} from "../hooks/use-cart";
import { useGuestCart } from "../hooks/use-guest-cart";
import { mapCartItemToCourse } from "../utils/cart.mapper";
import CartItemsList from "./cart-items-list";
import CartEmptyState from "./cart-empty-state";
import CartSkeleton from "./cart-skeleton";
import CartSummary from "./cart-summary";

export default function CartContent() {
    const t = useTranslations("ShoppingCart");
    const router = useRouter();
    const { role, status, canUseWishlist } = useRolePermissions();

    const {
        data: cart,
        isLoading: isCartLoading,
        isError,
    } = useCart();
    const { mutate: removeCourse } = useRemoveFromCart();
    const { mutate: clearCart, isPending: isClearing } = useClearCart();

    const guestCart = useGuestCart();
    const [removingIds, setRemovingIds] = useState<number[]>([]);

    const isGuest = role === "guest";
    const isAdminBlocked = role === "admin";
    const courses = isGuest
        ? guestCart.courses
        : (cart?.items ?? []).map(mapCartItemToCourse);
    const summary = isGuest ? guestCart.summary : cart?.summary;
    const isLoading = status === "loading" || (!isGuest && isCartLoading);

    const handleRemoveCourse = (courseId: number) => {
        if (removingIds.includes(courseId)) return;

        if (isGuest) {
            guestCart.remove(courseId);
            toast.success(t("courseRemoved"));
            return;
        }

        setRemovingIds((prev) => [...prev, courseId]);
        removeCourse(courseId, {
            onSuccess: () => toast.success(t("courseRemoved")),
            onError: (error) => toast.error(error.message),
            onSettled: () =>
                setRemovingIds((prev) => prev.filter((id) => id !== courseId)),
        });
    };

    const handleClearCart = () => {
        if (isGuest) {
            guestCart.clear();
            toast.success(t("cartCleared"));
            return;
        }

        clearCart(undefined, {
            onSuccess: () => toast.success(t("cartCleared")),
            onError: (error) => toast.error(error.message),
        });
    };

    const handleMoveToWishlist = () => {
        if (!canUseWishlist) {
            router.push("/login");
            return;
        }

        router.push("/student/wishlist");
    };

    if (isAdminBlocked) {
        return (
            <section className="mx-auto w-full max-w-[1180px] px-4 py-8">
                <p className="rounded-sm border border-gray-100 bg-white px-4 py-8 text-center text-sm text-gray-600">
                    {t("adminCartNotAllowed")}
                </p>
            </section>
        );
    }

    return (
        <section className="mx-auto w-full max-w-[1180px] px-4 py-8">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
                {t("cartTitle")} ({summary?.items_count ?? courses.length})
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
                        summary={summary}
                        coupon={isGuest ? null : cart?.coupon}
                    />
                </div>
            )}
        </section>
    );
}
