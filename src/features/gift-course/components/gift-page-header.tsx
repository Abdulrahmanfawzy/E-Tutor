import { CourseBreadcrumb } from "@/components/common/course-breadcrumb";
import { useTranslations } from "next-intl";

interface GiftPageHeaderProps {
    title: string;
    current: string;
    /** Keeps every breadcrumb inside the course gift route. */
    redeemHref: string;
}

/** Shared gray header and breadcrumb for the gift redeem pages. */
export default function GiftPageHeader({
    title,
    current,
    redeemHref,
}: GiftPageHeaderProps) {
    const t = useTranslations("giftRedeem");

    return (
        <div className="flex w-full flex-col items-center gap-2 bg-gray-50 py-6">
            <span className="text-center text-xl font-semibold text-gray-900">
                {title}
            </span>

            <CourseBreadcrumb
                items={[
                    { label: t("home"), href: "/" },
                    { label: t("redeemGift"), href: redeemHref },
                    { label: current },
                ]}
            />
        </div>
    );
}
