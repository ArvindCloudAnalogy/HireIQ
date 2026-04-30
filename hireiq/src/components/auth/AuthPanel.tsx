"use client";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getProviders, signIn } from "next-auth/react";
import {
	ArrowRight,
	BadgeCheck,
	LockKeyhole,
	Sparkles,
	Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

type AuthMode = "login" | "signup";
type ProviderId = "google" | "github";

function getCallbackUrl(searchParams: ReturnType<typeof useSearchParams>) {
	return searchParams?.get("callbackUrl") ?? "/candidate";
}

export function AuthPanel({ mode }: { mode: AuthMode }) {
	const router = useRouter();
	const searchParams = useSearchParams();
	const callbackUrl = useMemo(() => getCallbackUrl(searchParams), [searchParams]);
	const [isPending, startTransition] = useTransition();
	const [availableProviders, setAvailableProviders] = useState<Partial<Record<ProviderId, boolean>>>({});
	const [error, setError] = useState<string | null>(null);
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");

	const isSignup = mode === "signup";
	const submitLabel = isSignup ? "Create account" : "Sign in";
	const helperLabel = isSignup ? "Start hiring or apply in minutes" : "Welcome back";
	const hasOAuthProviders = availableProviders.google || availableProviders.github;

	useEffect(() => {
		let isMounted = true;

		void getProviders().then((providers) => {
			if (!isMounted) {
				return;
			}

			setAvailableProviders({
				google: Boolean(providers?.google),
				github: Boolean(providers?.github),
			});
		});

		return () => {
			isMounted = false;
		};
	}, []);

	const handleProviderSignIn = (provider: "google" | "github") => {
		startTransition(() => {
			void signIn(provider, { callbackUrl });
		});
	};

	const formatSignupErrors = (issues: Record<string, string[] | undefined>) => {
		const messages = Object.values(issues)
			.flatMap((values) => values ?? [])
			.filter(Boolean);

		return messages[0] ?? "Unable to create account.";
	};

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError(null);

		startTransition(async () => {
			if (isSignup) {
				const response = await fetch("/api/auth/signup", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ name, email, password }),
				});

				const result = await response.json();

				if (!response.ok) {
					setError(result?.issues ? formatSignupErrors(result.issues) : result?.error ?? "Unable to create account.");
					return;
				}

				const signInResult = await signIn("credentials", {
					email,
					password,
					callbackUrl,
					redirect: false,
				});

				if (!signInResult?.ok) {
					setError("Account created, but sign in failed. Please sign in manually.");
					return;
				}

				router.push(signInResult.url ?? callbackUrl);
				return;
			}

			const signInResult = await signIn("credentials", {
				email,
				password,
				callbackUrl,
				redirect: false,
			});

			if (!signInResult?.ok) {
				setError(signInResult?.error === "CredentialsSignin" ? "Invalid email or password." : signInResult?.error ?? "Sign in failed.");
				return;
			}

			router.push(signInResult?.url ?? callbackUrl);
		});
	};

	return (
		<div className="relative min-h-screen overflow-hidden bg-linear-to-b from-(--mantl-muted) to-white px-4 py-10 text-slate-900 sm:px-6 lg:px-8">
			<div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
				<section className="relative hidden h-full overflow-hidden rounded-2xl border border-gray-200 bg-white p-8 shadow-lg md:flex text-slate-900">
					<img
						src="/assets/logo_HireIQ.svg"
						alt=""
						aria-hidden="true"
						className="pointer-events-none absolute -right-20 top-1/2 h-[68%] max-h-[520px] -translate-y-1/2 opacity-[0.045]"
					/>
					<div className="pointer-events-none absolute inset-0 bg-white/72" aria-hidden="true" />
					<div className="relative z-10 flex h-full flex-col justify-start gap-9 pt-4 lg:pt-6">
						<div className="space-y-5">
							<div className="inline-flex items-center gap-2 rounded-full border border-(--mantl-primary)/20 bg-(--mantl-primary)/10 px-3 py-1 text-xs font-medium text-(--mantl-primary)">
								<Sparkles className="size-3.5" />
								NextAuth, Prisma, and role-based access
							</div>
							<h1 className="max-w-lg text-4xl font-semibold tracking-tight text-slate-900 lg:text-5xl">
								HireIQ keeps hiring process in one secure flow.
							</h1>
							<p className="max-w-xl text-base leading-7 text-slate-600">
								Use one account to post jobs, apply to roles, and route users into the right
								dashboard automatically.
							</p>
						</div>

						<div className="grid gap-3 sm:grid-cols-3">
							<div className="rounded-2xl border border-gray-200 bg-white/85 p-4 shadow-sm backdrop-blur-sm">
								<BadgeCheck className="mb-3 size-5 text-(--mantl-primary)" />
								<p className="text-sm font-medium text-slate-900">Credential login</p>
								<p className="mt-1 text-sm text-slate-600">Secure password sign in with JWT sessions.</p>
							</div>
							<div className="rounded-2xl border border-gray-200 bg-white/85 p-4 shadow-sm backdrop-blur-sm">
								<Users className="mb-3 size-5 text-(--mantl-primary)" />
								<p className="text-sm font-medium text-slate-900">Role routing</p>
								<p className="mt-1 text-sm text-slate-600">Users land in candidate, HR, or interviewer areas.</p>
							</div>
							<div className="rounded-2xl border border-gray-200 bg-white/85 p-4 shadow-sm backdrop-blur-sm">
								<LockKeyhole className="mb-3 size-5 text-(--mantl-primary)" />
								<p className="text-sm font-medium text-slate-900">OAuth ready</p>
								<p className="mt-1 text-sm text-slate-600">Google and GitHub can join the same auth stack.</p>
							</div>
						</div>
					</div>
				</section>

				<Card className="overflow-hidden border border-gray-200 bg-white text-slate-900 shadow-lg">
					<CardHeader className="space-y-2 border-b border-gray-100 bg-white p-8">
						<div className="flex items-center gap-2 text-(--mantl-primary)">
							<img
								src="/assets/logo_HireIQ.svg"
								alt="HireIQ"
								className="size-5 shrink-0"
							/>
							<span className="text-sm font-medium uppercase tracking-[0.2em]">HireIQ Auth</span>
						</div>
						<CardTitle className="text-3xl font-semibold text-slate-900">{helperLabel}</CardTitle>
						<CardDescription className="text-slate-600">
							{isSignup
								? "Create your workspace and sign in immediately."
								: "Use your email/password or continue with a provider."}
						</CardDescription>
					</CardHeader>

					<CardContent className="space-y-6 p-8">
						{hasOAuthProviders ? (
							<div className="grid gap-3 sm:grid-cols-2">
								{availableProviders.google ? (
									<Button
										type="button"
										variant="outline"
										className="h-11 border border-gray-200 bg-white text-slate-700 hover:bg-gray-50"
										onClick={() => handleProviderSignIn("google")}
										disabled={isPending}
									>
										<img
											src="/google-icon-logo-svgrepo-com.svg"
											alt="Google"
											className="size-4 shrink-0"
										/>
										Continue with Google
									</Button>
								) : null}
								{availableProviders.github ? (
									<Button
										type="button"
										variant="outline"
										className="h-11 border border-gray-200 bg-white text-slate-700 hover:bg-gray-50"
										onClick={() => handleProviderSignIn("github")}
										disabled={isPending}
									>
										<img
											src="/github-svgrepo-com.svg"
											alt="GitHub"
											className="size-4 shrink-0"
										/>
										Continue with GitHub
									</Button>
								) : null}
							</div>
						) : null}

						<div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
							<Separator className="bg-gray-200" />
							<span className="whitespace-nowrap text-xs uppercase tracking-[0.25em] text-slate-500">
								or
							</span>
							<Separator className="bg-gray-200" />
						</div>

						<form className="space-y-4" onSubmit={handleSubmit}>
							{isSignup ? (
								<div className="space-y-2">
									<Label htmlFor="name" className="text-slate-700">Full name</Label>
									<Input
										id="name"
										value={name}
										onChange={(event) => setName(event.target.value)}
										placeholder="Your Name"
										className="h-11 border border-gray-200 bg-slate-50 text-slate-900 placeholder:text-slate-400"
										autoComplete="name"
										required
									/>
								</div>
							) : null}

							<div className="space-y-2">
								<Label htmlFor="email" className="text-slate-700">Email address</Label>
								<Input
									id="email"
									type="email"
									value={email}
									onChange={(event) => setEmail(event.target.value)}
									placeholder="you@mail.com"
									className="h-11 border border-gray-200 bg-slate-50 text-slate-900 placeholder:text-slate-400"
									autoComplete="email"
									required
								/>
							</div>

							<div className="space-y-2">
								<Label htmlFor="password" className="text-slate-700">Password</Label>
								<Input
									id="password"
									type="password"
									value={password}
									onChange={(event) => setPassword(event.target.value)}
									placeholder="••••••••"
									className="h-11 border border-gray-200 bg-slate-50 text-slate-900 placeholder:text-slate-400"
									autoComplete={isSignup ? "new-password" : "current-password"}
									required
								/>
							</div>

							{error ? (
								<div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
									{error}
								</div>
							) : null}

							<Button type="submit" className="h-11 w-full bg-(--mantl-primary) text-(--mantl-primary-foreground) hover:opacity-95" disabled={isPending}>
								{isPending ? "Please wait..." : submitLabel}
								<ArrowRight className="size-4" />
							</Button>
						</form>

						<p className="text-sm text-slate-600">
							{isSignup ? "Already have an account?" : "Need an account?"} {" "}
							<a href={isSignup ? "/login" : "/signup"} className="font-medium text-(--mantl-primary) hover:opacity-90">
								{isSignup ? "Sign in" : "Create one"}
							</a>
						</p>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
