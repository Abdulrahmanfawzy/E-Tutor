import createMiddleware from "next-intl/middleware";
import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";

import { resolveAuthDestination } from "@/features/auth/utils/auth-destination";
import { routing } from "./i18n/routing";

const handleLocale = createMiddleware(routing);

function isPathUnder(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function redirectTo(request: NextRequest, locale: string, pathname: string) {
  return NextResponse.redirect(
    new URL(`/${locale}${pathname}`, request.url),
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const matchedLocale = routing.locales.find(
    (supportedLocale) =>
      pathname === `/${supportedLocale}` ||
      pathname.startsWith(`/${supportedLocale}/`),
  );
  const locale = matchedLocale ?? routing.defaultLocale;
  const localizedPath = matchedLocale
    ? pathname.slice(matchedLocale.length + 1) || "/"
    : pathname;
  const isAdminRoute = isPathUnder(localizedPath, "/admin");
  const isInstructorRoute =
    (isPathUnder(localizedPath, "/instructor") &&
      localizedPath !== "/instructor") ||
    isPathUnder(localizedPath, "/instructor-message");
  const isStudentRoute = isPathUnder(localizedPath, "/student");
  const isLoginRoute = localizedPath === "/login";

  if (!isLoginRoute && !isAdminRoute && !isInstructorRoute && !isStudentRoute) {
    return handleLocale(request);
  }

  const secret = process.env.NEXTAUTH_SECRET;
  const token = secret ? await getToken({ req: request, secret }) : null;

  if (isLoginRoute) {
    if (token) {
      const { dashboardHref } = resolveAuthDestination(token);
      return redirectTo(request, locale, dashboardHref);
    }

    return handleLocale(request);
  }

  if (!token) {
    return redirectTo(request, locale, "/login");
  }

  const { isAdmin, isInstructor, dashboardHref: homePath } =
    resolveAuthDestination(token);

  if (isAdminRoute && !isAdmin) {
    return redirectTo(request, locale, homePath);
  }

  if (isInstructorRoute && !isInstructor && !isAdmin) {
    return redirectTo(request, locale, homePath);
  }

  // Student-only areas (courses, wishlist, purchase history) exclude admins.
  if (isStudentRoute && isAdmin) {
    return redirectTo(request, locale, homePath);
  }

  return handleLocale(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api, trpc (API routes)
     * - _next, _vercel (internal routes)
     * - any path containing a dot (static files such as favicon.ico)
     */
    "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
  ],
};
