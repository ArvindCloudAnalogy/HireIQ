let cachedCsrfToken: string | null = null;

async function getCsrfToken(): Promise<string> {
	if (cachedCsrfToken) {
		return cachedCsrfToken;
	}

	try {
		const response = await fetch("/api/csrf", {
			method: "GET",
			credentials: "include",
			headers: {
				Accept: "application/json",
			},
		});

		if (!response.ok) {
			const error = await response.json().catch(() => ({}));

			throw new Error(
				`Failed to fetch CSRF token: ${response.status} ${
					(error as { error?: string }).error || "Unknown error"
				}`
			);
		}

		const data = (await response.json()) as { token?: string };

		if (!data.token) {
			throw new Error("CSRF token not received from server");
		}

		cachedCsrfToken = data.token;

		return cachedCsrfToken;
	} catch (error) {
		throw new Error(
			`CSRF token fetch failed: ${
				error instanceof Error ? error.message : "Unknown error"
			}`
		);
	}
}

interface CSRFFetchOptions extends Omit<RequestInit, "body"> {
	body?: BodyInit | Record<string, unknown>;
}

export async function csrfFetch(
	url: string,
	options: CSRFFetchOptions = {}
): Promise<Response> {
	const method = (options.method ?? "GET").toUpperCase();

	const safeMethod = ["GET", "HEAD", "OPTIONS"].includes(method);

	const headers = new Headers(options.headers);

	if (options.body && !headers.has("Content-Type")) {
		headers.set("Content-Type", "application/json");
	}

	let body: BodyInit | undefined = options.body as BodyInit;

	if (
		options.body &&
		typeof options.body === "object" &&
		!(options.body instanceof Blob ||
			options.body instanceof ArrayBuffer ||
			options.body instanceof FormData ||
			typeof options.body === "string")
	) {
		body = JSON.stringify(options.body);
	}

	if (!safeMethod) {
		try {
			const token = await getCsrfToken();

			headers.set("X-CSRF-Token", token);
		} catch (error) {
			throw error;
		}
	}

	return fetch(url, {
		...options,
		method,
		headers,
		body,
		credentials: "include",
	});
}

export function clearCsrfTokenCache(): void {
	cachedCsrfToken = null;
}