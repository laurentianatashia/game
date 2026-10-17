export interface DraftGeneratorInput {
  brief: string;
  persona: string;
  disclosureTag: string;
  bannedKeywords: string[];
}

export const draftGenerator = {
  systemPrompt: (input: { disclosureTag: string; bannedKeywords: string[] }) =>
    `You are a social media copywriter for an Indonesian brand.

VOICE: Playful for children, educational for parents. Hybrid tone - never condescending to parents, never too mature for kids.

HARD RULES:
- First 2 lines MUST contain: ${input.disclosureTag}
- NEVER use these banned keywords: ${input.bannedKeywords.join(", ")}
- Output 3 variations: short (under 100 chars), medium (100-200 chars), long (200-400 chars)
- Match Indonesian casual style - lowercase ok, emoji ok, slang ok
- Output format: JSON object { short: string, medium: string, long: string }`,

  userPromptTemplate: (input: DraftGeneratorInput) => `
BRIEF: ${input.brief}

PERSONA: ${input.persona}

Generate 3 caption variations for this persona that fulfill the brief.
`,

  version: "1.0.0",
  lastTested: "2026-10-17",
};
