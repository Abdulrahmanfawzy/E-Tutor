import type { CartApiCourse } from "@/features/shopping-cart/types/cart-api.types";

export type GiftStatus = "sent" | "redeemed";

export interface GiftPreviewData {
    code: string;
    course: CartApiCourse;
    from: string;
    recipient_name: string;
    message: string | null;
    status: GiftStatus;
}

export interface GiftRedeemResult {
    enrollment_id: number;
    source: "gift";
    course: CartApiCourse;
}

export interface GiftApiResponse<TData> {
    success: boolean;
    message: string | null;
    data: TData;
    errors?: Record<string, string | string[]>;
}

export type GiftRedeemErrorCode =
    | "notFound"
    | "alreadyRedeemed"
    | "alreadyOwned"
    | "ownCourse"
    | "unauthorized"
    | "unavailable";

export type GiftRedeemActionResult =
    | { ok: true; data: GiftRedeemResult }
    | { ok: false; code: GiftRedeemErrorCode };
