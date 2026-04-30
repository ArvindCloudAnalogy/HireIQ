import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

const createApplicationSchema = z.object({
	jobId: z.string().min(1, "A job id is required"),
	resumeUrl: z.string().url("A valid resume URL is required"),
	coverLetter: z.string().trim().max(2000).optional().default(""),
});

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
					postedBy: {
						select: {
							id: true,
							name: true,
						},
					},
				},
			},
		},
	});

	return NextResponse.json(applications);
}

export async function POST(request: NextRequest) {
	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
		return NextResponse.json({ error: "Job not found" }, { status: 404 });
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
		return NextResponse.json({ error: "You have already applied for this job" }, { status: 409 });
	}

	const application = await prisma.application.create({
		data: {
			candidateId: session.user.id,
			jobId,
			resumeUrl,
			coverLetter: coverLetter || null,
		},
		select: {
			id: true,
			stage: true,
			createdAt: true,
			resumeUrl: true,
			coverLetter: true,
		},
	});

	return NextResponse.json(application, { status: 201 });
}
