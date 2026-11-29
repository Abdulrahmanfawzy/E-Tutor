
import AccessDenied from "@/components/common/access-denied";
import GiftCourseHeader from "@/features/gift-course/components/gift-course-header";
import { getCourseBySlug } from "@/features/single-course/api/course-details.api";
import { redirect } from "@/i18n/navigation";
import { getCurrentRole } from "@/lib/permissions/server";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

interface GiftCoursePageProps {
  params: Promise<{
    slug: string;
    locale: string;
  }>;
}

export default async function GiftCoursePage({
  params,
}: GiftCoursePageProps) {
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
    <>
      <GiftCourseHeader
        courseTitle={course.title}
        slug={slug}
      />
    </>
  );
}
