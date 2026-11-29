import type { ApiResponse, CourseInstructor } from "../types/course-api.types";

export async function fetchCourseInstructors(
  courseId: number,
): Promise<CourseInstructor[]> {
  const response = await fetch(
    `/api/instructor/courses/${courseId}/instructors`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    },
  );

  let payload: ApiResponse<CourseInstructor[]>;

  try {
    payload = (await response.json()) as ApiResponse<CourseInstructor[]>;
  } catch {
    throw new Error(
      `Unable to read instructors response (${response.status}).`,
    );
  }

  if (!response.ok || !payload.success) {
    throw new Error(payload.message || "Unable to load course instructors.");
  }

  return payload.data;
}
