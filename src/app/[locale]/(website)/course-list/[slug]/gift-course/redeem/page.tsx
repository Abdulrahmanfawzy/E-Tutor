import AccessDenied from "@/components/common/access-denied";
import GiftPageHeader from "@/features/gift-course/components/gift-page-header";
import GiftRedeemForm from "@/features/gift-course/components/gift-redeem-form";
import { redirect } from "@/i18n/navigation";
import { getCurrentRole } from "@/lib/permissions/server";
import { getTranslations } from "next-intl/server";
import { connection } from "next/server";

type SearchParams = {
    code?: string | string[];
};

function firstValue(value: string | string[] | undefined): string {
    const first = Array.isArray(value) ? value[0] : value;
    return first ?? "";
}

export default async function GiftRedeemRoute({
    params,
    searchParams,
}: {
    params: Promise<{ locale: string; slug: string }>;
    searchParams: Promise<SearchParams>;
}) {
    // The guard reads the session, so this page is request-time only.
    await connection();

    const { locale, slug } = await params;
    const role = await getCurrentRole();

    if (role === "guest") {
        redirect({ href: "/login", locale });
    }

    if (role === "admin") {
        const permissionsT = await getTranslations("Permissions");
        return (
            <AccessDenied
                message={permissionsT("adminRedeemNotAllowed")}
            />
        );
    }

    const t = await getTranslations("giftRedeem");
    const query = await searchParams;
    const redeemHref = `/course-list/${slug}/gift-course/redeem`;

    return (
        <main className="min-h-screen bg-white">
            <GiftPageHeader
                title={t("title")}
                current={t("redeemGift")}
                redeemHref={redeemHref}
            />

            <section className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:px-8">
                <GiftRedeemForm initialCode={firstValue(query.code) ?? ""} />
            </section>
        </main>
    );
}
