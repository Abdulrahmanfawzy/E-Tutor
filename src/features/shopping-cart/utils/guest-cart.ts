const GUEST_CART_KEY = "guest_cart_course_ids";
export const MAX_GUEST_COURSES = 50;

/** Keeps only positive, distinct integer ids within the API limit. */
export function normalizeCourseIds(value: unknown): number[] {
    if (!Array.isArray(value)) return [];

    const ids = value
        .filter(
            (id): id is number =>
                typeof id === "number" && Number.isInteger(id) && id > 0,
        )
        .filter((id, index, all) => all.indexOf(id) === index);

    return ids.slice(0, MAX_GUEST_COURSES);
}

/** Reads the guest cart from localStorage, ignoring corrupt or invalid data. */
export function getGuestCartIds(): number[] {
    if (typeof window === "undefined") return [];

    try {
        const stored = window.localStorage.getItem(GUEST_CART_KEY);
        if (!stored) return [];

        return normalizeCourseIds(JSON.parse(stored));
    } catch {
        return [];
    }
}

/** Remembers a course chosen by a guest so it can be merged after sign-in. */
export function addGuestCourse(courseId: number): void {
    if (!Number.isInteger(courseId) || courseId <= 0) return;

    const ids = getGuestCartIds();
    if (ids.includes(courseId) || ids.length >= MAX_GUEST_COURSES) return;

    try {
        window.localStorage.setItem(
            GUEST_CART_KEY,
            JSON.stringify([...ids, courseId]),
        );
    } catch {
        // Storage can be disabled (private mode / quota); the flow still works.
    }
}

export function clearGuestCart(): void {
    if (typeof window === "undefined") return;

    try {
        window.localStorage.removeItem(GUEST_CART_KEY);
    } catch {
        // Ignore storage errors.
    }
}
