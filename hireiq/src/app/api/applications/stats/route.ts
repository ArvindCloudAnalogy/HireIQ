import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return NextResponse.json({
			total: 0,
			applied: 0,
			screening: 0,
			interview: 0,
			offer: 0,
			rejected: 0,
		});
	}

	const grouped = await prisma.application.groupBy({
		by: ["stage"],
		where: {
			candidateId: session.user.id,
		},
		_count: {
			id: true,
		},
	});

	const counts = grouped.reduce(
		(accumulator, item) => {
			accumulator[item.stage] = item._count.id;
			return accumulator;
		},
		{
			APPLIED: 0,
			SCREENING: 0,
			INTERVIEW: 0,
			OFFER: 0,
			HIRED: 0,
			REJECTED: 0,
		}
	);

	return NextResponse.json({
		total: grouped.reduce((sum, item) => sum + item._count.id, 0),
		applied: counts.APPLIED,
		screening: counts.SCREENING,
		interview: counts.INTERVIEW,
		offer: counts.OFFER,
		rejected: counts.REJECTED,
	});
}
