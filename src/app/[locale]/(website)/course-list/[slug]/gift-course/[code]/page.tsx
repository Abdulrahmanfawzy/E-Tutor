import GiftPageHeader from "@/features/gift-course/components/gift-page-header";
import GiftPreview from "@/features/gift-course/components/gift-preview";
import { GiftApiError, getGiftPreview } from "@/features/gift-course/api/gift.api";
import type { GiftPreviewData } from "@/features/gift-course/types/gift.types";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { connection } from "next/server";

export default async function GiftPreviewRoute({
    params,
}: {
    params: Promise<{ code: string; locale: string; slug: string }>;
}) {
    // The emailed link is public, but its data is per-code and must stay fresh.
    await connection();

    const { code, slug } = await params;
    const t = await getTranslations("giftRedeem");

    let gift: GiftPreviewData | null = null;

    try {
        gift = await getGiftPreview(code);
    } catch (error) {
        if (error instanceof GiftApiError && error.status === 404) {
            notFound();
        }

        console.error("Failed to load gift preview:", error);
    }

    const redeemHref = `/course-list/${slug}/gift-course/redeem`;

    return (
        <main className="min-h-screen bg-white">
            <GiftPageHeader
                title={t("previewTitle")}
                current={t("previewCurrent")}
                redeemHref={redeemHref}
            />

            <section className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:px-8">
                {gift ? (
                    <GiftPreview gift={gift} redeemHref={redeemHref} />
                ) : (
                    <div className="mx-auto w-full max-w-md rounded-sm border border-gray-100 bg-white px-5 py-10 text-center">
                        <p className="text-sm font-semibold text-gray-900">
                            {t("loadErrorTitle")}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                            {t("loadError")}
                        </p>
                    </div>
                )}
            </section>
        </main>
    );
}
