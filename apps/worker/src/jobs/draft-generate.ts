import { Job } from "bullmq";
import OpenAI from "openai";
import { PrismaClient } from "@prisma/client";
import { draftGenerator } from "@threadwave/ai-prompts";
import { logger } from "../logger.js";

const prisma = new PrismaClient();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export interface DraftGenerateJobData {
  draftId: string;
}

export async function processDraftGenerate(job: Job<DraftGenerateJobData>) {
  const { draftId } = job.data;
  logger.info({ draftId }, "Processing draft generation");

  const draft = await prisma.draft.findUnique({
    where: { id: draftId },
    include: {
      brief: true,
      koc: true,
    },
  });

  if (!draft) {
    throw new Error(`Draft ${draftId} not found`);
  }

  const settings = await prisma.brandSettings.findFirst();
  if (!settings) throw new Error("Brand settings not configured");

  const persona = `${draft.koc.cluster} | ${draft.koc.tier} | ${draft.koc.bio || draft.koc.displayName}`;
  const brief = `${draft.brief.title}: ${draft.brief.description}`;

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4-turbo-preview",
      messages: [
        {
          role: "system",
          content: draftGenerator.systemPrompt({
            disclosureTag: settings.disclosureTag,
            bannedKeywords: settings.bannedKeywords,
          }),
        },
        {
          role: "user",
          content: draftGenerator.userPromptTemplate({
            brief,
            persona,
            disclosureTag: settings.disclosureTag,
            bannedKeywords: settings.bannedKeywords,
          }),
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("Empty response from OpenAI");

    const parsed = JSON.parse(content) as { short: string; medium: string; long: string };
    const finalDraft = [parsed.short, parsed.medium, parsed.long].join("\n\n---\n\n");

    await prisma.draft.update({
      where: { id: draftId },
      data: {
        rawDraft: finalDraft,
        status: "pending_approval",
      },
    });

    logger.info({ draftId }, "Draft generated successfully");
  } catch (err: any) {
    logger.error({ err, draftId }, "Draft generation failed");
    await prisma.draft.update({
      where: { id: draftId },
      data: {
        status: "failed",
        generationError: err.message || "Unknown error",
      },
    });
    throw err;
  }
}
