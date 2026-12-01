"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import CourseCard from "../../../components/common/course-card";
import { Button } from "@/components/ui/button";
import { BestSellingCourse } from "../types/course-category.types";
import courseImage from "@/assets/images/courses/course-images.svg";

interface BestSellingCoursesProps {
  courses: BestSellingCourse[];
  categoryName: string;
}

export default function BestSellingCourses({
  courses,
  categoryName,
}: BestSellingCoursesProps) {
  const t = useTranslations("courseCategories");
  const [showAll, setShowAll] = useState(false);
  const formattedCourses = courses.map((course) => ({
    id: course.id,
    slug: course.slug,
    title: course.title,
    category: course.category.name,
    categoryColor: course.category.color,
    price: course.current_price,
    rating: course.rating,
    students: course.students_count.toLocaleString(),
    image: course.thumbnail_url || courseImage,
  }));
  const visibleCourses = showAll
    ? formattedCourses
    : formattedCourses.slice(0, 10);

  return (
    <section className="space-y-7">
      <h2 className="text-center text-2xl font-semibold text-gray-900 sm:text-3xl lg:text-4xl">
        {t("bestSelling.title", { category: categoryName ?? "" })}
      </h2>

      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
        {visibleCourses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>

      {formattedCourses.length > 10 && (
        <div className="flex justify-center">
          <Button
            type="button"
            variant="outline"
            aria-expanded={showAll}
            onClick={() => setShowAll((previous) => !previous)}
            className="h-10 gap-2 rounded-full border-orange-200 px-5 text-[#FF6636] hover:bg-orange-50 hover:text-[#FF6636]"
          >
            {showAll ? t("bestSelling.viewLess") : t("bestSelling.viewAll")}
            <ChevronDown
              aria-hidden="true"
              className={`size-4 transition-transform duration-300 ${
                showAll ? "rotate-180" : ""
              }`}
            />
          </Button>
        </div>
      )}
    </section>
  );
}
