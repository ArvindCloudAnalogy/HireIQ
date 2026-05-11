import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { authOptions } from "@/lib/auth";
import { validateCsrfRequest } from "@/lib/csrf";
import { prisma } from "@/lib/db";
import { compare, hash } from "bcryptjs";
import { z } from "zod";


export async function GET() {
	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
	}

	const profile = await prisma.user.findUnique({
		where: {
			id: session.user.id,
		},
		select: {
			name: true,
			email: true,
			avatarUrl: true,
		},
	});

	if (!profile) {
		return NextResponse.json({ error: "Profile not found" }, { status: 404 });
	}

	return NextResponse.json(profile);
}

export async function PUT(request: NextRequest) {
	// Validate CSRF token for this unsafe method
	const csrfError = await validateCsrfRequest(request);
	if (csrfError) {
		return csrfError;
	}

	const session = await getServerSession(authOptions);

	if (!session?.user?.id) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
	}

  const body = await request.json();

  const schema = z.object({
	  name: z.string().min(1).optional(),
	  currentPassword: z.string().optional(),
	  newPassword: z.string().min(8).optional(),
	  avatarUrl: z.string().url().optional(),
  });

  const parsed = schema.safeParse(body);

  if (!parsed.success) {
	  return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { name, currentPassword, newPassword, avatarUrl } = parsed.data;

  const user = await prisma.user.findUnique({
	  where: { id: session.user.id },
	  select: { password: true },
  });

  const data: { name?: string; password?: string | null; avatarUrl?: string | null } = {};

  if (typeof name === "string") data.name = name;
  if (typeof avatarUrl === "string") data.avatarUrl = avatarUrl;

  if (newPassword) {
	  // If user already has a password (credentials account), require currentPassword
	  if (user?.password) {
		  if (!currentPassword) {
			  return NextResponse.json({ error: "Current password required" }, { status: 400 });
		  }

		  const ok = await compare(currentPassword, user.password);
		  if (!ok) {
			  return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
		  }
	  }

	  data.password = await hash(newPassword, 10);
  }

  const profile = await prisma.user.update({
	  where: { id: session.user.id },
	  data,
	  select: { name: true, email: true, avatarUrl: true },
  });

  return NextResponse.json(profile);
}
