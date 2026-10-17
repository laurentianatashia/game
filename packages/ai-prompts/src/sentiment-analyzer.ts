export interface SentimentAnalyzerInput {
  text: string;
}

export interface SentimentResult {
  sentiment: "positive" | "neutral" | "negative";
  category?: "complaint" | "criticism" | "spam" | "irrelevant" | "praise";
  confidence: number;
  reason?: string;
}

export const sentimentAnalyzer = {
  systemPrompt: `You are a sentiment classifier for Indonesian social media posts (Threads/Twitter).

Classify into: positive, neutral, negative.
For negative posts, identify category: complaint, criticism, spam, irrelevant.
For positive posts, identify: praise.
Always provide confidence (0-1) and brief reason.

Output: JSON only, format: { sentiment, category?, confidence, reason }`,

  userPromptTemplate: (input: SentimentAnalyzerInput) => `
POST: ${input.text}

Classify this post.
`,

  version: "1.0.0",
  lastTested: "2026-10-17",
};
