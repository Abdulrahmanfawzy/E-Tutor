export interface CourseReviewApi {
    id: number;
    rating: number;
    comment: string;
    user: {
        id: number;
        name: string;
        username: string;
        headline: string;
        avatar_url: string;
    };
    created_at: string;
}

export interface ReviewsPaginationMeta {
    total: number;
    current_page: number;
    last_page: number;
    per_page: number;
    from: number | null;
    to: number | null;
}

export interface ReviewsRatingSummaryApi {
    average: number;
    count: number;
    breakdown: {
        stars: number;
        count: number;
        percent: number;
    }[];
}

export interface CourseReviewsApiData {
    items: CourseReviewApi[];
    meta: ReviewsPaginationMeta;
    rating_summary: ReviewsRatingSummaryApi;
}

export interface CourseReviewsApiResponse {
    success: boolean;
    message: string | null;
    data: CourseReviewsApiData;
}