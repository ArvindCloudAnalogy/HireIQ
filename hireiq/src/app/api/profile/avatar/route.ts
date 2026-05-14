import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";

import { authOptions } from "@/lib/auth";
import { validateCsrfRequest } from "@/lib/csrf";
import logger from "@/lib/logger";
import { uploadBufferToCloudinary } from "@/lib/cloudinary";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

const MAX_UPLOAD_SIZE = 5 * 1024 * 1024;
const SUPPORTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function POST(request: NextRequest) {
	// Validate CSRF token for this unsafe method
	const csrfError = await validateCsrfRequest(request);
	if (csrfError) {
		return csrfError;
	}

	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
	}

	try {
		const formData = await request.formData();
		const file = formData.get("file");

		if (!(file instanceof File)) {
			return NextResponse.json({ error: "Profile image is required" }, { status: 400 });
		}

		if (file.size > MAX_UPLOAD_SIZE) {
			return NextResponse.json({ error: "Image size must be 5MB or less" }, { status: 400 });
		}

		if (!SUPPORTED_IMAGE_TYPES.has(file.type)) {
			return NextResponse.json(
				{ error: "Only JPG, PNG, WEBP, and GIF images are allowed" },
				{ status: 400 }
			);
		}

		const buffer = Buffer.from(await file.arrayBuffer());
		const upload = await uploadBufferToCloudinary(buffer, {
			folder: "hireiq/profile-images",
			resource_type: "image",
			use_filename: true,
			unique_filename: true,
			overwrite: false,
		});

		const user = await prisma.user.update({
			where: { id: session.user.id },
			data: {
				avatarUrl: upload.secure_url,
			},
			select: {
				id: true,
				name: true,
				email: true,
				avatarUrl: true,
			},
		});

		return NextResponse.json({
			message: "Profile image uploaded",
			user,
			upload: {
				url: upload.secure_url,
				publicId: upload.public_id,
				format: upload.format,
				bytes: upload.bytes,
			},
		});
	} catch (error) {
		logger.error({ err: error }, "Profile image upload failed");
		return NextResponse.json(
			{ error: error instanceof Error ? error.message : "Profile image upload failed" },
			{ status: 500 }
		);
	}
}
