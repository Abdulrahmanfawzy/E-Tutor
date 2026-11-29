
"use client";

import { useState } from "react";
import { Loader } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { CourseRatingSummary } from "./course-rating-summary";
import { ReviewCard } from "./review-card";
import { Button } from "@/components/ui/button";
import { ReviewsListSkeleton } from "./review-card-skeleton";
import { CourseRatingSummarySkeleton } from "./rating-summary-skeleton";
import useGetCourseReviews from "@/features/single-course/hooks/use-get-course-reviews";
import { mapCourseRatingSummary, mapCourseReviews } from "@/features/single-course/utils/course-reviews.mapper";
import ReusableSelect from "@/components/common/reusable-select";
interface ReviewsTabContentProps {
  slug: string;
}

export function ReviewsTabContent({
  slug,
}: ReviewsTabContentProps) {
  const [selectedRating, setSelectedRating] = useState("5");

  const locale = useLocale();
  const t = useTranslations("courseDetails.reviews");

  const isRTL = locale === "ar";
  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useGetCourseReviews({
    slug,
    perPage: 5,
    rating:
      selectedRating === "all"
        ? undefined
        : Number(selectedRating),
  });


  const reviews = data
    ? data.pages.flatMap((page) =>
      mapCourseReviews(page.items, locale)
    )
    : [];

  const ratingSummary = data?.pages[0]?.rating_summary;
  return (
    <section
      className="w-full space-y-6"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/*============ Course Rating Summary============ */}
      {isLoading ? (
        <CourseRatingSummarySkeleton />
      ) : ratingSummary ? (
        <CourseRatingSummary summary={mapCourseRatingSummary(ratingSummary)} />
      ) : null}

      {/*============ Students Feedback Header========== */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        <h2 className="text-base font-semibold text-slate-900">
          {t("studentsFeedback")}
        </h2>

        {/* Rating Filter */}
        {/* <div className="relative w-36 ">
          <select
            value={selectedRating}
            onChange={(event) => {
              setSelectedRating(event.target.value);

            }
            }
            aria-label={t("filterLabel")}
            className="h-10 w-full cursor-pointer appearance-none border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none transition-colors focus:border-orange-500"
          >
            <option value="all">
              {t("allRatings")}
            </option>

            {[5, 4, 3, 2, 1].map((rating) => (
              <option key={rating} value={String(rating)}>
                {t("starRating", { count: rating })}
              </option>
            ))}
          </select>

          <ChevronDown
            className={`pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-slate-500 ${isRTL ? "left-3" : "right-3"
              }`}
          />
        </div> */}
        <ReusableSelect
          value={selectedRating}
          onValueChange={setSelectedRating}
          placeholder={t("filterLabel")}
          wrapperClassName="w-36"
          triggerClassName="h-10 w-full rounded-sm border-slate-200 bg-white text-xs text-slate-600"
          options={[
            {
              value: "all",
              label: t("allRatings"),
            },
            ...[5, 4, 3, 2, 1].map((rating) => ({
              value: String(rating),
              label: t("starRating", { count: rating }),
            })),
          ]}
        />
      </div>

      {/* Reviews List */}
      <div>
        {isLoading ? (
          <ReviewsListSkeleton count={4} />
        ) : isError ? (
          <p className="py-8 text-center text-sm text-red-500">
            Failed to load reviews.
          </p>
        ) : reviews.length > 0 ? (
          reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
            />
          ))
        ) : (
          <p className="py-8 text-center text-sm text-slate-500">
            {t("noReviews")}
          </p>
        )}
      </div>

      {/* Show More Button */}
      {hasNextPage && (
        <div className="flex justify-start pt-2">
          <Button
            variant='primary-soft'
            disabled={isFetchingNextPage}
            onClick={() => fetchNextPage()}
            className="text-sm font-medium text-orange-400 transition-colors "
          >
            {t("showMore")}
            <Loader className="animate-spinner " />
          </Button>
        </div>
      )}
    </section>
  );
}
