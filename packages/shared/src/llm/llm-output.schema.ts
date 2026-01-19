import { z } from 'zod';

export const EmotionScoreSchema = z.object({
  label: z.string(),
  score: z.number().min(0).max(1),
});

export const LlmOutputSchema = z.object({
  summary: z.string(),
  emotions: z.array(EmotionScoreSchema),
  psychological_insights: z.array(z.string()),
  recommendations: z.array(z.string()),
  follow_up_questions: z.array(z.string()),
  image_prompt_seed: z.string().optional(),
});

export type LlmOutputType = z.infer<typeof LlmOutputSchema>;

/**
 * Attempts to extract and parse JSON from a string that may contain extra text.
 * Useful for LLM outputs that don't strictly return JSON.
 */
export function extractJsonFromText(text: string): unknown {
  // Try direct parse first
  try {
    return JSON.parse(text);
  } catch {
    // Continue to extraction
  }

  // Try to find JSON object in the text
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      throw new Error('Found JSON-like content but failed to parse');
    }
  }

  throw new Error('No JSON object found in text');
}

/**
 * Parses and validates LLM output using zod schema.
 */
export function parseLlmOutput(text: string): LlmOutputType {
  const json = extractJsonFromText(text);
  return LlmOutputSchema.parse(json);
}
