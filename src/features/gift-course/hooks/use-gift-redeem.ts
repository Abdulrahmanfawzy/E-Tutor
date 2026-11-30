"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { redeemGiftAction } from "../actions/gift.action";
import type { GiftRedeemActionResult } from "../types/gift.types";

/** Redeems a gift code and sends the learner to their new course. */
export function useGiftRedeem() {
    const router = useRouter();
    const t = useTranslations("giftRedeem");

    return useMutation<GiftRedeemActionResult, Error, string>({
        mutationFn: redeemGiftAction,
        onSuccess: (result) => {
            if (!result.ok) {
                toast.error(t(`errors.${result.code}`));
                return;
            }

            toast.success(t("redeemSuccess"));
            router.push(`/course-list/${result.data.course.slug}`);
            router.refresh();
        },
    });
}
