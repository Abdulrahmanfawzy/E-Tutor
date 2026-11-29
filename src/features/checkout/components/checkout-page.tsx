"use client";

import { CourseBreadcrumb } from "@/components/common/course-breadcrumb";
import { useTranslations } from "next-intl";

import { useCheckoutRedirect } from "../hooks/use-checkout-redirect";
import CheckoutForm from "./checkout-form";

interface CheckoutPageProps {
    courseId?: number;
    couponCode?: string;
    gift?: boolean;
}

export default function CheckoutPage({
    courseId,
    couponCode,
    gift = false,
}: CheckoutPageProps) {
    const t = useTranslations("Checkout");
    const redirect = useCheckoutRedirect();

    return (
        <main className="min-h-screen bg-white">
            <div className="flex flex-col items-center gap-2 bg-gray-50 py-6">
                <h1 className="text-center text-xl font-semibold text-gray-900">
                    {t("pageTitle")}
                </h1>

                <CourseBreadcrumb
                    items={[
                        { label: t("home"), href: "/" },
                        { label: t("shoppingCart"), href: "/cart" },
                        { label: t("pageTitle") },
                    ]}
                />
            </div>

            <section className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8">
                <CheckoutForm
                    courseId={courseId}
                    couponCode={couponCode}
                    gift={gift}
                    onSuccess={redirect}
                />
            </section>
        </main>
    );
}
