import { Suspense } from "react";

import { AuthPanel } from "@/components/auth/AuthPanel";

type SearchParams = {
	error?: string | string[] | undefined;
};

export default async function LoginPage({
	searchParams,
}: {
	searchParams?: Promise<SearchParams>;
}) {
	const resolvedSearchParams = searchParams ? await searchParams : undefined;
	const rawError = Array.isArray(resolvedSearchParams?.error)
		? resolvedSearchParams.error[0]
		: resolvedSearchParams?.error;

	const ERROR_MESSAGES: Record<string, string> = {
		ACCOUNT_LOCKED: "Your account is temporarily locked. Please try again later.",
		RATE_LIMIT_EXCEEDED: "Too many login attempts. Please wait before trying again.",
		CredentialsSignin: "Invalid email or password.",
	};

	const mappedError = rawError ? (ERROR_MESSAGES[rawError] ?? "Something went wrong. Please try again.") : null;

	return (
		<Suspense fallback={null}>
			<AuthPanel mode="login" initialError={mappedError} />
		</Suspense>
	);
}