import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const signupSchema = z.object({
	name: z.string().trim().min(2).max(80),
	email: z.string().trim().email(),
	password: z.string()
		.min(8)
		.regex(/[A-Z]/, "Must include uppercase")
		.regex(/[a-z]/, "Must include lowercase")
		.regex(/[0-9]/, "Must include number")
		.regex(/[!@#$%^&*()-+]/, "Must include special character")
});

export async function POST(request: Request) {
	try {
		const payload = await request.json();
		const parsed = signupSchema.safeParse(payload);

		if (!parsed.success) {
			return NextResponse.json(
				{
					error: "Invalid signup data",
					issues: parsed.error.flatten().fieldErrors,
				},
				{ status: 400 },
			);
		}

		const { name, email, password } = parsed.data;
		const normalizedEmail = email.toLowerCase();

		const existingUser = await prisma.user.findUnique({
			where: {
				email: normalizedEmail,
			},
			select: {
				id: true,
				password: true,
			},
		});

		if (existingUser) {
			return NextResponse.json(
				{
					error: "An account with this email already exists. Sign in instead.",
				},
				{ status: 409 },
			);
		}

		const passwordHash = await hash(password, 12);

		const user = await prisma.user.create({
			data: {
				name,
				email: normalizedEmail,
				password: passwordHash,
			},
			select: {
				id: true,
				name: true,
				email: true,
				role: true,
				avatarUrl: true,
			},
		});

		return NextResponse.json(
			{
				data: user,
			},
			{ status: 201 },
		);
	} catch (error) {
		console.error("Signup route error:", error);

		return NextResponse.json(
			{
				error: "Unable to create account right now.",
			},
			{ status: 500 },
		);
	}
}
