import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return NextResponse.json([], { status: 200 });
	}

	const interviews = await prisma.interview.findMany({
		where: {
			application: {
				candidateId: session.user.id,
			},
		},
		orderBy: {
			scheduledAt: "asc",
		},
		select: {
			id: true,
			scheduledAt: true,
			mode: true,
			meetingLink: true,
			notes: true,
			completedAt: true,
			application: {
				select: {
					job: {
						select: {
							title: true,
						},
					},
				},
			},
		},
	});

	return NextResponse.json(interviews);
}
