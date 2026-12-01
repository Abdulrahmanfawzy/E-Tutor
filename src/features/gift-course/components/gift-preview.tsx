"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import defaultCourseImage from "@/assets/images/course-thumbnail.svg";
import { CheckCircle2, Gift, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { useRolePermissions } from "@/lib/permissions/client";
import { useGiftRedeem } from "../hooks/use-gift-redeem";
import type { GiftPreviewData } from "../types/gift.types";

interface GiftPreviewProps {
    gift: GiftPreviewData;
    /** Redeem route scoped to the same course gift folder. */
    redeemHref: string;
}

/** Public gift preview from the emailed link, with in-place redemption. */
export default function GiftPreview({ gift, redeemHref }: GiftPreviewProps) {
    const t = useTranslations("giftRedeem");
    const permissionsT = useTranslations("Permissions");
    const { status: authStatus, canGiftCourse, isAdmin } = useRolePermissions();
    const redeem = useGiftRedeem();
    const isRedeemed = gift.status === "redeemed";

    const errorMessage =
        redeem.isError || (redeem.data && !redeem.data.ok)
            ? redeem.data && !redeem.data.ok
                ? t(`errors.${redeem.data.code}`)
                : t("errors.unavailable")
            : null;

    return (
        <div className="mx-auto grid w-full max-w-[980px] grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
            <section className="overflow-hidden rounded-sm border border-gray-100 bg-white">
                <div className="relative aspect-video w-full bg-gray-100">
                    <Image
                        src={gift.course.thumbnail_url || defaultCourseImage.src}
                        alt={gift.course.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 640px"
                        className="object-cover"
                    />
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0EB] px-3 py-1 text-[11px] font-medium text-[#FF6636]">
                            <Gift size={13} />
                            {t("giftBadge")}
                        </span>

                        <span
                            className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                                isRedeemed
                                    ? "bg-gray-100 text-gray-600"
                                    : "bg-green-50 text-green-700"
                            }`}
                        >
                            {isRedeemed ? t("status.redeemed") : t("status.sent")}
                        </span>
                    </div>

                    <h1 className="text-xl font-semibold leading-snug text-gray-900 sm:text-2xl">
                        {gift.course.title}
                    </h1>

                    <p className="text-xs text-gray-500">
                        {t("courseBy")} {gift.course.instructor.name}
                    </p>

                    {gift.message && (
                        <blockquote className="rounded-sm border-r-2 border-[#FF6636] bg-gray-50 px-4 py-3 text-sm italic leading-relaxed text-gray-700">
                            “{gift.message}”
                        </blockquote>
                    )}
                </div>
            </section>

            <aside className="space-y-4">
                <section className="rounded-sm border border-gray-100 bg-white p-5">
                    <h2 className="text-sm font-semibold text-gray-900">
                        {t("detailsTitle")}
                    </h2>

                    <dl className="mt-4 space-y-3 text-xs">
                        <div>
                            <dt className="text-gray-500">{t("codeLabel")}</dt>
                            <dd className="mt-0.5 break-all font-mono font-medium tracking-wide text-gray-900">
                                {gift.code}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-gray-500">{t("fromLabel")}</dt>
                            <dd className="mt-0.5 text-gray-900">
                                {gift.from}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-gray-500">
                                {t("recipientLabel")}
                            </dt>
                            <dd className="mt-0.5 text-gray-900">
                                {gift.recipient_name}
                            </dd>
                        </div>

                        <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                            <dt className="text-gray-500">{t("priceLabel")}</dt>
                            <dd className="font-semibold text-gray-900">
                                ${gift.course.current_price.toFixed(2)}
                            </dd>
                        </div>
                    </dl>

                    {errorMessage && (
                        <p
                            role="alert"
                            className="mt-4 rounded-sm bg-red-50 px-3 py-2 text-[11px] text-red-600"
                        >
                            {errorMessage}
                        </p>
                    )}

                    <div className="mt-5">
                        {isRedeemed ? (
                            <p className="flex items-center gap-2 rounded-sm bg-green-50 px-3 py-2.5 text-xs text-green-700">
                                <CheckCircle2 size={15} />
                                {t("alreadyRedeemedNote")}
                            </p>
                        ) : isAdmin ? (
                            <p className="rounded-sm bg-gray-50 px-3 py-2.5 text-xs text-gray-600">
                                {permissionsT("adminGiftNotAllowed")}
                            </p>
                        ) : authStatus === "unauthenticated" ? (
                            <div className="space-y-3">
                                <p className="text-xs text-gray-500">
                                    {t("signInToRedeem")}
                                </p>
                                <Link href="/login">
                                    <Button className="h-10 w-full rounded-sm bg-[#FF6636] text-sm text-white hover:bg-[#E85528]">
                                        {t("signIn")}
                                    </Button>
                                </Link>
                            </div>
                        ) : authStatus === "loading" ? (
                            <Button
                                disabled
                                className="h-10 w-full rounded-sm bg-[#FF6636] text-sm text-white opacity-60"
                            >
                                <Loader2 size={15} className="animate-spin" />
                                {t("redeeming")}
                            </Button>
                        ) : canGiftCourse ? (
                            <Button
                                type="button"
                                disabled={redeem.isPending}
                                onClick={() => redeem.mutate(gift.code)}
                                className="h-10 w-full rounded-sm bg-[#FF6636] text-sm text-white hover:bg-[#E85528] disabled:opacity-60"
                            >
                                {redeem.isPending ? (
                                    <>
                                        <Loader2
                                            size={15}
                                            className="animate-spin"
                                        />
                                        {t("redeeming")}
                                    </>
                                ) : (
                                    t("redeemButton")
                                )}
                            </Button>
                        ) : (
                            <p className="rounded-sm bg-gray-50 px-3 py-2.5 text-xs text-gray-600">
                                {t("errors.unauthorized")}
                            </p>
                        )}
                    </div>
                </section>

                <Link
                    href={redeemHref}
                    className="block text-center text-xs text-[#FF6636] hover:underline"
                >
                    {t("redeemAnother")}
                </Link>
            </aside>
        </div>
    );
}
