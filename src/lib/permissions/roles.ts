import { resolveAuthDestination } from "@/features/auth/utils/auth-destination";

export type AppRole = "guest" | "student" | "instructor" | "admin";

export type Permission =
    | "addToCart"
    | "useLocalCart"
    | "useAuthenticatedCart"
    | "mergeGuestCart"
    | "enrollInCourse"
    | "checkout"
    | "giftCourse"
    | "viewPurchaseHistory"
    | "useWishlist";

const ALLOWED_ROLES: Record<Permission, readonly AppRole[]> = {
    addToCart: ["guest", "student", "instructor"],
    useLocalCart: ["guest"],
    // Guest merging happens after sign-in, so the effective role is student/instructor.
    useAuthenticatedCart: ["student", "instructor"],
    mergeGuestCart: ["student", "instructor"],
    enrollInCourse: ["student", "instructor"],
    checkout: ["student", "instructor"],
    giftCourse: ["student", "instructor"],
    viewPurchaseHistory: ["student", "instructor"],
    useWishlist: ["student", "instructor"],
};

type RoleSource = Parameters<typeof resolveAuthDestination>[0];

/** Maps an existing NextAuth user/JWT object to the four application roles. */
export function resolveAppRole(user: RoleSource | null | undefined): AppRole {
    if (!user) return "guest";

    const { isAdmin, isInstructor } = resolveAuthDestination(user);

    if (isAdmin) return "admin";
    if (isInstructor) return "instructor";
    return "student";
}

/** Single source of truth used by both UI and server guards. */
export function hasPermission(role: AppRole, permission: Permission): boolean {
    return ALLOWED_ROLES[permission].includes(role);
}

export const canAddToCart = (role: AppRole) =>
    hasPermission(role, "addToCart");
export const canUseLocalCart = (role: AppRole) =>
    hasPermission(role, "useLocalCart");
export const canUseAuthenticatedCart = (role: AppRole) =>
    hasPermission(role, "useAuthenticatedCart");
export const canMergeGuestCart = (role: AppRole) =>
    hasPermission(role, "mergeGuestCart");
export const canEnrollInCourse = (role: AppRole) =>
    hasPermission(role, "enrollInCourse");
export const canCheckout = (role: AppRole) => hasPermission(role, "checkout");
export const canGiftCourse = (role: AppRole) =>
    hasPermission(role, "giftCourse");
export const canUseWishlist = (role: AppRole) =>
    hasPermission(role, "useWishlist");
