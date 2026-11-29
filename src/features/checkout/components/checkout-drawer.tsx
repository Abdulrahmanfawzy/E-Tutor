"use client";

import { useCallback } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import {
    Dialog,
    DialogClose,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { XIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { useCheckoutRedirect } from "../hooks/use-checkout-redirect";
import type { CheckoutResult } from "../types/checkout.types";
import CheckoutForm from "./checkout-form";

interface CheckoutDrawerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

/** Cart checkout opens as an overlay drawer instead of leaving the page. */
export default function CheckoutDrawer({
    open,
    onOpenChange,
}: CheckoutDrawerProps) {
    const t = useTranslations("Checkout");
    const redirect = useCheckoutRedirect();

    const handleSuccess = useCallback(
        (result: CheckoutResult) => {
            onOpenChange(false);
            redirect(result);
        },
        [onOpenChange, redirect],
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogPortal>
                <DialogOverlay className="bg-black/50 backdrop-blur-[2px] duration-300" />

                <DialogPrimitive.Popup className="fixed inset-y-0 end-0 z-50 flex h-full w-full max-w-[480px] flex-col bg-white shadow-2xl outline-none duration-300 data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-end data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-end">
                    <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4">
                        <div>
                            <DialogTitle className="text-base font-semibold text-gray-900">
                                {t("drawerTitle")}
                            </DialogTitle>

                            <DialogDescription className="mt-1 text-xs text-gray-500">
                                {t("drawerSubtitle")}
                            </DialogDescription>
                        </div>

                        <DialogClose
                            render={
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label={t("close")}
                                    className="rounded-full text-gray-500 hover:text-gray-900"
                                />
                            }
                        >
                            <XIcon size={18} />
                        </DialogClose>
                    </div>

                    <div className="flex-1 overflow-y-auto bg-gray-50 p-4">
                        <CheckoutForm compact onSuccess={handleSuccess} />
                    </div>
                </DialogPrimitive.Popup>
            </DialogPortal>
        </Dialog>
    );
}
