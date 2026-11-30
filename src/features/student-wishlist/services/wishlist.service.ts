
import { apiRequest } from "@/lib/api";
import type { WishlistCourse } from "../types/wishlist.types";

export interface WishlistResponse {
  success: boolean;
  message: string;
  data: {
    data: WishlistCourse[];
    links: {
      first: string | null;
      last: string | null;
      prev: string | null;
      next: string | null;
    };
    meta: {
      current_page: number;
      last_page: number;
      per_page: number;
      total: number;
    };
  };
}

export interface WishlistActionResponse {
  success: boolean;
  message: string;
  data: {
    course_id: number;
    in_wishlist: boolean;
  };
}

export async function getWishlist(
  token: string,
): Promise<WishlistResponse> {
  return apiRequest<WishlistResponse>("wishlist?per_page=12", {
    token,
  });
}

export async function removeWishlistCourse(
  courseId: number,
  token: string,
): Promise<WishlistActionResponse> {
  return apiRequest<WishlistActionResponse>(
    `wishlist/${courseId}`,
    {
      method: "DELETE",
      token,
    },
  );
}
