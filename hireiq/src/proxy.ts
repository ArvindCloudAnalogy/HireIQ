import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import logger from "@/lib/logger";


function validateCORS(request: NextRequest): NextResponse | null {
  const pathname = request.nextUrl.pathname;

  if (!pathname.startsWith("/api")) {
    return null;
  }

  const origin = request.headers.get("origin");
  const nextAuthUrl = process.env.NEXTAUTH_URL;
  const isOptionsRequest = request.method === "OPTIONS";

  if (!nextAuthUrl) {
    logger.error({ origin }, "NEXTAUTH_URL is not set. Rejecting API request");
    return NextResponse.json(
      { error: "API endpoint not properly configured" },
      { status: 500 }
    );
  }

  // Allow requests from same origin (NEXTAUTH_URL)
  const allowedOrigin = new URL(nextAuthUrl).origin;

  if (isOptionsRequest) {
    return new NextResponse(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": allowedOrigin,
        "Access-Control-Allow-Methods": "GET, POST",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, X-CSRF-Token",
        "Access-Control-Max-Age": "86400",
      },
    });
  }

  if (origin && origin !== allowedOrigin) {
    logger.warn({ origin, allowedOrigin }, "CORS violation: rejected request from unauthorized origin");
    return NextResponse.json(
      { error: "CORS policy violation: origin not allowed" },
      { status: 403 }
    );
  }

  return null;
}

const ROLE_HOME_ROUTES = {
  HR_MANAGER: "/hr",
  INTERVIEWER: "/interviewer",
  CANDIDATE: "/candidate",
} as const;

const ROLE_ROUTE_PREFIXES = [
  { prefix: "/hr", role: "HR_MANAGER" },
  { prefix: "/interviewer", role: "INTERVIEWER" },
  { prefix: "/candidate", role: "CANDIDATE" },
] as const;

function getRoleHome(role?: string | null) {
  if (role === "HR_MANAGER") return ROLE_HOME_ROUTES.HR_MANAGER;
  if (role === "INTERVIEWER") return ROLE_HOME_ROUTES.INTERVIEWER;
  return ROLE_HOME_ROUTES.CANDIDATE;
}

function isRoleProtectedPath(pathname: string) {
  return ROLE_ROUTE_PREFIXES.find(({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export default withAuth((request) => {
  // Check CORS for API routes first
  const corsResponse = validateCORS(request);
  if (corsResponse) {
    return corsResponse;
  }

  const { nextUrl, nextauth } = request;
  const pathname = nextUrl.pathname;
  const token = nextauth.token as { role?: string } | null;
  const protectedPath = isRoleProtectedPath(pathname);
  const isAuthPage = pathname === "/login" || pathname === "/signup";

  if (token?.role && isAuthPage) {
    return NextResponse.redirect(new URL(getRoleHome(token.role), request.url));
  }

  if (!protectedPath) {
    return NextResponse.next();
  }

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);

    return NextResponse.redirect(loginUrl);
  }

  if (token.role !== protectedPath.role) {
    return NextResponse.redirect(new URL(getRoleHome(token.role), request.url));
  }

  return NextResponse.next();
}, {
  callbacks: {
    authorized: () => true,
  },
});

export const config = {
  matcher: ["/api/:path*", "/login", "/signup", "/hr/:path*", "/interviewer/:path*", "/candidate/:path*"],
};