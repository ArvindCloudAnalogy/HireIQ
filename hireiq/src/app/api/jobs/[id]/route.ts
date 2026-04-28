import { NextResponse, type NextRequest } from "next/server";

import { prisma } from "@/lib/db";

export async function GET(
	_request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	const { id } = await params;

	const job = await prisma.job.findUnique({
		where: {
			id,
		},
		select: {
			id: true,
			title: true,
			description: true,
			requirements: true,
			skills: true,
			location: true,
			salaryMin: true,
			salaryMax: true,
			isRemote: true,
			isActive: true,
			applicationDeadline: true,
			createdAt: true,
			postedBy: {
				select: {
					name: true,
				},
			},
		},
	});

	if (!job) {
		return NextResponse.json({ error: "Job not found" }, { status: 404 });
	}

	return NextResponse.json(job);
}
