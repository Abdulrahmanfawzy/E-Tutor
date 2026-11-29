export interface CartApiCategory {
    id: number;
    name: string;
    slug: string;
    color: string;
}

export interface CartApiInstructor {
    id: number;
    name: string;
    username: string;
    headline: string;
    avatar_url: string;
}

export interface CartApiCourse {
    id: number;
    slug: string;
    title: string;
    subtitle: string;
    thumbnail_url: string;
    category: CartApiCategory;
    instructor: CartApiInstructor;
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
    is_enrolled: boolean;
    in_cart: boolean;
    in_wishlist: boolean;
}

export interface CartApiItem {
    id: number;
    course: CartApiCourse;
    added_at: string;
}

export interface CartApiCoupon {
    code: string;
    type: string;
    value: number;
    course_id: number | null;
    ends_at: string | null;
}

export interface CartApiSummary {
    items_count: number;
    original_total: number;
    subtotal: number;
    discount: number;
    tax_percent: number;
    tax: number;
    total: number;
    currency: string;
}

export interface CartData {
    items: CartApiItem[];
    coupon: CartApiCoupon | null;
    summary: CartApiSummary;
}

export interface CartMergeResult {
    added: number[];
    skipped: Array<{ course_id: number; reason: string }>;
}

export interface CartMergeData extends CartData {
    merge: CartMergeResult;
}

export interface CartApiResponse<TData = CartData> {
    success: boolean;
    message: string | null;
    data: TData;
}
