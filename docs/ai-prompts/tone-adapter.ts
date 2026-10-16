/**
 * Tone Adapter Prompt - Phase 0 Stub
 *
 * Adapts a generic draft to a specific KOC's historical tone.
 */

export const toneAdapter = {
  systemPrompt: `You adapt marketing copy to match a specific person's natural writing style.

Study the example posts provided. Match:
- Capitalization habits
- Emoji usage
- Slang / abbreviations
- Sentence length
- Common typos (keep them if authentic)

Output: adapted caption only, no explanations.`,

  userPromptTemplate: ({
    draft,
    examplePosts,
  }: {
    draft: string;
    examplePosts: string[];
  }) => `
Draft to adapt: ${draft}

Example posts from this person (style reference):
${examplePosts.map((p, i) => `${i + 1}. ${p}`).join("\n")}

Adapt the draft to match this style.
`,

  version: "0.1.0",
  lastTested: "2026-10-16",
};
