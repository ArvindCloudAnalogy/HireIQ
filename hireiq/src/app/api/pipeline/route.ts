import { getServerSession } from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { validateCsrfRequest } from "@/lib/csrf";
import logger from "@/lib/logger";
import { prisma } from "@/lib/db";
import { createErrorResponse, requireRole } from "@/lib/utils";

const pipelineSchema = z.object({
  applicationId: z.string().min(1, "An application id is required"),
  newStage: z.enum(["APPLIED","SCREENING","INTERVIEW","OFFER","HIRED","REJECTED"]),
});

const allowedTransitions: Record<string, string[]> = {
  APPLIED: ["SCREENING", "REJECTED"],
  SCREENING: ["INTERVIEW", "REJECTED"],
  INTERVIEW: ["OFFER", "REJECTED"],
  OFFER: ["HIRED", "REJECTED"],
  HIRED: [],
  REJECTED: [],
};

async function sendStageChangeEmailStub(application: { id: string }, fromStage: string, toStage: string) {
  // Stub: wire up real email delivery in Week 4
  try {
    logger.info({ applicationId: application.id, fromStage, toStage }, "Stage change email stub");
  } catch (error) {
    // swallow — this is a best-effort stub
    logger.error({ err: error }, "Failed to run email stub");
  }
}

export async function PUT(request: NextRequest) {
  // Validate CSRF token for this unsafe method
  const csrfError = await validateCsrfRequest(request);
  if (csrfError) {
    return csrfError;
  }

  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return createErrorResponse("Unauthorized", 401);
  }

  const roleCheck = requireRole(session.user, ["HR_MANAGER", "INTERVIEWER"]);
  if (roleCheck) return roleCheck;

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return createErrorResponse("Expected application/json body", 415);
  }

  const body = await request.json().catch(() => null);
  const parsed = pipelineSchema.safeParse(body);

  if (!parsed.success) {
    return createErrorResponse(parsed.error.issues[0]?.message ?? "Invalid payload", 400);
  }

  const { applicationId, newStage } = parsed.data;

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    select: {
      id: true,
      stage: true,
      candidateId: true,
      jobId: true,
    },
  });

  if (!application) {
    return createErrorResponse("Application not found", 404);
  }

  const currentStage = application.stage;

  if (currentStage === newStage) {
    // No-op but return full representation
  } else {
    const allowed = allowedTransitions[currentStage] ?? [];
    if (!allowed.includes(newStage)) {
      return createErrorResponse(`Invalid stage transition from ${currentStage} to ${newStage}`, 400);
    }
  }

  const updated = await prisma.application.update({
    where: { id: applicationId },
    data: { stage: newStage },
    include: {
      candidate: { select: { id: true, name: true, email: true } },
      job: { select: { id: true, title: true, postedById: true } },
      interviews: true,
    },
  });

  // Fire-and-forget email notification (stubbed)
  void sendStageChangeEmailStub(updated, currentStage, newStage);

  return NextResponse.json(updated);
}
