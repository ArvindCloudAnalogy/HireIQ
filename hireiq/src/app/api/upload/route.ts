import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";

import { authOptions } from "@/lib/auth";
import { validateCsrfRequest } from "@/lib/csrf";
import logger from "@/lib/logger";
import { uploadBufferToCloudinary } from "@/lib/cloudinary";

export const runtime = "nodejs";

const MAX_UPLOAD_SIZE = 5 * 1024 * 1024;


function isSupportedResumeUpload(file: File) {
	return file.type === "application/pdf";
}

export async function POST(request: NextRequest) {
	// Validate CSRF token for this unsafe method
	const csrfError = await validateCsrfRequest(request);
	if (csrfError) {
		return csrfError;
	}

	try {
		const session = await getServerSession(authOptions);

		if (!session?.user?.id) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		const formData = await request.formData();
		const file = formData.get("file");
		const purpose = String(formData.get("purpose") ?? "resume");

		if (!(file instanceof File)) {
			return NextResponse.json({ error: "A file is required" }, { status: 400 });
		}

		if (file.size > MAX_UPLOAD_SIZE) {
			return NextResponse.json({ error: "File size must be 5MB or less" }, { status: 400 });
		}

		if (purpose === "resume" && !isSupportedResumeUpload(file)) {
			return NextResponse.json({ error: "Only PDF resumes are allowed" }, { status: 400 });
		}
    
		const buffer = Buffer.from(await file.arrayBuffer());
		const folder = String(
			formData.get("folder") ?? (purpose === "profile" ? "hireiq/profile-images" : "hireiq/resumes")
		);
		const resourceType = purpose === "profile" ? "image" : "raw";

		const upload = await uploadBufferToCloudinary(buffer, {
			folder,
			resource_type: resourceType,
			use_filename: true,
			unique_filename: false,
			overwrite: false,
		});

		return NextResponse.json({
			url: upload.secure_url,
			publicId: upload.public_id,
			format: upload.format,
			bytes: upload.bytes,
			originalFilename: file.name,
		});
	} catch (error) {
		logger.error({ err: error }, "Cloudinary upload failed");
		return NextResponse.json(
			{ error: error instanceof Error ? error.message : "Upload failed" },
			{ status: 500 }
		);
	}
}
