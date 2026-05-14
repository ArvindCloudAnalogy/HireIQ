import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/utils";

export async function GET() {
	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return NextResponse.json({
			activeJobs: 0,
			totalApplicants: 0,
			inPipeline: 0,
			offersMade: 0,
		});
	}

	const roleCheck = requireRole(session.user, ["HR_MANAGER"]);
	if (roleCheck) {
		return roleCheck;
	}

	const [activeJobs, totalApplicants, inPipeline, offersMade] = await Promise.all([
		prisma.job.count({
			where: {
				postedById: session.user.id,
				isActive: true,
			},
		}),
		prisma.application.count({
			where: {
				job: {
					postedById: session.user.id,
				},
			},
		}),
		prisma.application.count({
			where: {
				job: {
					postedById: session.user.id,
				},
				stage: {
					in: ["APPLIED", "SCREENING", "INTERVIEW"],
				},
			},
		}),
		prisma.application.count({
			where: {
				job: {
					postedById: session.user.id,
				},
				stage: "OFFER",
			},
		}),
	]);

	return NextResponse.json({
		activeJobs,
		totalApplicants,
		inPipeline,
		offersMade,
	});
}
