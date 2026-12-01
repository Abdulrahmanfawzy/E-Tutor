"use server";

import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import { requirePermission } from "@/lib/permissions/server";
import type { WishlistCourse, WishlistPage } from "../types/wishlist.types";

interface ApiResponse<T> {
  success?: boolean;
  data: T;
}

interface CourseResource {
  id: number | string;
  slug?: string;
  title: string;
  image?: string | null;
  thumbnail_url?: string | null;
  rating?: number | string | null;
  reviewsCount?: number;
  rating_count?: number;
  price?: number | string;
  current_price?: number | string;
  originalPrice?: number;
  instructor?: { name: string } | null;
  instructors?: (string | { name: string })[];
  is_enrolled?: boolean;
}

interface WishlistPageResource {
  data: (CourseResource | { course: CourseResource })[];
  meta: { current_page: number; last_page: number; total: number };
}

type WishlistOperation = "add" | "toggle" | "remove";

async function getWishlistToken() {
  await requirePermission("useWishlist");
  const token = await getAccessToken();
  if (!token) throw new Error("Missing wishlist access token.");
  return token;
}

async function request<T>(path: string, token: string, method = "GET", courseId?: number) {
  const baseUrl = process.env.API?.replace(/\/+$/, "");
  if (!baseUrl) throw new Error("Missing API configuration.");

  const response = await fetch(`${baseUrl}/api/v1/${path}`, {
    method,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      ...(courseId === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: courseId === undefined ? undefined : JSON.stringify({ course_id: courseId }),
  });
  const payload = (response.status === 204 ? null : await response.json()) as
    | ApiResponse<T>
    | null;
  if (!response.ok || payload?.success === false) {
    throw new Error("Wishlist request failed.");
  }
  return payload;
}

function mapCourse(course: CourseResource): WishlistCourse {
  const price = Number(course.current_price ?? course.price ?? 0);
  const originalPrice = Number(course.originalPrice ?? course.price ?? price);

  return {
    id: Number(course.id),
    slug: course.slug,
    title: course.title,
    image: course.thumbnail_url ?? course.image ?? null,
    rating: Number(course.rating ?? 0),
    reviewsCount: course.rating_count ?? course.reviewsCount ?? 0,
    price,
    originalPrice: originalPrice > price ? originalPrice : undefined,
    instructors: course.instructors?.map((instructor) =>
      typeof instructor === "string" ? instructor : instructor.name,
    ) ?? (course.instructor ? [course.instructor.name] : []),
    isEnrolled: course.is_enrolled,
  };
}

async function fetchPage(token: string, page: number): Promise<WishlistPage> {
  const path = page === 1 ? "wishlist?per_page=12" : `wishlist?per_page=12&page=${page}`;
  const result = (await request<WishlistPageResource>(path, token))?.data;
  if (!result || !Array.isArray(result.data) || !result.meta) {
    throw new Error("Invalid wishlist response.");
  }
  return {
    courses: result.data.map((item) => mapCourse("course" in item ? item.course : item)),
    page: result.meta.current_page,
    lastPage: Math.max(1, result.meta.last_page),
    total: result.meta.total,
  };
}

export async function getWishlist(page: number): Promise<WishlistPage> {
  const token = await getWishlistToken();
  if (!Number.isSafeInteger(page) || page < 1) throw new Error("Invalid wishlist page.");
  const result = await fetchPage(token, page);
  return page > result.lastPage ? fetchPage(token, result.lastPage) : result;
}

async function fetchCourseIds(token: string): Promise<number[]> {
  const first = await fetchPage(token, 1);
  const ids = first.courses.map((course) => course.id);
  for (let page = 2; page <= first.lastPage; page++) {
    const result = await fetchPage(token, page);
    ids.push(...result.courses.map((course) => course.id));
  }
  return ids;
}

export async function getWishlistCourseIds(): Promise<number[]> {
  return fetchCourseIds(await getWishlistToken());
}

export async function updateWishlist(operation: WishlistOperation, courseId: number) {
  const token = await getWishlistToken();
  if (!Number.isSafeInteger(courseId) || courseId < 1) throw new Error("Invalid course ID.");

  switch (operation) {
    case "add": {
      try {
        await request("wishlist", token, "POST", courseId);
      } catch (error) {
        // A previous attempt may have saved the course before the cart removal failed.
        const ids = await fetchCourseIds(token).catch((): number[] => []);
        if (!ids.includes(courseId)) throw error;
      }
      return;
    }
    case "toggle": {
      const result = await request<{ in_wishlist: boolean }>(
        "wishlist/toggle", token, "POST", courseId,
      );
      const isSaved = result?.data?.in_wishlist;
      if (typeof isSaved === "boolean") return isSaved;

      const ids = await fetchCourseIds(token).catch(() => undefined);
      return ids?.includes(courseId);
    }
    case "remove":
      await request(`wishlist/${courseId}`, token, "DELETE");
      return false;
    default:
      throw new Error("Invalid wishlist operation.");
  }
}
