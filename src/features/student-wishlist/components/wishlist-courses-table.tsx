"use client";

import Image from "next/image";
import { Heart, Loader2, Star } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAddToCart, useCart } from "@/features/shopping-cart/hooks/use-cart";
import { Link, useRouter } from "@/i18n/navigation";
import { useWishlistUpdate } from "../hooks/use-wishlist";
import type { WishlistCourse } from "../types/wishlist.types";

function WishlistCourseRow({ course }: { course: WishlistCourse }) {
  const t = useTranslations("wishlist");
  const format = useFormatter();
  const router = useRouter();
  const { isLoading: cartLoading, isCourseInCart } = useCart();
  const addToCart = useAddToCart();
  const update = useWishlistUpdate(course.id);
  const inCart = isCourseInCart(course.id);
  const formatPrice = (price: number) => format.number(price, { style: "currency", currency: "USD" });

  return (
    <tr className="border-b border-gray-100 last:border-b-0">
      <td className="px-4 py-4">
        <div className="flex items-start gap-3">
          <div className="relative h-[84px] w-28 shrink-0 overflow-hidden bg-gray-100">
            {course.image && (
              <Image src={course.image} alt="" fill sizes="112px" className="object-cover" />
            )}
          </div>
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-1.5 text-xs">
              <Star size={13} fill="currentColor" className="text-orange-400" aria-hidden="true" />
              <span className="font-medium text-gray-900">
                {format.number(course.rating, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
              </span>
              <span className="text-gray-500">({t("reviews", { count: course.reviewsCount })})</span>
            </div>
            <h3 className="max-w-[250px] text-sm font-medium leading-5 text-gray-900">
              {course.slug ? (
                <Link href={`/course-list/${course.slug}`} className="hover:underline">{course.title}</Link>
              ) : course.title}
            </h3>
            {course.instructors.length > 0 && (
              <p className="mt-2 text-xs text-gray-600">
                {t("courseBy", { names: course.instructors.join(" · ") })}
              </p>
            )}
          </div>
        </div>
      </td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-1.5 whitespace-nowrap text-sm">
          <span className="font-medium text-orange-600">{formatPrice(course.price)}</span>
          {course.originalPrice !== undefined && (
            <span className="text-gray-500 line-through">{formatPrice(course.originalPrice)}</span>
          )}
        </div>
      </td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-2">
          {course.isEnrolled ? (
            <Link href="/student/courses" className={buttonVariants({ variant: "outline", size: "sm" })}>
              {t("myCourses")}
            </Link>
          ) : (
            <>
              <Link
                href={{ pathname: "/checkout", query: { course_id: course.id } }}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {t("buyNow")}
              </Link>
              <Button
                type="button"
                size="sm"
                disabled={cartLoading || addToCart.isPending}
                onClick={() => {
                  if (inCart) {
                    router.push("/cart");
                    return;
                  }
                  addToCart.mutate(course.id, {
                    onSuccess: () => toast.success(t("addedToCart")),
                    onError: () => toast.error(t("cartError")),
                  });
                }}
              >
                {inCart ? t("goToCart") : t("addToCart")}
              </Button>
            </>
          )}
          <Button
            type="button"
            variant="primary-soft"
            size="icon-sm"
            aria-label={t("removeCourse", { title: course.title })}
            disabled={update.pending}
            onClick={() => {
              if (!update.pending) update.mutate({ operation: "remove", id: course.id });
            }}
          >
            {update.pending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Heart className="size-4" fill="currentColor" aria-hidden="true" />
            )}
          </Button>
        </div>
      </td>
    </tr>
  );
}

export function WishlistCoursesTable({ courses }: { courses: WishlistCourse[] }) {
  const t = useTranslations("wishlist");

  if (courses.length === 0) {
    return (
      <div className="border border-gray-100 px-5 py-12 text-center">
        <Heart className="mx-auto mb-3 text-gray-300" size={30} aria-hidden="true" />
        <p className="text-sm text-gray-500">{t("empty")}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-gray-100">
      <table className="w-full min-w-[690px] border-collapse text-start">
        <thead>
          <tr className="border-b border-gray-100 text-xs font-medium uppercase text-gray-600">
            <th scope="col" className="px-4 py-4 text-start">{t("course")}</th>
            <th scope="col" className="px-4 py-4 text-start">{t("price")}</th>
            <th scope="col" className="px-4 py-4 text-start">{t("actions")}</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((course) => <WishlistCourseRow key={course.id} course={course} />)}
        </tbody>
      </table>
    </div>
  );
}
