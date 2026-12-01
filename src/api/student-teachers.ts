import "server-only";

import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import type { InstructorListItem } from "@/features/student-teachers/types/instructors";

interface ApiTeacher {
  id: number;
  name: string;
  username: string;
  headline: string;
  avatar_url: string | null;
  rating: number;
  students_count: number;
  courses: Array<{
    id: number;
    title: string;
    slug: string;
  }>;
}

interface StudentTeachersResponse {
  success: boolean;
  message: string | null;
  data: {
    data: ApiTeacher[];
    meta: {
      current_page: number;
      last_page: number;
      per_page: number;
      total: number;
    };
  };
}

export interface StudentTeachersPage {
  instructors: InstructorListItem[];
  total: number;
  currentPage: number;
  totalPages: number;
}

interface RequestStudentTeachersParams {
  sort?: string;
  page?: number;
  perPage?: number;
}

export async function requestStudentTeachers(
  { sort = "name", page = 1, perPage = 8 }: RequestStudentTeachersParams = {},
): Promise<StudentTeachersPage | null> {
  const accessToken = await getAccessToken();
  if (!accessToken) return null;

  const apiBaseUrl = process.env.API;
  if (!apiBaseUrl) {
    throw new Error("The API environment variable is not configured.");
  }

  const normalizedBaseUrl = apiBaseUrl.endsWith("/")
    ? apiBaseUrl
    : `${apiBaseUrl}/`;
  const query = new URLSearchParams({
    sort,
    page: String(page),
    per_page: String(perPage),
  });
  const url = new URL(`api/v1/student/teachers?${query}`, normalizedBaseUrl);
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });
  const payload = (await response.json().catch(() => null)) as StudentTeachersResponse | null;

  if (!response.ok || !payload?.success) {
    throw new Error(
      payload?.message || `Failed to load teachers (${response.status}).`,
    );
  }

  return {
    instructors: payload.data.data.map((teacher) => ({
      id: String(teacher.id),
      name: teacher.name,
      role: teacher.headline,
      avatarUrl: teacher.avatar_url,
      rating: teacher.rating,
      studentsCount: teacher.students_count,
    })),
    total: payload.data.meta.total,
    currentPage: payload.data.meta.current_page,
    totalPages: payload.data.meta.last_page,
  };
}
