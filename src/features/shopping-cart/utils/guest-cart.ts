import type { CartCourse } from "../types/cart.types";

const GUEST_CART_KEY = "guest_cart_course_ids";
const GUEST_COURSES_KEY = "guest_cart_courses";
export const MAX_GUEST_COURSES = 50;
export const GUEST_CART_UPDATED_EVENT = "guest-cart-updated";

function notifyGuestCartUpdated(): void {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new Event(GUEST_CART_UPDATED_EVENT));
}

/** A minimal local snapshot so guests can view their cart without an API call. */
export type GuestCartCourse = CartCourse;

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

function readJson(key: string): unknown {
    if (typeof window === "undefined") return null;

    try {
        const stored = window.localStorage.getItem(key);
        return stored ? JSON.parse(stored) : null;
    } catch {
        return null;
    }
}

function writeJson(key: string, value: unknown): void {
    if (typeof window === "undefined") return;

    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Storage can be disabled (private mode / quota); the flow still works.
    }
}

/** Reads the guest cart from localStorage, ignoring corrupt or invalid data. */
export function getGuestCartIds(): number[] {
    return normalizeCourseIds(readJson(GUEST_CART_KEY));
}

function normalizeCourse(value: unknown): GuestCartCourse | null {
    if (!value || typeof value !== "object") return null;

    const raw = value as Record<string, unknown>;
    const id = Number(raw.id);

    if (!Number.isInteger(id) || id <= 0 || typeof raw.title !== "string") {
        return null;
    }

    const price = Number(raw.price);

    return {
        id,
        title: raw.title,
        image: typeof raw.image === "string" ? raw.image : "",
        rating: Number(raw.rating) || 0,
        reviews: Number(raw.reviews) || 0,
        instructor:
            typeof raw.instructor === "string" ? raw.instructor : "",
        price: Number.isFinite(price) && price >= 0 ? price : 0,
        originalPrice:
            typeof raw.originalPrice === "number" && raw.originalPrice > price
                ? raw.originalPrice
                : undefined,
    };
}

/** Reads local course snapshots in the same order as the stored ids. */
export function getGuestCourses(): GuestCartCourse[] {
    const ids = getGuestCartIds();
    const stored = readJson(GUEST_COURSES_KEY);

    const byId = new Map<number, GuestCartCourse>();

    if (Array.isArray(stored)) {
        stored.forEach((item) => {
            const course = normalizeCourse(item);
            if (course) byId.set(course.id, course);
        });
    }

    return ids.map(
        (id) =>
            byId.get(id) ?? {
                id,
                title: `Course #${id}`,
                image: "",
                rating: 0,
                reviews: 0,
                instructor: "",
                price: 0,
            },
    );
}

/** Remembers a course chosen by a guest so it can be merged after sign-in. */
export function addGuestCourse(course: number | GuestCartCourse): void {
    const id = typeof course === "number" ? course : Number(course?.id);

    if (!Number.isInteger(id) || id <= 0) return;

    const ids = getGuestCartIds();
    if (ids.includes(id) || ids.length >= MAX_GUEST_COURSES) return;

    writeJson(GUEST_CART_KEY, [...ids, id]);

    if (typeof course !== "number") {
        const normalized = normalizeCourse(course);
        if (normalized) {
            const courses = getGuestCourses().filter((item) => item.id !== id);
            writeJson(GUEST_COURSES_KEY, [...courses, normalized]);
        }
    }

    notifyGuestCartUpdated();
}

/** Removes a course from both the guest id list and its local snapshot. */
export function removeGuestCourse(courseId: number): void {
    if (!Number.isInteger(courseId) || courseId <= 0) return;

    writeJson(
        GUEST_CART_KEY,
        getGuestCartIds().filter((id) => id !== courseId),
    );
    writeJson(
        GUEST_COURSES_KEY,
        getGuestCourses().filter((course) => course.id !== courseId),
    );

    notifyGuestCartUpdated();
}

export function clearGuestCart(): void {
    if (typeof window === "undefined") return;

    try {
        window.localStorage.removeItem(GUEST_CART_KEY);
        window.localStorage.removeItem(GUEST_COURSES_KEY);
    } catch {
        // Ignore storage errors.
    }

    notifyGuestCartUpdated();
}
