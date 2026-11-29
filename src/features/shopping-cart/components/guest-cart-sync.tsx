"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useRolePermissions } from "@/lib/permissions/client";
import { useMergeGuestCart } from "../hooks/use-cart";
import { clearGuestCart, getGuestCartIds } from "../utils/guest-cart";

/** Merges the guest cart once the session becomes authenticated. */
export default function GuestCartSync() {
    const { status, role, canMergeGuestCart } = useRolePermissions();
    const t = useTranslations("ShoppingCart");
    const { mutateAsync: mergeGuestCart } = useMergeGuestCart();
    const hasMerged = useRef(false);

    useEffect(() => {
        if (status === "unauthenticated") {
            hasMerged.current = false;
            return;
        }

        if (status !== "authenticated" || hasMerged.current) return;

        const ids = getGuestCartIds();
        if (ids.length === 0) return;

        // Admins have no student cart; discard any local cart they created as a guest.
        if (role === "admin" || !canMergeGuestCart) {
            clearGuestCart();
            return;
        }

        hasMerged.current = true;

        mergeGuestCart(ids)
            .then((cart) => {
                if (cart.merge.added.length > 0) {
                    toast.success(t("guestCartMerged"));
                }

                if (cart.merge.skipped.length > 0) {
                    toast.warning(
                        t("guestCartSkipped", {
                            count: cart.merge.skipped.length,
                        }),
                    );
                }
            })
            .catch((error: Error) => {
                // Guest ids stay stored, so a later login/page load retries.
                toast.error(error.message || t("guestCartMergeError"));
            });
    }, [status, role, canMergeGuestCart, mergeGuestCart, t]);

    return null;
}
