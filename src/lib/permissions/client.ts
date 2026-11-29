"use client";

import { useMemo } from "react";
import { useSession } from "next-auth/react";

import {
    hasPermission,
    resolveAppRole,
    type AppRole,
    type Permission,
} from "./roles";

/** Role-aware helpers for client components, backed by the existing session. */
export function useRolePermissions() {
    const { data: session, status } = useSession();

    const role = useMemo(
        () => resolveAppRole(session?.user),
        [session?.user],
    );

    return {
        role,
        status,
        isGuest: role === "guest",
        isAdmin: role === "admin",
        can: (permission: Permission) => hasPermission(role, permission),
        canAddToCart: hasPermission(role, "addToCart"),
        canUseLocalCart: hasPermission(role, "useLocalCart"),
        canUseAuthenticatedCart: hasPermission(role, "useAuthenticatedCart"),
        canMergeGuestCart: hasPermission(role, "mergeGuestCart"),
        canEnrollInCourse: hasPermission(role, "enrollInCourse"),
        canCheckout: hasPermission(role, "checkout"),
        canGiftCourse: hasPermission(role, "giftCourse"),
        canUseWishlist: hasPermission(role, "useWishlist"),
    };
}

export type { AppRole, Permission };
