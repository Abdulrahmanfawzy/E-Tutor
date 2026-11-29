"use server";

import { getCourseReviews } from "../api/course-reviews.api";

interface GetCourseReviewsParams {
    slug: string;
    page?: number;
    perPage?: number;
    rating?: number;
}

export async function getCourseReviewsAction(
    params: GetCourseReviewsParams
) {
    return getCourseReviews(params);
}