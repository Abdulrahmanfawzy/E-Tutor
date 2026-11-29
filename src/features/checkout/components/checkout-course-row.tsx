"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";

import type { CartApiCourse } from "@/features/shopping-cart/types/cart-api.types";

export default function CheckoutCourseRow({
    course,
}: {
    course: CartApiCourse;
}) {
    const t = useTranslations("Checkout");

    return (
        <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3 last:border-b-0">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-sm bg-gray-100">
                <Image
                    src={course.thumbnail_url}
                    alt={course.title}
                    fill
                    sizes="56px"
                    className="object-cover"
                />
            </div>

            <div className="min-w-0 flex-1">
                <p className="text-[10px] text-gray-400">
                    {t("courseBy")} {course.instructor.name}
                </p>

                <h3 className="mt-0.5 line-clamp-2 text-xs font-medium text-gray-900">
                    {course.title}
                </h3>
            </div>

            <div className="shrink-0 text-end">
                <span className="block text-xs font-medium text-gray-900">
                    ${course.current_price.toFixed(2)}
                </span>

                {course.current_price < course.price && (
                    <span className="mt-0.5 block text-[10px] text-gray-400 line-through">
                        ${course.price.toFixed(2)}
                    </span>
                )}
            </div>
        </div>
    );
}
