"use client";

import Image from "next/image";
import { Star } from "lucide-react";
import { useTranslations } from "next-intl";

import type { CartApiCourse } from "@/features/shopping-cart/types/cart-api.types";

export default function CheckoutCourseRow({
    course,
}: {
    course: CartApiCourse;
}) {
    const t = useTranslations("Checkout");

    return (
        <div className="grid grid-cols-[80px_minmax(0,1fr)_auto] items-center gap-3 border-b border-gray-100 p-4 last:border-b-0">
            <div className="relative size-[80px] overflow-hidden rounded-sm">
                <Image
                    src={course.thumbnail_url}
                    alt={course.title}
                    fill
                    sizes="80px"
                    className="object-cover"
                />
            </div>

            <div className="min-w-0 space-y-1">
                <h3 className="line-clamp-2 text-xs font-medium text-gray-900">
                    {course.title}
                </h3>

                <p className="text-[10px] text-gray-400">
                    {t("courseBy")} {course.instructor.name}
                </p>

                <div className="flex items-center gap-1 text-[10px]">
                    <Star
                        size={11}
                        className="fill-[#FF6636] text-[#FF6636]"
                    />
                    <span className="font-medium text-gray-700">
                        {course.rating}
                    </span>
                    <span className="text-gray-400">
                        ({course.rating_count} {t("review")})
                    </span>
                </div>
            </div>

            <div className="text-end">
                <span className="text-sm font-medium text-[#FF6636]">
                    ${course.current_price.toFixed(2)}
                </span>

                {course.current_price < course.price && (
                    <span className="mt-1 block text-[10px] text-gray-400 line-through">
                        ${course.price.toFixed(2)}
                    </span>
                )}
            </div>
        </div>
    );
}
