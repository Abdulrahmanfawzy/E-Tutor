import type {
    CartApiCoupon,
    CartApiCourse,
    CartApiSummary,
} from "@/features/shopping-cart/types/cart-api.types";

export interface CheckoutQuery {
    courseId?: number;
    couponCode?: string;
    gift?: boolean;
}

export interface SavedCard {
    id: number;
    type?: string;
    brand?: string | null;
    last4?: string | null;
    masked?: string | null;
    masked_number?: string | null;
    expiry?: string | null;
    holder_name?: string | null;
    is_default?: boolean;
}

export interface PaymentMethodCard {
    id: number;
    type: string;
    brand: string;
    last4: string;
    masked_number: string;
    expiry: string;
    holder_name: string;
    paypal_email?: string | null;
    is_default: boolean;
    created_at?: string;
}

export interface PaymentMethodsResponse {
    success: boolean;
    message: string | null;
    data: PaymentMethodCard[];
}

export interface CreatePaymentMethodInput {
    cardToken: string;
    holderName?: string;
    makeDefault?: boolean;
}

export interface PaymentMethodMutationResponse {
    success: boolean;
    message: string | null;
    data?: PaymentMethodCard | PaymentMethodCard[] | null;
}

export interface CheckoutSummaryData {
    courses: CartApiCourse[];
    coupon: CartApiCoupon | null;
    summary: CartApiSummary;
    requires_payment: boolean;
    saved_cards: SavedCard[];
}

export type PaymentMethod = "saved_card" | "new_card" | "paypal";

export interface PaymentSelection {
    method: PaymentMethod;
    savedCardId: number | null;
    cardToken: string;
    holderName: string;
    expiry: string;
    cvc: string;
    rememberCard: boolean;
    paypalEmail: string;
}

export interface GiftRecipientDetails {
    name: string;
    email: string;
    message: string;
}

export interface GiftCheckoutPayload extends CheckoutPayload {
    recipient_name: string;
    recipient_email: string;
    message?: string;
}

export type CheckoutField =
    | "coupon"
    | "savedCard"
    | "cardToken"
    | "holderName"
    | "paypalEmail"
    | "recipientName"
    | "recipientEmail"
    | "message";

export type CheckoutValidationKey =
    | "couponTooLong"
    | "selectSavedCard"
    | "cardTokenRequired"
    | "cardTokenInvalid"
    | "holderNameRequired"
    | "holderNameShort"
    | "paypalEmailRequired"
    | "paypalEmailInvalid"
    | "recipientNameRequired"
    | "recipientNameTooLong"
    | "recipientEmailRequired"
    | "recipientEmailInvalid"
    | "messageTooLong";

export type CheckoutFieldErrors = Partial<
    Record<CheckoutField, CheckoutValidationKey>
>;

export interface CheckoutPayload {
    course_id?: number;
    coupon_code?: string;
    payment_method?: PaymentMethod;
    payment_method_id?: number;
    card_token?: string;
    holder_name?: string;
    remember_card?: boolean;
    paypal_email?: string;
}

export type CheckoutRequestPayload = CheckoutPayload | GiftCheckoutPayload;

export interface CheckoutOrderItem {
    id: number;
    course: CartApiCourse;
    price: number;
    original_price: number;
    gift: unknown | null;
}

export interface CheckoutOrder {
    id: number;
    number: string;
    status: "paid" | "pending" | "failed";
    is_gift: boolean;
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
    currency: string;
    coupon_code: string | null;
    payment: {
        method: string;
        gateway: string;
        brand: string | null;
        masked: string | null;
        holder_name: string | null;
    };
    items_count: number;
    items: CheckoutOrderItem[];
    paid_at: string | null;
    created_at: string;
}

export interface CheckoutResult {
    order: CheckoutOrder;
    redirect: string;
}

export interface CheckoutApiResponse<TData> {
    success: boolean;
    message: string | null;
    data: TData;
    errors?: Record<string, string | string[]>;
}
