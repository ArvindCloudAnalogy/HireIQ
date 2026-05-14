import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Part } from "@google/generative-ai";

const DEFAULT_MODEL = process.env.GEMINI_MODEL ?? "gemini-1.5-flash";

interface ResumeJobContext {
  title?: string | null;
  description?: string | null;
  requirements?: string | null;
  skills?: string[];
}

const RESUME_PROMPT = `You are an expert HR analyst. Parse the following resume and return ONLY a JSON object with these fields:
{
  "name": "string",
  "email": "string",
  "phone": "string",
  "skills": ["skill1", "skill2"],
  "totalExperienceYears": number,
  "education": [{ "degree": "", "institution": "", "year": "" }],
  "experience": [{ "title": "", "company": "", "duration": "" }],
  "score": number (0-100 fit score)
}

The score must be a JSON number from 0 to 100, without a percent sign or text. When job details are provided, score the candidate's fit for that specific job using required skills, requirements, experience, and role relevance.`;

function buildJobContextPrompt(jobContext?: ResumeJobContext) {
  if (!jobContext) {
    return "";
  }

  return `\n\nJob details for scoring:
Title: ${jobContext.title ?? ""}
Required skills: ${(jobContext.skills ?? []).join(", ")}
Requirements:
${jobContext.requirements ?? ""}
Description:
${jobContext.description ?? ""}`;
}

function getGeminiModel() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing Gemini API key (set GEMINI_API_KEY)");
  }

  const client = new GoogleGenerativeAI(apiKey);
  return client.getGenerativeModel({ model: DEFAULT_MODEL });
}

async function runGemini(parts: Part[], jobContext?: ResumeJobContext) {
  const model = getGeminiModel();

  // ✅ Pass a proper GenerateContentRequest with a `contents` array
  const result = await model.generateContent({
    contents: [
      {
        role: "user",
        parts: [{ text: `${RESUME_PROMPT}${buildJobContextPrompt(jobContext)}` }, ...parts],
      },
    ],
  });

  const textOutput = result?.response?.text?.() ?? "";

  if (!textOutput) {
    throw new Error("Gemini returned an empty response");
  }

  const maybeJson = extractJsonFromText(textOutput);

  if (!maybeJson) {
    throw new Error("Failed to extract JSON from Gemini response");
  }

  return maybeJson;
}
export async function parseWithGemini(resumeText: string, jobContext?: ResumeJobContext) {
  return runGemini([{ text: `Resume text:\n${resumeText}` }], jobContext);
}

export async function parseWithGeminiPdf(pdfBuffer: Buffer, jobContext?: ResumeJobContext) {
  return runGemini([
    {
      text: "Use the attached PDF resume and extract the required JSON fields.",
    },
    {
      inlineData: {
        mimeType: "application/pdf",
        data: pdfBuffer.toString("base64"),
      },
    },
  ], jobContext);
}

function extractJsonFromText(text: string) {
  // Attempt direct parse
  try {
    return JSON.parse(text);
  } catch {}

  // Fallback: find first { ... } block
  const match = text.match(/\{[\s\S]*\}/m);
  if (!match) return null;

  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

const geminiResumeParser = {
  parseWithGemini,
  parseWithGeminiPdf,
};

export default geminiResumeParser;
