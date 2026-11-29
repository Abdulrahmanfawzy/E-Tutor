import "server-only";

import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import {
    hasPermission,
    resolveAppRole,
    type AppRole,
    type Permission,
} from "./roles";

export class PermissionDeniedError extends Error {
    constructor(permission: Permission) {
        super(`Permission denied: ${permission}`);
        this.name = "PermissionDeniedError";
    }
}

/** Reads the role from the existing NextAuth session. */
export async function getCurrentRole(): Promise<AppRole> {
    const session = await getServerSession(authOptions);
    return resolveAppRole(session?.user);
}

/**
 * Guards server actions and route handlers. UI checks are convenience only;
 * every protected mutation must call this as well.
 */
export async function requirePermission(
    permission: Permission,
): Promise<AppRole> {
    const role = await getCurrentRole();

    if (!hasPermission(role, permission)) {
        throw new PermissionDeniedError(permission);
    }

    return role;
}
