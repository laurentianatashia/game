import { Job } from "bullmq";
import OpenAI from "openai";
import { PrismaClient } from "@prisma/client";
import { toneAdapter } from "@threadwave/ai-prompts";
import { logger } from "../logger.js";

const prisma = new PrismaClient();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export interface DraftAdaptJobData {
  draftId: string;
}

export async function processDraftAdapt(job: Job<DraftAdaptJobData>) {
  const { draftId } = job.data;
  logger.info({ draftId }, "Processing tone adaptation");

  const draft = await prisma.draft.findUnique({
    where: { id: draftId },
    include: { koc: true },
  });

  if (!draft) throw new Error(`Draft ${draftId} not found`);

  const examplePosts = [
    draft.koc.bio || "",
    `Display: ${draft.koc.displayName}`,
  ].filter(Boolean);

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4-turbo-preview",
      messages: [
        { role: "system", content: toneAdapter.systemPrompt },
        {
          role: "user",
          content: toneAdapter.userPromptTemplate({
            draft: draft.rawDraft,
            examplePosts,
          }),
        },
      ],
      temperature: 0.5,
    });

    const adapted = response.choices[0]?.message?.content;
    if (!adapted) throw new Error("Empty response from OpenAI");

    await prisma.draft.update({
      where: { id: draftId },
      data: {
        adaptedDraft: adapted,
        finalDraft: adapted,
      },
    });

    logger.info({ draftId }, "Tone adaptation complete");
  } catch (err: any) {
    logger.error({ err, draftId }, "Tone adaptation failed");
    throw err;
  }
}
