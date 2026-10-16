/**
 * Draft Generator Prompt - Phase 0 Stub
 *
 * Full implementation in Phase 1 with golden test set.
 * For now, basic prompt that demonstrates structure.
 */

export const draftGenerator = {
  systemPrompt: `You are a social media copywriter for the brand POIPOI.

Brand voice: Playful for children, educational for parents. Hybrid.
Always include disclosure tag in first 2 lines.
Never use banned keywords (see compliance list).
Generate 3 variations: short, medium, long.

Output format: JSON array of 3 strings.`,

  userPromptTemplate: ({ brief, persona }: { brief: string; persona: string }) => `
Brief: ${brief}
Persona: ${persona}

Generate 3 caption variations matching this persona.
`,

  version: "0.1.0",
  lastTested: "2026-10-16",
};
