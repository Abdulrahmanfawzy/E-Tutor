import { apiRequest } from "./api-config";

import type {
  ApiResponse,
  CourseCategory,
  CourseInstructor,
} from "../types/course-api.types";

export async function getCourseCategories(): Promise<CourseCategory[]> {
  const response = await apiRequest<CourseCategory[]>(
    "/api/v1/admin/categories",
    {
      method: "GET",
    },
  );

  return response.data;
}

export async function getCourseInstructors(
  courseId: number,
): Promise<ApiResponse<CourseInstructor[]>> {
  return apiRequest<CourseInstructor[]>(
    `/api/v1/instructor/courses/${courseId}/instructors`,
    {
      method: "GET",
    },
  );
}
