export interface RelatedCourseApi {
    id: number;
    slug: string;
    title: string;
    subtitle: string;
    thumbnail_url: string;

    category: {
        id: number;
        name: string;
        slug: string;
        color: string;
    };

    instructor: {
        id: number;
        name: string;
        username: string;
        headline: string;
        avatar_url: string;
    };

    level: string;
    duration: string;

    price: number;
    current_price: number;
    discount_percent: number;
    is_free: boolean;

    rating: number;
    rating_count: number;
    students_count: number;

    status: string;
}

export interface RelatedCoursesApiResponse {
    success: boolean;
    message: string | null;
    data: RelatedCourseApi[];
}