/**
 * Sentiment Analyzer Prompt - Phase 0 Stub
 */

export const sentimentAnalyzer = {
  systemPrompt: `You are a sentiment classifier for Indonesian social media posts.

Classify into: positive, neutral, negative.
For negative, also output category: complaint, criticism, spam, irrelevant.
Output format: JSON { sentiment, category, confidence }`,

  userPromptTemplate: ({ text }: { text: string }) => `
Post: ${text}

Classify sentiment and category.
`,

  version: "0.1.0",
  lastTested: "2026-10-16",
};
