import "server-only";

import type { Course, SocialLink, SocialPlatform } from "@/features/instructor-profile/types/instructor-types";
import type { Review } from "@/features/instructor-profile/types/review";

interface ApiResponse<T> {
  success: boolean;
  message: string | null;
  data: T;
}

export interface InstructorProfileData {
  id: number;
  name: string;
  first_name: string;
  last_name: string;
  username: string;
  headline: string;
  bio: string | null;
  avatar_url: string | null;
  website: string | null;
  socials: Record<SocialPlatform, string | null>;
  badges: string[];
  stats: {
    rating: number;
    reviews_count: number;
    students_count: number;
    courses_count: number;
  };
  member_since: string;
}

interface ApiCourse {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  thumbnail_url: string | null;
  category: {
    id: number;
    name: string;
    slug: string;
    color: string;
  };
  instructor: {
    id: number;
    name: string;
    username: string;
    headline: string;
    avatar_url: string | null;
  };
  price: number;
  current_price: number;
  is_free: boolean;
  rating: number;
  rating_count: number;
  students_count: number;
}

interface ApiReview {
  id: number;
  rating: number;
  comment: string;
  user: {
    id: number;
    name: string;
    username: string;
    headline: string;
    avatar_url: string | null;
  };
  course: {
    id: number;
    title: string;
    slug: string;
  };
  created_at: string;
}

interface PaginationMeta {
  total: number;
  current_page: number;
  last_page: number;
  per_page: number;
  from: number | null;
  to: number | null;
}

export interface InstructorCoursesPage {
  items: Course[];
  total: number;
  currentPage: number;
  lastPage: number;
}

export interface InstructorReviewsPage {
  items: Review[];
  total: number;
  currentPage: number;
  lastPage: number;
}

async function requestApi<T>(path: string): Promise<T> {
  const apiBaseUrl = process.env.API;
  if (!apiBaseUrl) {
    throw new Error("The API environment variable is not configured.");
  }

  const normalizedBaseUrl = apiBaseUrl.endsWith("/")
    ? apiBaseUrl
    : `${apiBaseUrl}/`;
  const response = await fetch(new URL(path, normalizedBaseUrl), {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || !payload?.success) {
    throw new Error(
      payload?.message || `API request failed with status ${response.status}.`,
    );
  }

  return payload.data;
}

export function requestInstructorProfile(username: string) {
  return requestApi<InstructorProfileData>(
    `api/v1/instructors/${encodeURIComponent(username)}`,
  );
}

export async function requestInstructorCourses(
  username: string,
  { sort = "popular", page = 1, perPage = 12 } = {},
): Promise<InstructorCoursesPage> {
  const params = new URLSearchParams({
    sort,
    page: String(page),
    per_page: String(perPage),
  });
  const data = await requestApi<{ items: ApiCourse[]; meta: PaginationMeta }>(
    `api/v1/instructors/${encodeURIComponent(username)}/courses?${params}`,
  );

  return {
    items: data.items.map((course) => ({
      id: String(course.id),
      title: course.title,
      subtitle: course.subtitle,
      category: course.category.slug || course.category.name,
      price: course.is_free ? 0 : course.current_price ?? course.price,
      rating: course.rating,
      students: course.students_count,
      imageUrl: course.thumbnail_url ?? "",
    })),
    total: data.meta.total,
    currentPage: data.meta.current_page,
    lastPage: data.meta.last_page,
  };
}

export async function requestInstructorReviews(
  username: string,
  page = 1,
): Promise<InstructorReviewsPage> {
  const normalizedPage = Number.isInteger(page) && page > 0 ? page : 1;
  const data = await requestApi<{ items: ApiReview[]; meta: PaginationMeta }>(
    `api/v1/instructors/${encodeURIComponent(username)}/reviews?page=${normalizedPage}`,
  );

  return {
    items: data.items.map((review) => ({
      id: String(review.id),
      authorName: review.user.name,
      authorAvatarUrl: review.user.avatar_url ?? "",
      postedAt: new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
        new Date(review.created_at),
      ),
      rating: review.rating,
      comment: review.comment,
      courseTitle: review.course.title,
    })),
    total: data.meta.total,
    currentPage: data.meta.current_page,
    lastPage: data.meta.last_page,
  };
}

export function instructorSocialLinks(
  socials: InstructorProfileData["socials"],
): SocialLink[] {
  const platforms: SocialPlatform[] = [
    "facebook",
    "instagram",
    "linkedin",
    "twitter",
    "whatsapp",
    "youtube",
  ];

  return platforms.flatMap((platform) => {
    const value = socials[platform]?.trim();
    if (!value) return [];

    const href =
      platform === "whatsapp" && !value.startsWith("http")
        ? `https://wa.me/${value.replace(/\D/g, "")}`
        : value;

    return [{ platform, href }];
  });
}
