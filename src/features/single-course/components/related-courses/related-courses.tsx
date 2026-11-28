"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import CourseCard from "@/components/common/course-card";
import useGetRelatedCourses from "../../hooks/use-get-related-courses";
import { mapRelatedCourses } from "../../utils/related-courses.mapper";

interface RelatedCoursesProps {
    slug: string;
}

export default function RelatedCourses({
    slug,
}: RelatedCoursesProps) {
    const t = useTranslations("courseDetails.relatedCourses");

    const {
        data,
        isLoading,
        isError,
    } = useGetRelatedCourses(slug);

    const courses = data ? mapRelatedCourses(data).slice(0, 5) : [];

    return (
        <section className="space-y-6">
            {/* Section Header */}
            <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-semibold text-gray-900">
                    {t("title")}
                </h2>

                <Link
                    href="/course-list"
                    className="text-sm font-medium text-primary hover:underline"
                >
                    {t("viewAll")}
                </Link>
            </div>

            {/* Loading State */}
            {isLoading && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
                    {Array.from({ length: 5 }).map((_, index) => (
                        <div
                            key={index}
                            className="animate-pulse space-y-3"
                        >
                            <div className="aspect-video rounded-md bg-gray-200" />
                            <div className="h-4 w-3/4 rounded bg-gray-200" />
                            <div className="h-3 w-1/2 rounded bg-gray-200" />
                            <div className="h-4 w-1/3 rounded bg-gray-200" />
                        </div>
                    ))}
                </div>
            )}

            {/* Error State */}
            {isError && (
                <p className="text-sm text-red-500">
                    {t("error")}
                </p>
            )}

            {/* Empty State */}
            {!isLoading && !isError && courses.length === 0 && (
                <p className="text-sm text-gray-500">
                    {t("empty")}
                </p>
            )}

            {/* Related Courses */}
            {!isLoading && !isError && courses.length > 0 && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
                    {courses.map((course) => (
                        <CourseCard
                            key={course.id}
                            course={course}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}