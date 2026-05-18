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
  const allowedOriginsEnv = process.env.ALLOWED_ORIGINS || ""; // comma-separated list of allowed origins
  const isOptionsRequest = request.method === "OPTIONS";

  // Build allowed origins set: include NEXTAUTH_URL origin plus any extra origins from ALLOWED_ORIGINS
  const allowedOrigins = new Set<string>();
  if (nextAuthUrl) {
    try {
      allowedOrigins.add(new URL(nextAuthUrl).origin);
    } catch (e) {
      logger.error({ nextAuthUrl }, "Invalid NEXTAUTH_URL");
    }
  }

  allowedOriginsEnv.split(",").map((s) => s.trim()).filter(Boolean).forEach((o) => allowedOrigins.add(o));

  if (allowedOrigins.size === 0) {
    logger.error({ origin }, "No allowed origins configured. Rejecting API request");
    return NextResponse.json({ error: "API endpoint not properly configured" }, { status: 500 });
  }

  const allowedList = Array.from(allowedOrigins);

  // Log the configured allowlist for debugging (non-sensitive)
  logger.info({ allowedList }, "CORS allowlist configured");

  // For preflight, echo back the request origin when allowed, otherwise use the first configured origin
  if (isOptionsRequest) {
    const allow = origin && allowedList.includes(origin) ? origin : allowedList[0];
    return new NextResponse(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": allow,
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400",
      },
    });
  }

  if (origin && !allowedList.includes(origin)) {
    logger.warn({ origin, allowedList }, "CORS violation: rejected request from unauthorized origin");
    return NextResponse.json({ error: "CORS policy violation: origin not allowed" }, { status: 403 });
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
    const origin = request.nextUrl?.origin || `https://${request.headers.get("host")}`;
    return NextResponse.redirect(new URL(getRoleHome(token.role), origin));
  }

  if (!protectedPath) {
    return NextResponse.next();
  }

  if (!token) {
    const origin = request.nextUrl?.origin || `https://${request.headers.get("host")}`;
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set("callbackUrl", pathname);

    return NextResponse.redirect(loginUrl);
  }

  if (token.role !== protectedPath.role) {
    const origin = request.nextUrl?.origin || `https://${request.headers.get("host")}`;
    return NextResponse.redirect(new URL(getRoleHome(token.role), origin));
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