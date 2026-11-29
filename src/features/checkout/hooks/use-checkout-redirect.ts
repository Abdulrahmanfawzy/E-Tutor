"use client";

import { useCallback } from "react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import type { CheckoutResult } from "../types/checkout.types";
import { resolveCheckoutRedirect } from "../utils/checkout-redirect";

/** Shows the right feedback and navigates after a successful checkout. */
export function useCheckoutRedirect() {
    const router = useRouter();
    const t = useTranslations("Checkout");

    return useCallback(
        (result: CheckoutResult) => {
            if (result.order.status === "pending") {
                toast.info(t("paymentPending"));
            } else {
                toast.success(t("paymentSuccess"));
            }

            const target = resolveCheckoutRedirect(result.redirect);

            if (target.kind === "external") {
                window.location.assign(target.url);
                return;
            }

            router.replace(target.path);
        },
        [router, t],
    );
}
