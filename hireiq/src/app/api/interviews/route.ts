import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createErrorResponse, requireRole } from "@/lib/utils";

const createInterviewSchema = z.object({
  applicationId: z.string().min(1),
  interviewerId: z.string().min(1),
  scheduledAt: z.string().datetime(),
  mode: z.enum(["ONLINE", "ONSITE", "PHONE"]).optional().default("ONLINE"),
  notes: z.string().optional().nullable(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return createErrorResponse("Unauthorized", 401);
    }

    // Support a helper query to list available interviewers
    const listInterviewers = request.nextUrl.searchParams.get("listInterviewers");
    if (listInterviewers === "1") {
      const roleCheck = requireRole(session.user, ["HR_MANAGER"]);
      if (roleCheck) return roleCheck;

      const interviewers = await prisma.user.findMany({
        where: { role: "INTERVIEWER" },
        select: { id: true, name: true, email: true },
        orderBy: { name: "asc" },
      });

      return NextResponse.json({ data: interviewers });
    }

    // HR sees all interviews; Interviewer sees only theirs
    const role = (session.user as { role?: string }).role as string | undefined;

    const where: Record<string, unknown> = {};
    if (role === "INTERVIEWER") {
      (where as Record<string, unknown>)["interviewerId"] = session.user.id;
    } else if (role === "CANDIDATE") {
      (where as Record<string, unknown>)["application"] = { candidateId: session.user.id };
    }

    const interviews = await prisma.interview.findMany({
      where,
      include: {
        application: { include: { candidate: { select: { id: true, name: true, email: true } }, job: { select: { id: true, title: true } } } },
        interviewer: { select: { id: true, name: true, email: true } },
      },
      orderBy: { scheduledAt: "asc" },
    });

    return NextResponse.json({ data: interviews });
  } catch (error) {
    console.error("Error fetching interviews:", error);
    return createErrorResponse("Failed to fetch interviews", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
  const session = await getServerSession(authOptions);
    if (!session?.user?.id) return createErrorResponse("Unauthorized", 401);

    const roleCheck = requireRole(session.user, ["HR_MANAGER"]);
    if (roleCheck) return roleCheck;

    const body = await request.json();
    const parsed = createInterviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation error", details: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;

    const scheduledDate = new Date(data.scheduledAt);
    if (isNaN(scheduledDate.getTime()) || scheduledDate <= new Date()) {
      return NextResponse.json({ error: "scheduledAt must be a future datetime" }, { status: 400 });
    }

    // Ensure application exists
    const application = await prisma.application.findUnique({ where: { id: data.applicationId }, include: { candidate: true } });
    if (!application) return createErrorResponse("Application not found", 404);

    // Ensure interviewer exists and is an interviewer
    const interviewer = await prisma.user.findUnique({ where: { id: data.interviewerId } });
    if (!interviewer || interviewer.role !== "INTERVIEWER") return createErrorResponse("Interviewer not found or invalid", 404);

    // Create meeting link stub for ONLINE
    const meetingLink = data.mode === "ONLINE" ? `https://meet.example.com/${Math.random().toString(36).slice(2,9)}` : null;

    const interview = await prisma.interview.create({
      data: {
        scheduledAt: scheduledDate,
        mode: data.mode,
        notes: data.notes ?? null,
        meetingLink,
        applicationId: application.id,
        interviewerId: interviewer.id,
      },
      include: {
        application: { include: { candidate: { select: { id: true, name: true, email: true } }, job: { select: { id: true, title: true } } } },
        interviewer: { select: { id: true, name: true, email: true } },
      },
    });

    // Advance application stage to INTERVIEW if not already
    if (application.stage !== "INTERVIEW") {
      await prisma.application.update({ where: { id: application.id }, data: { stage: "INTERVIEW" } });
    }

    // Stub: send emails to candidate and interviewer
    try {
      console.log(`Stub email: Interview scheduled for candidate ${application.candidate.email} at ${interview.scheduledAt}`);
      console.log(`Stub email: Interviewer ${interviewer.email} invited for interview ${interview.id}`);
    } catch (err) {
      console.warn("Failed to send stub emails", err);
    }

    return NextResponse.json(interview, { status: 201 });
  } catch (error) {
    console.error("Error scheduling interview:", error);
    return createErrorResponse("Failed to schedule interview", 500);
  }
}
