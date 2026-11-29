"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { getCourseReviewsAction } from "../actions/course-reviews.action";

interface UseGetCourseReviewsParams {
    slug: string;
    perPage?: number;
    rating?: number;
}

export default function useGetCourseReviews({
    slug,
    perPage = 10,
    rating,
}: UseGetCourseReviewsParams) {
    return useInfiniteQuery({
        queryKey: ["course-reviews", slug, perPage, rating],

        queryFn: ({ pageParam }) =>
            getCourseReviewsAction({
                slug,
                page: pageParam,
                perPage,
                rating,
            }),

        initialPageParam: 1,

        getNextPageParam: (lastPage) => {
            const { current_page, last_page } = lastPage.meta;

            return current_page < last_page
                ? current_page + 1
                : undefined;
        },

        enabled: Boolean(slug),
    });
}