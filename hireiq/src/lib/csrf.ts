import { createHmac, randomBytes,  timingSafeEqual } from "crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";


const CSRF_COOKIE_NAME = "csrf-secret";
const CSRF_COOKIE_MAX_AGE = 7 * 24 * 60 * 60;

const CSRF_COOKIE_OPTIONS = {
	httpOnly: true,
	secure: process.env.NODE_ENV === "production",
	sameSite: "strict" as const,
	maxAge: CSRF_COOKIE_MAX_AGE,
	path: "/",
} as const;

export function generateCsrfSecret(): string {
	return randomBytes(32).toString("base64");
}

export function generateCsrfToken(secret: string): string {
	const hmac = createHmac("sha256", Buffer.from(secret, "base64"));
	hmac.update("csrf-token");
	return hmac.digest("hex");
}

export function validateCsrfToken(token: string, secret: string): boolean {
	const expectedToken = generateCsrfToken(secret);

	const tokenBuffer = Buffer.from(token);
	const expectedBuffer = Buffer.from(expectedToken);

	if (tokenBuffer.length !== expectedBuffer.length) {
		return false;
	}

	return timingSafeEqual(tokenBuffer, expectedBuffer);
}
export function getCsrfSecretFromCookie(cookieHeader: string | null): string | null {
	if (!cookieHeader) return null;

	const cookies = cookieHeader.split(";");

	for (const cookie of cookies) {
		const [name, value] = cookie.trim().split("=");

		if (name === CSRF_COOKIE_NAME && value) {
			return decodeURIComponent(value);
		}
	}

	return null;
}

export function setCSRFSecretCookie(
	baseResponse: NextResponse,
	secret: string
): NextResponse {
	baseResponse.cookies.set(CSRF_COOKIE_NAME, secret, CSRF_COOKIE_OPTIONS);
	return baseResponse;
}

export function clearCSRFSecretCookie(baseResponse: NextResponse): NextResponse {
	baseResponse.cookies.set(CSRF_COOKIE_NAME, "", {
		...CSRF_COOKIE_OPTIONS,
		maxAge: 0,
	});

	return baseResponse;
}

export async function validateCsrfRequest(
	request: NextRequest
): Promise<NextResponse | null> {
	const safeMethod = ["GET", "HEAD", "OPTIONS"].includes(request.method);

	if (safeMethod) {
		return null;
	}

	const tokenFromHeader = request.headers.get("X-CSRF-Token");

	if (!tokenFromHeader) {
		return NextResponse.json(
			{ error: "CSRF token missing", code: "CSRF_TOKEN_MISSING" },
			{ status: 403 }
		);
	}

	const cookieHeader = request.headers.get("cookie");
	const secretFromCookie = getCsrfSecretFromCookie(cookieHeader);

	if (!secretFromCookie) {
		return NextResponse.json(
			{ error: "CSRF secret not found", code: "CSRF_SECRET_MISSING" },
			{ status: 403 }
		);
	}

	const isValid = validateCsrfToken(tokenFromHeader, secretFromCookie);

	if (!isValid) {
		return NextResponse.json(
			{ error: "CSRF token invalid", code: "CSRF_TOKEN_INVALID" },
			{ status: 403 }
		);
	}

	return null;
}