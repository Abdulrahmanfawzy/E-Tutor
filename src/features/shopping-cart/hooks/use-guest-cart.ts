"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

import type { CartApiSummary } from "../types/cart-api.types";
import {
    clearGuestCart,
    GUEST_CART_UPDATED_EVENT,
    getGuestCourses,
    removeGuestCourse,
    type GuestCartCourse,
} from "../utils/guest-cart";

const EMPTY_COURSES: GuestCartCourse[] = [];
let cachedCourses: GuestCartCourse[] | null = null;

function readCachedCourses(): GuestCartCourse[] {
    if (cachedCourses === null) {
        cachedCourses = getGuestCourses();
    }
    return cachedCourses;
}

function subscribe(onStoreChange: () => void) {
    const handleChange = () => {
        cachedCourses = null;
        onStoreChange();
    };

    window.addEventListener(GUEST_CART_UPDATED_EVENT, handleChange);
    window.addEventListener("storage", handleChange);

    return () => {
        window.removeEventListener(GUEST_CART_UPDATED_EVENT, handleChange);
        window.removeEventListener("storage", handleChange);
    };
}

/** Local-only cart state for guests; no authenticated API calls. */
export function useGuestCart() {
    const courses = useSyncExternalStore(
        subscribe,
        readCachedCourses,
        () => EMPTY_COURSES,
    );

    const summary = useMemo<CartApiSummary>(() => {
        const subtotal = courses.reduce(
            (total, course) => total + course.price,
            0,
        );
        const originalTotal = courses.reduce(
            (total, course) => total + (course.originalPrice ?? course.price),
            0,
        );

        return {
            items_count: courses.length,
            original_total: originalTotal,
            subtotal,
            discount: 0,
            tax_percent: 0,
            tax: 0,
            total: subtotal,
            currency: "USD",
        };
    }, [courses]);

    const remove = useCallback((courseId: number) => {
        removeGuestCourse(courseId);
    }, []);

    const clear = useCallback(() => {
        clearGuestCart();
    }, []);

    return { courses, summary, remove, clear };
}
