import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { validateCsrfRequest } from "@/lib/csrf";
import { prisma } from "@/lib/db";
import { createErrorResponse, requireRole } from "@/lib/utils";

const createJobSchema = z.object({
	title: z.string().min(1, "Title is required").max(200),
	description: z.string().min(10, "Description must be at least 10 characters").max(5000),
	requirements: z.string().min(10, "Requirements must be at least 10 characters").max(2000),
	skills: z.array(z.string().min(1)).min(1, "At least one skill is required"),
	location: z.string().optional().default(""),
	salaryMin: z.number().positive("Salary must be positive").optional().nullable(),
	salaryMax: z.number().positive("Salary must be positive").optional().nullable(),
	isRemote: z.boolean().default(false),
	applicationDeadline: z.string().datetime().optional().nullable(),
});

type CreateJobInput = z.infer<typeof createJobSchema>;

const ITEMS_PER_PAGE = 10;

export async function GET(request: NextRequest) {
	try {
		const searchParams = request.nextUrl.searchParams;
		const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
		const search = searchParams.get("search") ?? "";
		const skip = (page - 1) * ITEMS_PER_PAGE;

		// Build search filter
		const searchFilter = search
			? {
					OR: [
						{ title: { contains: search, mode: "insensitive" as const } },
						{ description: { contains: search, mode: "insensitive" as const } },
						{ location: { contains: search, mode: "insensitive" as const } },
					],
				}
			: {};

		// Get total count for pagination
		const total = await prisma.job.count({
			where: {
				isActive: true,
				...searchFilter,
			},
		});

		// Get paginated jobs
		const jobs = await prisma.job.findMany({
			where: {
				isActive: true,
				...searchFilter,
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
			orderBy: {
				createdAt: "desc",
			},
			skip,
			take: ITEMS_PER_PAGE,
		});

		const pages = Math.ceil(total / ITEMS_PER_PAGE);

		return NextResponse.json({
			data: jobs,
			pagination: {
				page,
				pages,
				total,
				perPage: ITEMS_PER_PAGE,
			},
		});
	} catch (error) {
		console.error("Error fetching jobs:", error);
		return createErrorResponse("Failed to fetch jobs", 500);
	}
}

export async function POST(request: NextRequest) {
	try {
		// Validate CSRF token for this unsafe method
		const csrfError = await validateCsrfRequest(request);
		if (csrfError) {
			return csrfError;
		}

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

		// Parse and validate request body
		const body = await request.json();
		const validation = createJobSchema.safeParse(body);

		if (!validation.success) {
			return NextResponse.json(
				{
					error: "Validation error",
					details: validation.error.flatten(),
				},
				{ status: 400 }
			);
		}

		const data: CreateJobInput = validation.data;

		// Validate salary range
		if (data.salaryMin && data.salaryMax && data.salaryMin > data.salaryMax) {
			return NextResponse.json(
				{
					error: "Validation error",
					details: "Minimum salary cannot be greater than maximum salary",
				},
				{ status: 400 }
			);
		}

		// Create job
		const job = await prisma.job.create({
			data: {
				title: data.title,
				description: data.description,
				requirements: data.requirements,
				skills: data.skills,
				location: data.location,
				salaryMin: data.salaryMin,
				salaryMax: data.salaryMax,
				isRemote: data.isRemote,
				applicationDeadline: data.applicationDeadline ? new Date(data.applicationDeadline) : null,
				postedById: session.user.id,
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
				applicationDeadline: true,
				isActive: true,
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

		return NextResponse.json(job, { status: 201 });
	} catch (error) {
		console.error("Error creating job:", error);
		return createErrorResponse("Failed to create job", 500);
	}
}
