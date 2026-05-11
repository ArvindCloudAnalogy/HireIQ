import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { validateCsrfRequest } from "@/lib/csrf";
import { prisma } from "@/lib/db";
import { createErrorResponse, requireRole } from "@/lib/utils";

const updateApplicationStageSchema = z.object({
	stage: z.enum(["APPLIED", "SCREENING", "INTERVIEW", "OFFER", "HIRED", "REJECTED"]),
});

const applicationDetailSelect = {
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
} as const;

export async function GET(
	_request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	const { id } = await params;

	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return createErrorResponse("Unauthorized", 401);
	}

	const roleCheck = requireRole(session.user, ["HR_MANAGER", "CANDIDATE"]);
	if (roleCheck) {
		return roleCheck;
	}

	const application =
		session.user.role === "HR_MANAGER"
			? await prisma.application.findUnique({
				where: { id },
				select: applicationDetailSelect,
			})
			: await prisma.application.findFirst({
				where: {
					id,
					candidateId: session.user.id,
				},
				select: applicationDetailSelect,
			});

	if (!application) {
		return createErrorResponse("Application not found", 404);
	}

	return NextResponse.json(application);
}

export async function PUT(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	// Validate CSRF token for this unsafe method
	const csrfError = await validateCsrfRequest(request);
	if (csrfError) {
		return csrfError;
	}

	const { id } = await params;
	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return createErrorResponse("Unauthorized", 401);
	}

	const roleCheck = requireRole(session.user, ["HR_MANAGER"]);
	if (roleCheck) {
		return roleCheck;
	}

	const parsed = updateApplicationStageSchema.safeParse(await request.json());
	if (!parsed.success) {
		return NextResponse.json(
			{ error: "Validation error", details: parsed.error.flatten() },
			{ status: 400 }
		);
	}

	const application = await prisma.application.findUnique({
		where: { id },
		select: { id: true },
	});

	if (!application) {
		return createErrorResponse("Application not found", 404);
	}

	const updatedApplication = await prisma.application.update({
		where: { id },
		data: {
			stage: parsed.data.stage,
		},
		select: applicationDetailSelect,
	});

	return NextResponse.json(updatedApplication);
}

export async function DELETE(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	// Validate CSRF token for this unsafe method
	const csrfError = await validateCsrfRequest(request);
	if (csrfError) {
		return csrfError;
	}

	const { id } = await params;
	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return createErrorResponse("Unauthorized", 401);
	}

	const roleCheck = requireRole(session.user, ["CANDIDATE"]);
	if (roleCheck) {
		return roleCheck;
	}

	const application = await prisma.application.findUnique({
		where: { id },
		select: { candidateId: true },
	});

	if (!application) {
		return createErrorResponse("Application not found", 404);
	}

	if (application.candidateId !== session.user.id) {
		return createErrorResponse("Forbidden: You can only withdraw your own application", 403);
	}

	await prisma.application.delete({
		where: { id },
	});

	return NextResponse.json({ success: true, message: "Application withdrawn successfully" });
}
