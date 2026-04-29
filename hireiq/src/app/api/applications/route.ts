import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { uploadBufferToCloudinary } from "@/lib/cloudinary";
import { prisma } from "@/lib/db";

const createApplicationSchema = z.object({
	jobId: z.string().min(1, "A job id is required"),
	resumeUrl: z.string().url("A valid resume URL is required").optional(),
	coverLetter: z.string().trim().max(2000).optional().default(""),
});

const MAX_RESUME_SIZE = 5 * 1024 * 1024;

function isPdfResume(file: File) {
	return file.type === "application/pdf";
}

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
	const payload = formData
		? Object.fromEntries(formData.entries())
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
	const resumeFile = formData?.get("file");
	let finalResumeUrl = resumeUrl ?? "";

	if (resumeFile instanceof File) {
		if (resumeFile.size > MAX_RESUME_SIZE) {
			return NextResponse.json({ error: "Resume file must be 5MB or less" }, { status: 400 });
		}

		if (!isPdfResume(resumeFile)) {
			return NextResponse.json({ error: "Only PDF resumes are allowed" }, { status: 400 });
		}

		const buffer = Buffer.from(await resumeFile.arrayBuffer());
		const upload = await uploadBufferToCloudinary(buffer, {
			folder: "hireiq/resumes",
			resource_type: "raw",
			use_filename: true,
			unique_filename: false,
			overwrite: false,
		});

		finalResumeUrl = upload.secure_url;
	}

	if (!finalResumeUrl) {
		return NextResponse.json({ error: "A resume file is required" }, { status: 400 });
	}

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
			resumeUrl: finalResumeUrl,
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
