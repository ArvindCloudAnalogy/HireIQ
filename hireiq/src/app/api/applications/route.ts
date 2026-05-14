import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createErrorResponse, requireRole } from "@/lib/utils";

const createApplicationSchema = z.object({
	jobId: z.string().min(1, "A job id is required"),
	resumeUrl: z.url({
		error: "A valid resume URL is required",
	}),
	coverLetter: z.string().trim().max(2000).optional().default(""),
});
const applicationListSelect = {
	id: true,
	stage: true,
	createdAt: true,
	resumeUrl: true,
	coverLetter: true,
	aiScore: true,
	parsedData: true,
	job: {
		select: {
			id: true,
			title: true,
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
	candidate: {
		select: {
			id: true,
			name: true,
			email: true,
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
			completedAt: true,
			interviewer: {
				select: {
					id: true,
					name: true,
					email: true,
				},
			},
		},
	},
} as const;

export async function GET() {
	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return createErrorResponse("Unauthorized", 401);
	}

	const roleCheck = requireRole(session.user, ["HR_MANAGER", "CANDIDATE"]);
	if (roleCheck) {
		return roleCheck;
	}

	const applications = await prisma.application.findMany({
		where:
			session.user.role === "HR_MANAGER"
				? undefined
				: {
					candidateId: session.user.id,
				},
		orderBy: {
			createdAt: "desc",
		},
		select: applicationListSelect,
	});

	return NextResponse.json(applications);
}

export async function POST(request: NextRequest) {


	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return createErrorResponse("Unauthorized", 401);
	}

	const roleCheck = requireRole(session.user, ["CANDIDATE"]);
	if (roleCheck) {
		return roleCheck;
	}

	const contentType = request.headers.get("content-type") ?? "";
	const isMultipart = contentType.includes("multipart/form-data");
	const formData = isMultipart ? await request.formData() : null;
	const payload = isMultipart
		? Object.fromEntries(formData?.entries() ?? [])
		: contentType.includes("application/json")
			? await request.json()
			: Object.fromEntries((await request.formData()).entries());

	const parsed = createApplicationSchema.safeParse(payload);

	if (!parsed.success) {
		return NextResponse.json(
			{ error: parsed.error.issues[0]?.message ?? "Invalid application payload" },
			{ status: 400 }
		);
	}

	const { jobId, resumeUrl, coverLetter } = parsed.data;

	const job = await prisma.job.findUnique({
		where: {
			id: jobId,
		},
		select: {
			id: true,
		},
	});

	if (!job) {
		return createErrorResponse("Job not found", 404);
	}

	const existingApplication = await prisma.application.findFirst({
		where: {
			candidateId: session.user.id,
			jobId,
		},
		select: {
			id: true,
		},
	});

	if (existingApplication) {
		return createErrorResponse("You have already applied for this job", 409);
	}

	const application = await prisma.application.create({
		data: {
			candidateId: session.user.id,
			jobId,
			resumeUrl,
			coverLetter: coverLetter || null,
		},
		select: applicationListSelect,
	});

	return NextResponse.json(application, { status: 201 });
}
