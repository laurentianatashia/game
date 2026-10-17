# AI Prompts

Prompts have moved to the **`@threadwave/ai-prompts`** package.

See: `packages/ai-prompts/src/`

## Structure

- `draft-generator.ts` - Generate 3 caption variations from brief + persona
- `tone-adapter.ts` - Adapt generic draft to KOC's specific style
- `sentiment-analyzer.ts` - Classify post sentiment

## Usage

```typescript
import { draftGenerator } from "@threadwave/ai-prompts";
import { callOpenAI } from "@threadwave/api/lib/ai";

const result = await callOpenAI(
  draftGenerator.systemPrompt({ disclosureTag: "#ad", bannedKeywords: [] }),
  draftGenerator.userPromptTemplate({ brief: "...", persona: "..." }),
  { json: true }
);
```
