import type { CourseAnalyticsResponse } from "../types/course-analytics";

export async function getCourseAnalytics(
  id: number,
  period: string = "month"
): Promise<CourseAnalyticsResponse> {
  const response = await fetch(
    `/api/instructor/courses/${id}/analytics?period=${period}`
  );

  const data: CourseAnalyticsResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Failed to fetch course analytics");
  }

  return data;
}
