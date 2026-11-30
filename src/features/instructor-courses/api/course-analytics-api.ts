import type { CourseAnalyticsResponse } from "../types/course-analytics";

export async function getCourseAnalytics(
  id: number,
  period: string,
): Promise<CourseAnalyticsResponse> {
  const params = new URLSearchParams({ period });
  const response = await fetch(
    `/api/instructor/courses/${id}/analytics?${params.toString()}`,
  );
  const data: CourseAnalyticsResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message);
  }

  return data;
}
