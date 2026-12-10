import { NextResponse, type NextRequest } from "next/server";

const ADMIN_COOKIE = "liftaura_admin";

/**
 * Optimistic gate for the admin area: anyone without a session cookie is sent
 * to the login page before the page renders. The cookie's signature and expiry
 * are still verified by requireAdmin() in every admin page and server action.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();

  if (!request.cookies.get(ADMIN_COOKIE)?.value) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
