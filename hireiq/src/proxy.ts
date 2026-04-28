import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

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
  matcher: ["/login", "/signup", "/hr/:path*", "/interviewer/:path*", "/candidate/:path*"],
};