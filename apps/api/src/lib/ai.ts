import OpenAI from "openai";
import { env } from "./env.js";
import { logger } from "./logger.js";

export const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
});

export async function callOpenAI(
  systemPrompt: string,
  userPrompt: string,
  options: { json?: boolean; temperature?: number } = {}
): Promise<string> {
  const completion = await openai.chat.completions.create({
    model: env.OPENAI_MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: options.temperature ?? 0.7,
    response_format: options.json ? { type: "json_object" } : undefined,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI returned empty response");
  }

  logger.debug({ content }, "OpenAI response");
  return content;
}
