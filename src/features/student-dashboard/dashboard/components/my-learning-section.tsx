"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import DashboardCourseCard from "@/components/common/dashboard-course-card/dashboard-course-card";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import type { DashboardCourse } from "@/components/common/dashboard-course-card/dashboard-course-card";

interface MyLearningSectionProps {
    courses: DashboardCourse[];
    firstName: string;
}

export default function MyLearningSection({
    courses,
    firstName,
}: MyLearningSectionProps) {
    const t = useTranslations("studentDashboard");

    return (
        <Carousel
            opts={{
                align: "start",
                loop: false,
            }}
            className="w-full"
        >
            {/* Section Header */}
            <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-gray-900">
                    {t("letsStartLearning", { name: firstName })}
                </h2>

                {/* Carousel Controls */}
                {courses.length > 0 && (
                    <div className="flex items-center gap-2">
                        <CarouselPrevious
                            className="static size-8 translate-y-0 rounded-sm border-orange-100 bg-[#FFF0EB] text-[#FF6636] hover:bg-[#FFE1D6]"
                        />

                        <CarouselNext
                            className="static size-8 translate-y-0 rounded-sm border-orange-100 bg-[#FFF0EB] text-[#FF6636] hover:bg-[#FFE1D6]"
                        />
                    </div>
                )}
            </div>

            {courses.length === 0 ? (
                <p className="rounded-sm border border-gray-100 bg-white px-4 py-10 text-center text-sm text-gray-600">
                    {t("noCourses")}{" "}
                    <Link
                        href="/course-list"
                        className="font-medium text-[#FF6636] hover:underline"
                    >
                        {t("browseCourses")}
                    </Link>
                </p>
            ) : (
                <CarouselContent>
                    {courses.map((course) => (
                        <CarouselItem
                            key={`${course.id}-${course.lectureId ?? "course"}`}
                            className="pl-4 basis-[85%] sm:basis-1/2 lg:basis-1/4 xl:basis-1/4"
                        >
                            <DashboardCourseCard course={course} />
                        </CarouselItem>
                    ))}
                </CarouselContent>
            )}
        </Carousel>
    );
}
