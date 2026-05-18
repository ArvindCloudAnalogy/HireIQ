import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

import { prisma } from "@/lib/db";

type HeaderBag = Record<string, string | string[] | undefined> | undefined | null;

const LOGIN_FAILURE_LOCK_THRESHOLD = 100;
const LOGIN_FAILURE_LOCK_DURATION_MS = 30 * 60 * 1000;

let loginRateLimit: Ratelimit | null = null;

function getHeaderValue(headers: HeaderBag, key: string): string | undefined {
	if (!headers) return undefined;

	const lookupKey = key.toLowerCase();
	const bag = headers as Record<string, string | string[] | undefined>;
	const raw = bag[lookupKey] ?? bag[key];

	if (!raw) return undefined;

	if (Array.isArray(raw)) return String(raw[0]);

	return String(raw);
}

function getClientIp(headers: HeaderBag): string {
	const forwardedFor = getHeaderValue(headers, "x-forwarded-for");

	if (forwardedFor) {
		const firstIp = forwardedFor.split(",")[0]?.trim();
		if (firstIp) return firstIp;
	}

	const realIp = getHeaderValue(headers, "x-real-ip")?.trim();
	if (realIp) return realIp;

	return "unknown";
}

function getLoginRateLimiter(): Ratelimit | null {
	if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
		return null;
	}

	if (!loginRateLimit) {
		loginRateLimit = new Ratelimit({
			redis: Redis.fromEnv(),
			limiter: Ratelimit.slidingWindow(50, "15 m"),
			analytics: true,
			prefix: "login-rate-limit",
		});
	}

	return loginRateLimit;
}

export async function checkLoginRateLimit(email: string, headers?: HeaderBag) {
	const limiter = getLoginRateLimiter();

	if (!limiter) {
		return {
			success: true,
			remaining: Number.POSITIVE_INFINITY,
			limit: Number.POSITIVE_INFINITY,
			reset: 0,
		};
	}

	const normalizedEmail = email.trim().toLowerCase();
	const ip = getClientIp(headers);
	const key = `${ip}:${normalizedEmail}`;

	try {
		return await limiter.limit(key);
	} catch {
		return {
			success: true,
			remaining: Number.POSITIVE_INFINITY,
			limit: Number.POSITIVE_INFINITY,
			reset: 0,
		};
	}
}

function normalizeEmail(email: string) {
	return email.trim().toLowerCase();
}

export async function getLoginLockoutState(email: string) {
	const normalizedEmail = normalizeEmail(email);
	const record = await prisma.loginAttempt.findUnique({
		where: {
			email: normalizedEmail,
		},
	});

	if (!record) {
		return {
			locked: false,
			failureCount: 0,
			lockedUntil: null as Date | null,
		};
	}

	if (record.lockedUntil && record.lockedUntil > new Date()) {
		return {
			locked: true,
			failureCount: record.failureCount,
			lockedUntil: record.lockedUntil,
		};
	}

	if (record.lockedUntil && record.lockedUntil <= new Date()) {
		await prisma.loginAttempt.update({
			where: {
				email: normalizedEmail,
			},
			data: {
				failureCount: 0,
				lockedUntil: null,
				lastFailedAt: null,
			},
		});
	}

	return {
		locked: false,
		failureCount: 0,
		lockedUntil: null as Date | null,
	};
}

export async function recordLoginAttempt(email: string, success: boolean, headers?: HeaderBag) {
	const normalizedEmail = normalizeEmail(email);
	const ip = getClientIp(headers);
	const now = new Date();

	const current = await prisma.loginAttempt.findUnique({
		where: {
			email: normalizedEmail,
		},
	});

	if (success) {
		await prisma.loginAttempt.upsert({
			where: {
				email: normalizedEmail,
			},
			create: {
				email: normalizedEmail,
				failureCount: 0,
				lockedUntil: null,
				lastFailedAt: null,
			},
			update: {
				failureCount: 0,
				lockedUntil: null,
				lastFailedAt: null,
			},
		});

		return {
			locked: false,
			failureCount: 0,
			lockedUntil: null as Date | null,
		};
	}

	const isLocked = current?.lockedUntil && current.lockedUntil > now;
	const resetExpiredLockout = current?.lockedUntil && current.lockedUntil <= now;
	const baseFailureCount = resetExpiredLockout ? 0 : current?.failureCount ?? 0;
	const nextFailureCount = baseFailureCount + 1;
	const lockedUntil = isLocked || nextFailureCount < LOGIN_FAILURE_LOCK_THRESHOLD
		? current?.lockedUntil ?? null
		: new Date(now.getTime() + LOGIN_FAILURE_LOCK_DURATION_MS);

	await prisma.loginAttempt.upsert({
		where: {
			email: normalizedEmail,
		},
		create: {
			email: normalizedEmail,
			failureCount: nextFailureCount,
			lockedUntil,
			lastFailedAt: now,
		},
		update: {
			failureCount: nextFailureCount,
			lockedUntil,
			lastFailedAt: now,
		},
	});

	return {
		locked: Boolean(lockedUntil && lockedUntil > now),
		failureCount: nextFailureCount,
		lockedUntil,
		ip,
	};
}