"use client";

import type { CartApiCourse } from "@/features/shopping-cart/types/cart-api.types";
import CheckoutForm from "@/features/checkout/components/checkout-form";
import { useCheckoutRedirect } from "@/features/checkout/hooks/use-checkout-redirect";

interface GiftCourseCheckoutProps {
    courseId: number;
    /** Used to keep the gift layout visible if the summary endpoint fails. */
    course: CartApiCourse;
}

/** Gift checkout reuses the checkout form, payment stack, and redirect flow. */
export default function GiftCourseCheckout({
    courseId,
    course,
}: GiftCourseCheckoutProps) {
    const onSuccess = useCheckoutRedirect();

    return (
        <CheckoutForm
            courseId={courseId}
            gift
            requireRecipient
            fallbackCourse={course}
            onSuccess={onSuccess}
        />
    );
}
