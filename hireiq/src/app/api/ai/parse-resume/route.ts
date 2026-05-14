import { NextResponse, type NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { createRequire } from "node:module";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseWithGemini, parseWithGeminiPdf } from "@/lib/gemini";
import logger from "@/lib/logger";

export const runtime = "nodejs";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse") as (dataBuffer: Buffer, options?: { version?: string; max?: number }) => Promise<{
  text?: string;
}>;

function stringOrNull(value: unknown) {
  return typeof value === "string" && value.trim() ? value : null;
}

interface GeminiResumeResult {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  skills?: unknown;
  totalExperienceYears?: unknown;
  education?: unknown;
  experience?: unknown;
  score?: unknown;
}

function normalizeScore(value: unknown) {
  const numberValue = typeof value === "number" ? value : null;
  const parsedValue =
    typeof value === "string" ? Number(value.match(/-?\d+(?:\.\d+)?/)?.[0]) : numberValue;

  if (parsedValue === null || !Number.isFinite(parsedValue)) {
    return null;
  }

  return Math.max(0, Math.min(100, Math.round(parsedValue)));
}

function normalizeYears(value: unknown) {
  const years = typeof value === "number" ? value : Number(value);
  return Number.isFinite(years) ? Math.max(0, years) : 0;
}

function normalizeSkill(skill: string) {
  return skill.trim().toLowerCase();
}

