import type { NextAuthOptions } from "next-auth";
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GitHubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { compare } from "bcryptjs";
import type { Adapter, AdapterUser } from "next-auth/adapters";
import { z } from "zod";
import { prisma } from "@/lib/db";
import {
	checkLoginRateLimit,
	getLoginLockoutState,
	recordLoginAttempt,
} from "@/lib/ratelimit";
import logger from "@/lib/logger";
import type { Role } from "@/generated/prisma/enums";

if (!process.env.NEXTAUTH_SECRET) {
	throw new Error(
		"NEXTAUTH_SECRET environment variable is not set. " +
		"Please set NEXTAUTH_SECRET in your .env.local file for secure session management."
	);
}

type AuthUser = {
	id: string;
	email: string;
	name: string;
	role: Role;
	avatarUrl: string | null;
	image: string | null;
};

type TokenUser = {
	id: string;
	email?: string | null;
	name?: string | null;
	image?: string | null;
	role?: Role | null;
	avatarUrl?: string | null;
};

const credentialSchema = z.object({
	email: z.string().trim().email(),
	password: z.string().min(1),
});

function mapAdapterUser(user: AdapterUser & { avatarUrl?: string | null }) {
	const { image, avatarUrl, ...rest } = user;

	return {
		...rest,
		avatarUrl: avatarUrl ?? image ?? null,
	};
}

function toAdapterUser(user: {
	id: string;
	name: string;
	email: string;
	avatarUrl: string | null;
	password: string | null;
	role: Role;
	createdAt: Date;
	updatedAt: Date;
}): AdapterUser {
	return {
		id: user.id,
		name: user.name,
		email: user.email,
		emailVerified: null,
		image: user.avatarUrl,
		avatarUrl: user.avatarUrl,
		role: user.role,
	};
}

const baseAdapter = PrismaAdapter(
	prisma as unknown as Parameters<typeof PrismaAdapter>[0]
) as Adapter;

const adapter: Adapter = {
	...baseAdapter,
	async createUser(user: AdapterUser) {
		const mappedUser = mapAdapterUser(user);
		const name = mappedUser.name ?? mappedUser.email ?? "User";
		const email = (mappedUser.email ?? "").toLowerCase().trim();

		return toAdapterUser(await prisma.user.create({
			data: {
				name,
				email,
				avatarUrl: mappedUser.avatarUrl,
			},
		}));
	},
	async updateUser(user: Partial<AdapterUser> & Pick<AdapterUser, "id">) {
		const mappedUser = mapAdapterUser(user as AdapterUser);
		const data: { name?: string; email?: string; avatarUrl?: string | null } = {};

		if (mappedUser.name) {
			data.name = mappedUser.name;
		}

		if (mappedUser.email) {
			data.email = mappedUser.email;
		}

		if (mappedUser.avatarUrl !== undefined) {
			data.avatarUrl = mappedUser.avatarUrl;
		}

		return toAdapterUser(await prisma.user.update({
			where: {
				id: mappedUser.id,
			},
			data,
		}));
	},
};

