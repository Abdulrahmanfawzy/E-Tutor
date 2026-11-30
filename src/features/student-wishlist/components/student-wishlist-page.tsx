
"use client";

import { WishlistCoursesTable } from "./wishlist-courses-table";
import {
  useWishlist,
  useRemoveWishlistCourse,
} from "../hooks/use-wishlist";

export function StudentWishlistPage() {
  const { data, isLoading, isError } = useWishlist();
  const removeWishlistCourse = useRemoveWishlistCourse();

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm text-gray-500">
          Loading wishlist...
        </p>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm text-red-500">
          Something went wrong while loading your wishlist.
        </p>
      </div>
    );
  }

  const courses = data.data.data;
  const totalCourses = data.data.meta.total;

  return (
    <main className="min-h-screen bg-white pb-14">
      <div className="mx-auto max-w-7xl px-6">
        <section className="mt-7">
          <h2 className="mb-4 ml-25 text-base font-semibold text-gray-900">
            Wishlist{" "}
            <span className="font-normal">
              ({totalCourses})
            </span>
          </h2>

          <WishlistCoursesTable
            courses={courses}
            onRemove={(id) => removeWishlistCourse.mutate(id)}
          />
        </section>
      </div>
    </main>
  );
}
