import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return NextResponse.json([], { status: 200 });
	}

	const applications = await prisma.application.findMany({
		where: {
			candidateId: session.user.id,
		},
		orderBy: {
			createdAt: "desc",
		},
		select: {
			id: true,
			stage: true,
			createdAt: true,
			resumeUrl: true,
			coverLetter: true,
			job: {
				select: {
					id: true,
					title: true,
					location: true,
					isRemote: true,
				},
			},
		},
	});

	return NextResponse.json(applications);
}
