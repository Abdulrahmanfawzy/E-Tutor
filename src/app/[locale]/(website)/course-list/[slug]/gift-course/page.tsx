import AccessDenied from "@/components/common/access-denied";
import GiftCourseCheckout from "@/features/gift-course/components/gift-course-checkout";
import GiftCourseHeader from "@/features/gift-course/components/gift-course-header";
import { getCourseBySlug } from "@/features/single-course/api/course-details.api";
import type { CourseDetailsApiData } from "@/features/single-course/types/course-details.types";
import type { CartApiCourse } from "@/features/shopping-cart/types/cart-api.types";
import { redirect } from "@/i18n/navigation";
import { getCurrentRole } from "@/lib/permissions/server";
import { getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { notFound } from "next/navigation";

// The shared website header reads URL data, so this route must stay dynamic.
export const instant = false;

interface GiftCoursePageProps {
    params: Promise<{
        slug: string;
        locale: string;
    }>;
}

function toCheckoutCourse(course: CourseDetailsApiData): CartApiCourse {
    return {
        id: course.id,
        slug: course.slug,
        title: course.title,
        subtitle: course.subtitle,
        thumbnail_url: course.thumbnail_url,
        category: course.category,
        instructor: course.instructor,
        level: course.level,
        duration: course.duration,
        price: course.price,
        current_price: course.current_price,
        discount_percent: course.discount_percent,
        is_free: course.is_free,
        rating: course.rating,
        rating_count: course.rating_count,
        students_count: course.students_count,
        status: course.status,
        is_enrolled: course.viewer?.is_enrolled ?? false,
        in_cart: false,
        in_wishlist: course.viewer?.in_wishlist ?? false,
    };
}

export default async function GiftCoursePage({
    params,
}: GiftCoursePageProps) {
    // Gifting is per-user; exclude it from prerendering like checkout.
    await connection();

    const { slug, locale } = await params;

    // Gifting is student/instructor only; guests sign in and admins are blocked.
    const role = await getCurrentRole();
    if (role === "guest") {
        redirect({ href: "/login", locale });
    }

    if (role === "admin") {
        const t = await getTranslations("Permissions");
        return <AccessDenied message={t("adminGiftNotAllowed")} />;
    }

    const course = await getCourseBySlug(slug);

    if (!course) {
        notFound();
    }

    return (
        <main className="min-h-screen bg-white">
            <GiftCourseHeader courseTitle={course.title} slug={slug} />

            <section className="mx-auto w-full max-w-280 px-4 py-6 sm:px-6 lg:px-8">
                <GiftCourseCheckout
                    courseId={course.id}
                    course={toCheckoutCourse(course)}
                />
            </section>
        </main>
    );
}
