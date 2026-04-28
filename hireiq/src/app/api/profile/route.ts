import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
	}

	const profile = await prisma.user.findUnique({
		where: {
			id: session.user.id,
		},
		select: {
			name: true,
			email: true,
			avatarUrl: true,
		},
	});

	if (!profile) {
		return NextResponse.json({ error: "Profile not found" }, { status: 404 });
	}

	return NextResponse.json(profile);
}

export async function PUT(request: NextRequest) {
	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
	}

	const body = await request.json();

	const profile = await prisma.user.update({
		where: {
			id: session.user.id,
		},
		data: {
			avatarUrl: typeof body.avatarUrl === "string" ? body.avatarUrl : undefined,
		},
		select: {
			name: true,
			email: true,
			avatarUrl: true,
		},
	});

	return NextResponse.json(profile);
}
