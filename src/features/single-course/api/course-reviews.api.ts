import "server-only";

import {
    CourseReviewsApiData,
    CourseReviewsApiResponse,
} from "../types/course-reviews.types";

interface GetCourseReviewsParams {
    slug: string;
    page?: number;
    perPage?: number;
    rating?: number;
}

export async function getCourseReviews({
    slug,
    page = 1,
    perPage = 10,
    rating,
}: GetCourseReviewsParams): Promise<CourseReviewsApiData> {
    const searchParams = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
    });

    if (rating) {
        searchParams.set("rating", String(rating));
    }

    const response = await fetch(
        `${process.env.API}api/v1/courses/${encodeURIComponent(slug)}/reviews?${searchParams.toString()}`,
        {
            method: "GET",
            headers: {
                Accept: "application/json",
            },
            cache: "no-store",
        }
    );

    if (!response.ok) {
        throw new Error(
            `Failed to fetch course reviews: ${response.status}`
        );
    }

    const result: CourseReviewsApiResponse = await response.json();

    if (!result.success || !result.data) {
        throw new Error("Invalid course reviews response.");
    }

    return result.data;
}