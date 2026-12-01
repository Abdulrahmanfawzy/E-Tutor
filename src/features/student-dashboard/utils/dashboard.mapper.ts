import defaultCourseImage from "@/assets/images/course-thumbnail.svg";
import type { DashboardCourse } from "@/components/common/dashboard-course-card/dashboard-course-card";
import type { StudentDashboardInProgressItem } from "../types/student-dashboard.types";

/** Backend already returns the 8 most recent items; keep that order stable. */
export function mapInProgressCourses(
    items: StudentDashboardInProgressItem[],
): DashboardCourse[] {
    return [...items]
        .sort((a, b) => {
            const left = a.last_accessed_at ?? a.enrolled_at;
            const right = b.last_accessed_at ?? b.enrolled_at;
            return right.localeCompare(left);
        })
        .slice(0, 8)
        .map((item) => {
            const course = item.course;
            const lectureId = item.current_lecture?.id;
            const query = new URLSearchParams();

            if (lectureId !== undefined) {
                query.set("lecture_id", String(lectureId));
            }
            const queryString = query.toString();

            return {
                id: String(course.id),
                slug: course.slug,
                title: course.title,
                instructor: course.instructor?.name ?? "",
                image: course.thumbnail_url || defaultCourseImage.src,
                progress: Math.min(Math.max(item.progress_percent, 0), 100),
                currentLecture: item.current_lecture?.title,
                lectureId,
                completed: item.completed,
                href: `/watch-course/${encodeURIComponent(course.slug)}${queryString ? `?${queryString}` : ""}`,
            };
        });
}
