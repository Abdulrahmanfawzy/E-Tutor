import { CourseBreadcrumb } from "@/components/common/course-breadcrumb";
import { useTranslations } from "next-intl";

interface GiftCourseHeaderProps {
    courseTitle: string;
    slug: string;
}

const GiftCourseHeader = ({ courseTitle, slug }: GiftCourseHeaderProps) => {
    const t = useTranslations("giftCourse");

    return (
        <div className="flex w-full flex-col items-center gap-2 bg-gray-50 py-6">
            <span className="text-center text-xl font-semibold text-gray-900">
                {t("title")}
            </span>

            <CourseBreadcrumb
                items={[
                    { label: t("home"), href: "/" },
                    { label: t("courses"), href: "/course-list" },
                    {
                        label: courseTitle,
                        href: `/course-list/${slug}`,
                    },
                    { label: t("title") },
                ]}
            />
        </div>
    );
};

export default GiftCourseHeader;
