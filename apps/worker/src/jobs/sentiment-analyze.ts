import { Job } from "bullmq";
import OpenAI from "openai";
import { PrismaClient } from "@prisma/client";
import { sentimentAnalyzer } from "@threadwave/ai-prompts";
import { logger } from "../logger.js";

const prisma = new PrismaClient();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export interface SentimentAnalyzeJobData {
  draftId: string;
  text: string;
}

export async function processSentimentAnalyze(job: Job<SentimentAnalyzeJobData>) {
  const { draftId, text } = job.data;
  logger.info({ draftId }, "Analyzing sentiment");

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4-turbo-preview",
      messages: [
        { role: "system", content: sentimentAnalyzer.systemPrompt },
        { role: "user", content: sentimentAnalyzer.userPromptTemplate({ text }) },
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("Empty response");

    const result = JSON.parse(content);

    logger.info({ draftId, result }, "Sentiment analyzed");
  } catch (err: any) {
    logger.error({ err, draftId }, "Sentiment analysis failed");
    throw err;
  }
}
