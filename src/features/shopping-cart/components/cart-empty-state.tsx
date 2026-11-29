"use client";

import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShoppingBag, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";

/** Dedicated state for an empty cart with a clear path back to the catalogue. */
export default function CartEmptyState() {
    const t = useTranslations("ShoppingCart");

    return (
        <section className="relative overflow-hidden rounded-sm border border-gray-100 bg-white">
            <div className="pointer-events-none absolute -start-16 -top-16 size-56 rounded-full bg-[#FFF0EB] blur-3xl" />
            <div className="pointer-events-none absolute -end-20 -bottom-20 size-64 rounded-full bg-orange-50 blur-3xl" />

            <div className="relative flex flex-col items-center px-4 py-16 text-center sm:py-20">
                <div className="relative mb-6 grid size-24 place-items-center rounded-full bg-gradient-to-br from-[#FF6636] to-[#FF9A6C] shadow-lg shadow-orange-200">
                    <ShoppingBag
                        className="size-11 text-white"
                        strokeWidth={1.5}
                    />

                    <span className="absolute -end-1 -top-1 grid size-8 place-items-center rounded-full bg-white shadow-md">
                        <Sparkles className="size-4 text-[#FF6636]" />
                    </span>
                </div>

                <h3 className="text-lg font-semibold text-gray-900">
                    {t("emptyCartTitle")}
                </h3>

                <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
                    {t("emptyCartDescription")}
                </p>

                <Link href="/course-list" className="mt-6">
                    <Button className="h-11 gap-2 rounded-sm bg-[#FF6636] px-6 text-sm text-white hover:bg-[#E85528]">
                        {t("browseCourses")}
                        <ArrowRight className="size-4 rtl:rotate-180" />
                    </Button>
                </Link>
            </div>
        </section>
    );
}