function calculateFallbackScore(parsed: {
  skills: unknown[];
  totalExperienceYears: number;
  education: unknown[];
  experience: unknown[];
}, job: { skills: string[] } | null) {
  if (!job || job.skills.length === 0) {
    return null;
  }

  const resumeSkills = new Set(
    parsed.skills
      .filter((skill): skill is string => typeof skill === "string")
      .map(normalizeSkill)
      .filter(Boolean)
  );
  const requiredSkills = job.skills.map(normalizeSkill).filter(Boolean);
  const matchedSkills = requiredSkills.filter((skill) => resumeSkills.has(skill));
  const skillScore = requiredSkills.length ? (matchedSkills.length / requiredSkills.length) * 70 : 0;
  const experienceScore = Math.min(Math.max(parsed.totalExperienceYears, 0), 5) * 4;
  const profileScore =
    (parsed.education.length > 0 ? 5 : 0) +
    (parsed.experience.length > 0 ? 5 : 0);

  return Math.max(0, Math.min(100, Math.round(skillScore + experienceScore + profileScore)));
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const contentType = request.headers.get("content-type") ?? "";
    const isMultipart = contentType.includes("multipart/form-data");
    const formData = isMultipart ? await request.formData() : null;
    const body = isMultipart ? null : await request.json();
    const resumeFile = formData?.get("file");
    const resumeUrl = isMultipart ? stringOrNull(formData?.get("resumeUrl")) : stringOrNull((body as { resumeUrl?: unknown }).resumeUrl);
    const jobId = isMultipart ? stringOrNull(formData?.get("jobId")) : stringOrNull((body as { jobId?: unknown }).jobId);
    const applicationId = isMultipart
      ? stringOrNull(formData?.get("applicationId"))
      : stringOrNull((body as { applicationId?: unknown }).applicationId);

    logger.info({ resumeUrl, applicationId, jobId, hasResumeFile: resumeFile instanceof File }, "parse-resume request");

    if (!resumeUrl && !(resumeFile instanceof File)) {
      return NextResponse.json({ error: "resumeUrl or resume file is required" }, { status: 400 });
    }

    // Resolve target application early so permission failures happen fast.
    let application: { id: string; candidateId: string; jobId: string; resumeUrl: string } | null = null;
    if (applicationId) {
      application = await prisma.application.findUnique({
        where: { id: applicationId },
        select: { id: true, candidateId: true, jobId: true, resumeUrl: true },
      });

      if (!application) {
        return NextResponse.json({ error: "Application not found" }, { status: 404 });
      }
    }

    if (!application && resumeUrl && jobId) {
      application = await prisma.application.findFirst({
        where:
          session.user.role === "HR_MANAGER"
            ? { resumeUrl, jobId }
            : { resumeUrl, jobId, candidateId: session.user.id },
        select: { id: true, candidateId: true, jobId: true, resumeUrl: true },
      });
    }

    if (application && session.user.role !== "HR_MANAGER" && session.user.id !== application.candidateId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (application && jobId && application.jobId !== jobId) {
      logger.warn({ applicationId: application.id, requestJobId: jobId, applicationJobId: application.jobId }, "parse-resume job mismatch");
      return NextResponse.json({ error: "Application does not belong to the requested job" }, { status: 400 });
    }

    if (application && resumeUrl && application.resumeUrl !== resumeUrl) {
      logger.warn(
        { applicationId: application.id, requestResumeUrl: resumeUrl, applicationResumeUrl: application.resumeUrl },
        "parse-resume resume URL mismatch"
      );
      return NextResponse.json({ error: "Resume URL does not match the application" }, { status: 400 });
    }

    const resolvedJobId = application?.jobId ?? jobId;
    const job = resolvedJobId
      ? await prisma.job.findUnique({
          where: { id: resolvedJobId },
          select: {
            title: true,
            description: true,
            requirements: true,
            skills: true,
          },
        })
      : null;

    let buffer: Buffer;
    if (resumeFile instanceof File) {
      buffer = Buffer.from(await resumeFile.arrayBuffer());
    } else {
      // Fetch PDF
      const fetchRes = await fetch(resumeUrl!);
      if (!fetchRes.ok) {
        return NextResponse.json({ error: "Failed to fetch resume file" }, { status: 400 });
      }

      const arrayBuffer = await fetchRes.arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
    }

    const parsedPdf = await pdfParse(buffer, {
      // Uses bundled v1 parser with worker disabled in the library implementation.
      version: "v1.10.100",
      max: 0,
    });
    const text = (parsedPdf?.text || "").trim();
    logger.info({ resumeUrl, applicationId: application?.id ?? applicationId, jobId: resolvedJobId, textPreview: text.slice(0, 500) }, "parse-resume extracted text");

    // Call Gemini (Generative Language)
    let parsedResult: GeminiResumeResult;
    try {
      if (text.length > 20) {
        parsedResult = await parseWithGemini(text, job ?? undefined);
      } else {
        // Fallback for scanned/image-based resumes with little or no extractable text.
        parsedResult = await parseWithGeminiPdf(buffer, job ?? undefined);
      }
    } catch (err) {
      logger.error({ err }, "Gemini parse failed");
      return NextResponse.json({ error: "AI parsing failed" }, { status: 500 });
    }

    // Normalize parsedResult
    const parsedWithoutScore = {
      name: stringOrNull(parsedResult.name),
      email: stringOrNull(parsedResult.email),
      phone: stringOrNull(parsedResult.phone),
      skills: Array.isArray(parsedResult.skills) ? parsedResult.skills : [],
      totalExperienceYears: normalizeYears(parsedResult.totalExperienceYears),
      education: Array.isArray(parsedResult.education) ? parsedResult.education : [],
      experience: Array.isArray(parsedResult.experience) ? parsedResult.experience : [],
    };
    const geminiScore = normalizeScore(parsedResult.score);
    const fallbackScore = calculateFallbackScore(parsedWithoutScore, job);
    const parsed = {
      ...parsedWithoutScore,
      score: geminiScore === null || (geminiScore === 0 && (fallbackScore ?? 0) > 0) ? fallbackScore ?? 0 : geminiScore,
    };
    logger.info({ name: parsed.name, email: parsed.email, applicationId: application?.id ?? applicationId, jobId: resolvedJobId }, "parse-resume Gemini result");

    if (application) {
      // Only allow candidate owner or HR to update parsed data
      if (session.user.role !== "HR_MANAGER" && session.user.id !== application.candidateId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      await prisma.application.update({
        where: { id: application.id },
        data: {
          parsedData: parsed,
          aiScore: parsed.score ?? null,
        },
      });
    }

    return NextResponse.json({ parsed });
  } catch (error) {
    logger.error({ err: error }, "parse-resume error");
    return NextResponse.json({ error: error instanceof Error ? error.message : "Parsing failed" }, { status: 500 });
  }
}
