import { apiRequest } from "./api-config";

import type {
  ApiCurriculumSection,
  ApiCurriculumLecture,
} from "../types/curriculum-api.types";

export async function getCourseCurriculum(
  courseId: number,
): Promise<ApiCurriculumSection[]> {
  const response = await apiRequest<ApiCurriculumSection[]>(
    `/api/v1/instructor/courses/${courseId}/sections`,
    {
      method: "GET",
    },
  );

  return response.data;
}

export async function getCourseLecture(
  courseId: number,
  lectureId: number,
): Promise<ApiCurriculumLecture> {
  const response = await apiRequest<ApiCurriculumLecture>(
    `/api/v1/instructor/courses/${courseId}/lectures/${lectureId}`,
    {
      method: "GET",
    },
  );

  return response.data;
}
