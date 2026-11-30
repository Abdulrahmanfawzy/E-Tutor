
import type { StudentCoursesResponse } from "../types/student-courses";

interface GetStudentCoursesParams {
  search?: string;
  sort?: "latest" | "oldest" | "progress";
  status?: "all" | "in_progress" | "completed";
  instructor_id?: number;
  page?: number;
  per_page?: number;
}

export async function getStudentCourses(
  params: GetStudentCoursesParams = {}
): Promise<StudentCoursesResponse> {
  const searchParams = new URLSearchParams({
    search: params.search ?? "",
  sort: params.sort ?? "latest",
  status: params.status ?? "all",
  page: String(params.page ?? 1),
  per_page: String(params.per_page ?? 12),
  });

if (params.instructor_id) {
  searchParams.set("instructor_id", String(params.instructor_id));
}

  const response = await fetch(
    `/api/student/courses?${searchParams.toString()}`
  );

  const data: StudentCoursesResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch student courses");
  }

  return data;
}
