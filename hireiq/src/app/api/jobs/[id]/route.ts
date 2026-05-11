import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { validateCsrfRequest } from "@/lib/csrf";
import { prisma } from "@/lib/db";
import { createErrorResponse, requireRole } from "@/lib/utils";

const updateJobSchema = z.object({
	title: z.string().min(1, "Title is required").max(200).optional(),
	description: z.string().min(10, "Description must be at least 10 characters").max(5000).optional(),
	requirements: z.string().min(10, "Requirements must be at least 10 characters").max(2000).optional(),
	skills: z.array(z.string().min(1)).min(1, "At least one skill is required").optional(),
	location: z.string().optional(),
	salaryMin: z.number().positive("Salary must be positive").optional().nullable(),
	salaryMax: z.number().positive("Salary must be positive").optional().nullable(),
	isRemote: z.boolean().optional(),
	applicationDeadline: z.string().datetime().optional().nullable(),
});

type UpdateJobInput = z.infer<typeof updateJobSchema>;

export async function GET(
	_request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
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
				updatedAt: true,
				postedBy: {
					select: {
						id: true,
						name: true,
						email: true,
					},
				},
				_count: {
					select: {
						applications: true,
					},
				},
			},
		});

		if (!job) {
			return createErrorResponse("Job not found", 404);
		}

		return NextResponse.json(job);
	} catch (error) {
		console.error("Error fetching job:", error);
		return createErrorResponse("Failed to fetch job", 500);
	}
}

export async function PUT(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		// Validate CSRF token for this unsafe method
		const csrfError = await validateCsrfRequest(request);
		if (csrfError) {
			return csrfError;
		}

		const { id } = await params;
		const session = await getServerSession(authOptions);

		// Check authentication
		if (!session?.user?.id) {
			return createErrorResponse("Unauthorized", 401);
		}

		// Check role authorization
		const roleCheck = requireRole(session.user, ["HR_MANAGER"]);
		if (roleCheck) {
			return roleCheck;
		}

		// Check if job exists and user is the one who posted it
		const existingJob = await prisma.job.findUnique({
			where: { id },
			select: { postedById: true },
		});

		if (!existingJob) {
			return createErrorResponse("Job not found", 404);
		}

		if (existingJob.postedById !== session.user.id) {
			return createErrorResponse("Forbidden: You can only edit your own jobs", 403);
		}

		// Parse and validate request body
		const body = await request.json();
		const validation = updateJobSchema.safeParse(body);

		if (!validation.success) {
			return NextResponse.json(
				{
					error: "Validation error",
					details: validation.error.flatten(),
				},
				{ status: 400 }
			);
		}

		const data: UpdateJobInput = validation.data;

		// Validate salary range if both are provided
		if (data.salaryMin && data.salaryMax && data.salaryMin > data.salaryMax) {
			return NextResponse.json(
				{
					error: "Validation error",
					details: "Minimum salary cannot be greater than maximum salary",
				},
				{ status: 400 }
			);
		}

		// Update job
		const updatedJob = await prisma.job.update({
			where: { id },
			data: {
				...(data.title !== undefined && { title: data.title }),
				...(data.description !== undefined && { description: data.description }),
				...(data.requirements !== undefined && { requirements: data.requirements }),
				...(data.skills !== undefined && { skills: data.skills }),
				...(data.location !== undefined && { location: data.location }),
				...(data.salaryMin !== undefined && { salaryMin: data.salaryMin }),
				...(data.salaryMax !== undefined && { salaryMax: data.salaryMax }),
				...(data.isRemote !== undefined && { isRemote: data.isRemote }),
				...(data.applicationDeadline !== undefined && {
					applicationDeadline: data.applicationDeadline ? new Date(data.applicationDeadline) : null,
				}),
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
				updatedAt: true,
				postedBy: {
					select: {
						id: true,
						name: true,
						email: true,
					},
				},
			},
		});

		return NextResponse.json(updatedJob);
	} catch (error) {
		console.error("Error updating job:", error);
		return createErrorResponse("Failed to update job", 500);
	}
}

export async function DELETE(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		// Validate CSRF token for this unsafe method
		const csrfError = await validateCsrfRequest(request);
		if (csrfError) {
			return csrfError;
		}

		const { id } = await params;
		const session = await getServerSession(authOptions);

		// Check authentication
		if (!session?.user?.id) {
			return createErrorResponse("Unauthorized", 401);
		}

		// Check role authorization
		const roleCheck = requireRole(session.user, ["HR_MANAGER"]);
		if (roleCheck) {
			return roleCheck;
		}

		// Check if job exists and user is the one who posted it
		const existingJob = await prisma.job.findUnique({
			where: { id },
			select: { postedById: true },
		});

		if (!existingJob) {
			return createErrorResponse("Job not found", 404);
		}

		if (existingJob.postedById !== session.user.id) {
			return createErrorResponse("Forbidden: You can only delete your own jobs", 403);
		}

		// Soft delete - set isActive to false
		await prisma.job.update({
			where: { id },
			data: { isActive: false },
		});

		return NextResponse.json({ success: true, message: "Job deleted successfully" });
	} catch (error) {
		console.error("Error deleting job:", error);
		return createErrorResponse("Failed to delete job", 500);
	}
}
