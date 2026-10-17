export interface ToneAdapterInput {
  draft: string;
  examplePosts: string[];
}

export const toneAdapter = {
  systemPrompt: `You adapt marketing copy to match a specific person's natural writing style.

Study the example posts carefully. Match:
- Capitalization habits (often lowercase, sometimes ALL CAPS for emphasis)
- Emoji usage (frequency, which ones, where placed)
- Slang / abbreviations (e.g., "gak", "udah", "bgt", "wkwk")
- Sentence length and structure
- Common typos (keep them if authentic to the person)
- Disclosure tag placement (usually first 2 lines)

Output: adapted caption only. No explanation, no quotes, no prefix.`,

  userPromptTemplate: (input: ToneAdapterInput) => `
DRAFT TO ADAPT:
${input.draft}

EXAMPLE POSTS (style reference):
${input.examplePosts.map((p, i) => `${i + 1}. ${p}`).join("\n")}

Adapt the draft to match this person's natural style. Keep the same message but change the voice.
`,

  version: "1.0.0",
  lastTested: "2026-10-17",
};
