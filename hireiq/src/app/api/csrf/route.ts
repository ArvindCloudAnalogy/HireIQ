import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";

import { authOptions } from "@/lib/auth";
import { generateCsrfSecret, generateCsrfToken, getCsrfSecretFromCookie, setCSRFSecretCookie } from "@/lib/csrf";
import logger from "@/lib/logger";

export async function GET(request: NextRequest) {
	try {
		// Check authentication
		const session = await getServerSession(authOptions);

		if (!session?.user?.id) {
			return NextResponse.json(
				{ error: "Unauthorized", code: "UNAUTHENTICATED" },
				{ status: 401 }
			);
		}

		// Read CSRF secret from existing cookie
		const cookieHeader = request.headers.get("cookie");
		let secret = getCsrfSecretFromCookie(cookieHeader);

		
		if (!secret) {
			secret = generateCsrfSecret();
			logger.info({ userId: session.user.id }, "Generated new CSRF secret for user");
		}

		// Generate token from secret
		const token = generateCsrfToken(secret);

		// Create response with token
		const response = NextResponse.json({ token }, { status: 200 });

		// Set CSRF secret cookie if it was newly generated
		if (!getCsrfSecretFromCookie(cookieHeader)) {
			setCSRFSecretCookie(response, secret);
		}

		return response;
	} catch (error) {
		logger.error({ error }, "Error in GET /api/csrf");
		return NextResponse.json(
			{ error: "Internal server error", code: "INTERNAL_ERROR" },
			{ status: 500 }
		);
	}
}
