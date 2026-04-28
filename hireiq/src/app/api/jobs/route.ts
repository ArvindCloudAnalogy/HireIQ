import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";

export async function GET() {
	const jobs = await prisma.job.findMany({
		where: {
			isActive: true,
		},
		orderBy: {
			createdAt: "desc",
		},
		select: {
			id: true,
			title: true,
			description: true,
			location: true,
			isRemote: true,
			skills: true,
			postedBy: {
				select: {
					name: true,
				},
			},
		},
	});

	return NextResponse.json(jobs);
}
