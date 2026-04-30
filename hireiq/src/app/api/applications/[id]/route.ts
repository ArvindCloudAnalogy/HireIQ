import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
	_request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	const { id } = await params;

	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
	}

	const application = await prisma.application.findFirst({
		where: {
			id,
			candidateId: session.user.id,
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
					description: true,
					requirements: true,
					skills: true,
					location: true,
					isRemote: true,
					postedBy: {
						select: {
							id: true,
							name: true,
						},
					},
				},
			},
			interviews: {
				orderBy: {
					scheduledAt: "desc",
				},
				select: {
					id: true,
					scheduledAt: true,
					mode: true,
					meetingLink: true,
					notes: true,
					feedback: true,
					rating: true,
					recommendation: true,
					completedAt: true,
				},
			},
		},
	});

	if (!application) {
		return NextResponse.json({ error: "Application not found" }, { status: 404 });
	}

	return NextResponse.json(application);
}
