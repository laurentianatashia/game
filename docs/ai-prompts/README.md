# AI Prompt Library

This is the canonical source of all AI prompts used by Threadwave. All prompts follow consistent format with version + last-tested date.

## Structure

Each prompt file exports:
- `systemPrompt: string` - the system message
- `userPromptTemplate: (vars) => string` - the user message template
- `version: string` - semver
- `lastTested: string` - ISO date

## Usage in code

```typescript
import { draftGenerator } from "@threadwave/ai-prompts";

const result = await openai.chat.completions.create({
  model: "gpt-4-turbo",
  messages: [
    { role: "system", content: draftGenerator.systemPrompt },
    { role: "user", content: draftGenerator.userPromptTemplate({ brief, persona }) },
  ],
});
```

## Testing

Each prompt must be tested against golden set of 20 inputs before being deployed to production. See `tests/prompts/` (added in Phase 1).
