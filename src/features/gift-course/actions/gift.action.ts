"use server";

import { requirePermission } from "@/lib/permissions/server";
import { GiftApiError, redeemGift } from "../api/gift.api";
import type {
    GiftRedeemActionResult,
    GiftRedeemErrorCode,
} from "../types/gift.types";

function toRedeemErrorCode(error: unknown): GiftRedeemErrorCode {
    if (!(error instanceof GiftApiError)) return "unavailable";

    if (error.status === 404) return "notFound";

    if (error.status === 422) {
        const message = error.message.toLowerCase();

        if (message.includes("redeem")) return "alreadyRedeemed";
        if (message.includes("own course") || message.includes("your own")) {
            return "ownCourse";
        }
        if (message.includes("enroll") || message.includes("owned")) {
            return "alreadyOwned";
        }
    }

    return "unavailable";
}

/** Direct calls are blocked too: gifting and redeeming use the shared roles. */
export async function redeemGiftAction(
    code: string,
): Promise<GiftRedeemActionResult> {
    try {
        await requirePermission("giftCourse");
    } catch {
        return { ok: false, code: "unauthorized" };
    }

    const normalizedCode = code.trim().toUpperCase();
    if (!normalizedCode) return { ok: false, code: "notFound" };

    try {
        const data = await redeemGift(normalizedCode);
        return { ok: true, data };
    } catch (error) {
        return { ok: false, code: toRedeemErrorCode(error) };
    }
}
