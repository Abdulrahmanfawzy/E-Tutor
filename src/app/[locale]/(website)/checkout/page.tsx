import AccessDenied from "@/components/common/access-denied";
import CheckoutPage from "@/features/checkout/components/checkout-page";
import { redirect } from "@/i18n/navigation";
import { getCurrentRole } from "@/lib/permissions/server";
import { getTranslations } from "next-intl/server";
import { connection } from "next/server";

type SearchParams = {
    course_id?: string | string[];
    coupon_code?: string | string[];
    gift?: string | string[];
};

function firstValue(value: string | string[] | undefined): string | undefined {
    return Array.isArray(value) ? value[0] : value;
}

export default async function CheckoutRoute({
    params,
    searchParams,
}: {
    params: Promise<{ locale: string }>;
    searchParams: Promise<SearchParams>;
}) {
    // Checkout is per-user; exclude it from prerendering under Cache Components.
    await connection();

    // Direct URL navigation is guarded on the server; UI checks are only a convenience.
    const { locale } = await params;
    const role = await getCurrentRole();
    if (role === "guest") {
        redirect({ href: "/login", locale });
    }

    if (role === "admin") {
        const t = await getTranslations("Permissions");
        return <AccessDenied message={t("adminCheckoutNotAllowed")} />;
    }

    const query = await searchParams;
    const courseId = Number(firstValue(query.course_id));

    return (
        <CheckoutPage
            courseId={
                Number.isInteger(courseId) && courseId > 0
                    ? courseId
                    : undefined
            }
            couponCode={firstValue(query.coupon_code)}
            gift={firstValue(query.gift) === "true"}
        />
    );
}
