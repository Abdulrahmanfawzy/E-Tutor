import type { RelatedCourseApi } from "../types/related-courses.types";
import type { CourseCardData } from "@/components/common/course-card";

export function mapRelatedCourses(
    courses: RelatedCourseApi[]
): CourseCardData[] {
    return courses.map((course) => ({
        id: course.id,
        slug: course.slug,
        title: course.title,
        image: course.thumbnail_url,
        category: course.category.name,
        categoryColor: course.category.color,
        price: course.current_price,
        rating: course.rating,
        students: String(course.students_count),
    }));
}