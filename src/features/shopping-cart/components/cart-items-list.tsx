"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { CartCourse } from "../types/cart.types";
import CartItemRow from "./cart-item-row";

const ITEMS_PER_PAGE = 3;

interface CartItemsListProps {
    courses: CartCourse[];
    onRemove: (id: number) => void;
    onMoveToWishlist: (id: number) => void;
    onClearCart: () => void;
    isClearing?: boolean;
    movingId: number | null;
    removingIds?: number[];
}

export default function CartItemsList({
    courses,
    onRemove,
    onMoveToWishlist,
    onClearCart,
    isClearing = false,
    movingId,
    removingIds = [],
}: CartItemsListProps) {
    const t = useTranslations("ShoppingCart");
    const [showAll, setShowAll] = useState(false);

    const visibleCourses = showAll ? courses : courses.slice(0, ITEMS_PER_PAGE);
    const hiddenCount = courses.length - visibleCourses.length;
    const canToggle = courses.length > ITEMS_PER_PAGE;

    return (
        <div className="overflow-hidden border border-gray-100 rounded-sm">
            {/* Table Header */}
            <div className="hidden grid-cols-[minmax(0,1fr)_100px_120px] border-b border-gray-100 bg-white px-4 py-3 text-[10px] uppercase text-gray-500 sm:grid">
                <span>{t("course")}</span>
                <span>{t("prices")}</span>
                <span>{t("action")}</span>
            </div>

            {courses.length > 0 ? (
                visibleCourses.map((course) => (
                    <CartItemRow
                        key={course.id}
                        course={course}
                        onRemove={onRemove}
                        onMoveToWishlist={onMoveToWishlist}
                        isRemoving={removingIds.includes(course.id)}
                        isMoving={movingId === course.id}
                        disableRemove={isClearing || movingId !== null}
                        disableMove={isClearing || movingId !== null || removingIds.length > 0}
                    />
                ))
            ) : (
                <div className="py-12 text-center text-sm text-gray-500">
                    {t("emptyCart")}
                </div>
            )}

            {courses.length > 0 && (
                <div className="flex items-center justify-between gap-3 border-t border-gray-100 bg-white px-4 py-3">
                    {canToggle ? (
                        <Button
                            variant="ghost"
                            onClick={() => setShowAll((prev) => !prev)}
                            className="h-8 px-0 text-[10px] font-normal cursor-pointer text-[#FF6636] hover:bg-transparent hover:text-[#e95729]"
                        >
                            {showAll
                                ? t("showLess")
                                : t("showMore", { count: hiddenCount })}
                        </Button>
                    ) : (
                        <span />
                    )}

                    <Button
                        variant="outline"
                        onClick={onClearCart}
                        disabled={isClearing || movingId !== null || removingIds.length > 0}
                        className="h-8 rounded-sm px-3 text-[10px] font-normal cursor-pointer text-gray-600 hover:text-[#FF6636]"
                    >
                        {isClearing ? t("clearingCart") : t("clearCart")}
                    </Button>
                </div>
            )}
        </div>
    );
}
