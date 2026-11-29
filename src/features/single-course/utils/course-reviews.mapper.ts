import type {
    CourseReview,
    CourseRatingSummary,
} from "../types/review";

import type {
    CourseReviewApi,
    ReviewsRatingSummaryApi,
} from "../types/course-reviews.types";

export function mapCourseReviews(
    reviews: CourseReviewApi[],
    locale: string
): CourseReview[] {
    return reviews.map((review) => ({
        id: String(review.id),
        studentName: review.user.name,
        studentImage: review.user.avatar_url,
        rating: review.rating,
        createdAt: new Intl.DateTimeFormat(locale, {
            year: "numeric",
            month: "long",
            day: "numeric",
        }).format(new Date(review.created_at)),
        comment: review.comment,
    }));
}

export function mapCourseRatingSummary(
    summary: ReviewsRatingSummaryApi
): CourseRatingSummary {
    return {
        averageRating: summary.average,
        totalReviews: summary.count,
        distribution: summary.breakdown.map((item) => ({
            stars: item.stars,
            percentage: item.percent,
        })),
    };
}