export const authOptions: NextAuthOptions = {
	adapter,
	session: {
		strategy: "jwt",
		maxAge: 7 * 24 * 60 * 60, // 7 days - hard limit for session lifetime
		updateAge: 8 * 60 * 60, // 8 hour - refresh token on each request if older than this
	},
	pages: {
		signIn: "/login",
		error: "/login",
	},
	providers: [
		...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
			? [
				GoogleProvider({
					clientId: process.env.GOOGLE_CLIENT_ID,
					clientSecret: process.env.GOOGLE_CLIENT_SECRET,
				}),
			]
			: []),
		...(process.env.GITHUB_ID && process.env.GITHUB_SECRET
			? [
				GitHubProvider({
					clientId: process.env.GITHUB_ID,
					clientSecret: process.env.GITHUB_SECRET,
				}),
			]
			: []),
		CredentialsProvider({
			name: "Credentials",
			credentials: {
				email: { label: "Email", type: "email" },
				password: { label: "Password", type: "password" },
			},
			async authorize(credentials, req) {
				const parsed = credentialSchema.safeParse(credentials);

				if (!parsed.success) {
					return null;
				}

				const email = parsed.data.email.trim().toLowerCase();
				const { password } = parsed.data;

				if (!email) {
					return null;
				}

				const lockoutState = await getLoginLockoutState(email);

				if (lockoutState.locked) {
					logger.warn({ email, lockedUntil: lockoutState.lockedUntil }, "Account is locked due to repeated login failures");
					throw new Error("ACCOUNT_LOCKED");
				}

				const rateLimitResult = await checkLoginRateLimit(email, req?.headers);

				if (!rateLimitResult.success) {
					logger.warn({ email }, "Login rate limit exceeded");
					throw new Error("RATE_LIMIT_EXCEEDED");
				}

				let user;

				try {
					user = await prisma.user.findFirst({
						where: {
							email,
						},
						select: {
							id: true,
							name: true,
							email: true,
							password: true,
							role: true,
							avatarUrl: true,
						},
					});
				} catch (error) {
					logger.error({ err: error }, "Credentials auth lookup failed");
					return null;
				}

				if (!user?.password) {
					await recordLoginAttempt(email, false, req?.headers);
					return null;
				}

				const isPasswordValid = await compare(password, user.password);

				if (!isPasswordValid) {
					const attemptState = await recordLoginAttempt(email, false, req?.headers);

					if (attemptState.locked) {
						logger.warn({ email, lockedUntil: attemptState.lockedUntil }, "Account locked after repeated login failures");
						throw new Error("ACCOUNT_LOCKED");
					}

					return null;
				}

				await recordLoginAttempt(email, true, req?.headers);

				return {
					id: user.id,
					name: user.name ?? user.email.split("@")[0],
					email: user.email,
					role: user.role,
					avatarUrl: user.avatarUrl,
					image: user.avatarUrl,
				} satisfies AuthUser;
			},
		}),
	],
	callbacks: {
		async jwt({ token, user, trigger, session }) {
			if (user) {
				const authUser = user as TokenUser;
				const dbUser = await prisma.user.findUnique({
					where: {
						id: authUser.id,
					},
					select: {
						id: true,
						name: true,
						email: true,
						role: true,
						avatarUrl: true,
					},
				});

				token.sub = authUser.id;
				token.id = authUser.id;
				token.role = authUser.role ?? dbUser?.role;
				token.avatarUrl = authUser.avatarUrl ?? authUser.image ?? dbUser?.avatarUrl ?? null;
				token.name = authUser.name ?? dbUser?.name ?? authUser.email?.split("@")[0] ?? "User";
				token.email = authUser.email ?? dbUser?.email ?? "";
			} else {
				
				const userId = token.id ?? token.sub;
				if (userId) {
					const dbUser = await prisma.user.findUnique({
						where: {
							id: String(userId),
						},
						select: {
							role: true,
						},
					});

					if (dbUser) {
						token.role = dbUser.role;
					}
				}
			}

			if (trigger === "update" && session?.user) {
				token.avatarUrl = session.user.avatarUrl ?? token.avatarUrl ?? null;
				token.name = session.user.name ?? token.name;
				token.email = session.user.email ?? token.email;
			}

			return token;
		},
		async session({ session, token }) {
			if (session.user) {
				session.user.id = token.id ?? token.sub ?? "";
				session.user.role = token.role ?? session.user.role;
				session.user.avatarUrl = token.avatarUrl ?? null;
				session.user.image = token.avatarUrl ?? null;
				session.user.name = token.name ?? session.user.name;
				session.user.email = token.email ?? session.user.email;
			}

			return session;
		},
	},
	secret: process.env.NEXTAUTH_SECRET!,
};

// Log which providers are enabled (non-sensitive) to help debugging in production
const enabledProviders = [
	...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? ["google"] : []),
	...(process.env.GITHUB_ID && process.env.GITHUB_SECRET ? ["github"] : []),
	"credentials",
];

logger.info({ providers: enabledProviders }, "Auth providers configured");

export default NextAuth(authOptions);
