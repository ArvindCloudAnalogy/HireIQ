import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createErrorResponse, requireRole } from "@/lib/utils";

const feedbackSchema = z.object({
  feedback: z.string().min(1).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  recommendation: z.boolean().optional(),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return createErrorResponse("Unauthorized", 401);

    const roleCheck = requireRole(session.user, ["INTERVIEWER", "HR_MANAGER"]);
    if (roleCheck) return roleCheck;

    const body = await request.json();
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation error", details: parsed.error.flatten() }, { status: 400 });
    }

    const { feedback, rating, recommendation } = parsed.data;

    const interview = await prisma.interview.findUnique({ where: { id } });
    if (!interview) return createErrorResponse("Interview not found", 404);

    // If the user is an interviewer, ensure they own this interview
    const userRole = (session.user as { role?: string }).role as string | undefined;
    if (userRole === "INTERVIEWER" && interview.interviewerId !== session.user.id) {
      return createErrorResponse("Forbidden", 403);
    }

    const updated = await prisma.interview.update({
      where: { id },
      data: {
        feedback: feedback ?? undefined,
        rating: rating ?? undefined,
        recommendation: recommendation ?? undefined,
        completedAt: new Date(),
      },
      include: { application: { include: { candidate: { select: { id: true, name: true, email: true } } } }, interviewer: { select: { id: true, name: true, email: true } } },
    });

    // Stub: notify HR that feedback was added
    try {
      console.log(`Stub email: Feedback submitted for interview ${updated.id}`);
    } catch (err) {
      console.warn("Failed to send feedback notification", err);
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating interview:", error);
    return createErrorResponse("Failed to update interview", 500);
  }
}
