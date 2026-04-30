import type { NextAuthOptions } from "next-auth";
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GitHubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { compare } from "bcryptjs";
import type { PrismaClient as NextAuthPrismaClient } from "@prisma/client";
import type { Adapter, AdapterUser } from "next-auth/adapters";
import { z } from "zod";

import { prisma } from "@/lib/db";
import type { Role } from "@/generated/prisma/enums";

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

const baseAdapter = PrismaAdapter(prisma as unknown as NextAuthPrismaClient) as Adapter;

const adapter: Adapter = {
	...baseAdapter,
	async createUser(user: AdapterUser) {
		const mappedUser = mapAdapterUser(user);
		const name = mappedUser.name ?? mappedUser.email ?? "User";
		const email = mappedUser.email ?? "";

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
		maxAge: 1 * 24 * 60 * 60,// one day in seconds
	},
	pages: {
		signIn: "/login",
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
			async authorize(credentials) {
				const parsed = credentialSchema.safeParse(credentials);

				if (!parsed.success) {
					return null;
				}

				const { email, password } = parsed.data;

				const user = await prisma.user.findUnique({
					where: {
						email: email.toLowerCase(),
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

				if (!user?.password) {
					return null;
				}

				const isPasswordValid = await compare(password, user.password);

				if (!isPasswordValid) {
					return null;
				}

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
				token.role = authUser.role ?? dbUser?.role ?? "CANDIDATE";
				token.avatarUrl = authUser.avatarUrl ?? authUser.image ?? dbUser?.avatarUrl ?? null;
				token.name = authUser.name ?? dbUser?.name ?? authUser.email?.split("@")[0] ?? "User";
				token.email = authUser.email ?? dbUser?.email ?? "";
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
				session.user.role = (token.role ?? "CANDIDATE") as Role;
				session.user.avatarUrl = token.avatarUrl ?? null;
				session.user.image = token.avatarUrl ?? null;
				session.user.name = token.name ?? session.user.name;
				session.user.email = token.email ?? session.user.email;
			}

			return session;
		},
	},
	secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);
