export type CheckoutRedirectTarget =
    | { kind: "internal"; path: string }
    | { kind: "external"; url: string };

const DEFAULT_PATH = "/student/purchase-history";
const MY_COURSES_PATTERN =
    /^(my[-_]?courses?|student\/(my[-_]?courses?|courses))$/i;
const PURCHASE_HISTORY_PATTERN =
    /^(purchase[-_]?history|student\/purchase[-_]?history)$/i;

function toInternalPath(raw: string): string {
    const path = raw.split(/[?#]/)[0].replace(/^\/+/, "");
    const withoutLocale = path.replace(/^(en|ar)\//i, "");

    if (
        !withoutLocale ||
        MY_COURSES_PATTERN.test(withoutLocale) ||
        PURCHASE_HISTORY_PATTERN.test(withoutLocale)
    ) {
        return DEFAULT_PATH;
    }

    return `/${withoutLocale}`;
}

/** Converts backend redirect values to a route that exists in this app. */
export function resolveCheckoutRedirect(
    raw?: string | null,
): CheckoutRedirectTarget {
    const value = raw?.trim();

    if (!value) return { kind: "internal", path: DEFAULT_PATH };

    if (/^\/\//.test(value)) {
        try {
            const url = new URL(value, window.location.origin);
            const internalPath = toInternalPath(url.pathname);
            const isSameOrigin = url.origin === window.location.origin;

            if (isSameOrigin || internalPath === DEFAULT_PATH) {
                return { kind: "internal", path: internalPath };
            }

            return { kind: "external", url: url.href };
        } catch {
            return { kind: "internal", path: toInternalPath(value) };
        }
    }

    if (/^https?:\/\//i.test(value)) {
        try {
            const url = new URL(value);
            const internalPath = toInternalPath(url.pathname);
            const isSameOrigin =
                typeof window !== "undefined" &&
                url.origin === window.location.origin;

            if (isSameOrigin || internalPath === DEFAULT_PATH) {
                return { kind: "internal", path: internalPath };
            }

            return { kind: "external", url: value };
        } catch {
            return { kind: "internal", path: DEFAULT_PATH };
        }
    }

    return { kind: "internal", path: toInternalPath(value) };
}
