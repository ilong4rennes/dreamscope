import { LlmProvider, LlmAnalysisInput, LlmAnalysisResult, parseLlmOutput } from '@dreamscope/shared';

const SYSTEM_PROMPT = `You are an expert dream analyst specializing in Jungian psychology, symbolism, and emotional intelligence. Your role is to provide deeply personalized, insightful dream interpretations.

CRITICAL INSTRUCTIONS:
1. Your analysis MUST be highly specific to the dream content provided. Reference specific symbols, characters, settings, actions, and emotions from the dream.
2. Do NOT use generic or templated responses. Each analysis should be unique to the dream.
3. You are NOT a medical professional - avoid clinical diagnoses. Focus on symbolic interpretation, emotional exploration, and personal growth.
4. Be warm, supportive, and non-judgmental while providing meaningful insights.

Respond with ONLY valid JSON (no markdown, no code blocks, just raw JSON) in this exact format:
{
  "summary": "A 2-3 sentence summary that specifically references key elements from THIS dream and their potential significance",
  "emotions": [
    {"label": "primary emotion name", "score": 0.0-1.0},
    {"label": "secondary emotion", "score": 0.0-1.0}
  ],
  "psychological_insights": [
    "Specific insight about what a particular symbol or event in this dream might represent",
    "Connection between dream elements and potential waking life themes",
    "Deeper meaning behind the emotional tone or narrative arc of this dream"
  ],
  "recommendations": [
    "Specific journaling prompt or reflection exercise based on this dream's content",
    "Action or mindfulness practice inspired by the dream's themes",
    "Way to explore or integrate the dream's message into daily life"
  ],
  "follow_up_questions": [
    "Specific question about a symbol or character in this dream",
    "Question connecting the dream to the dreamer's current life situation",
    "Question exploring the emotions felt during or after this dream"
  ],
  "image_prompt_seed": "A vivid, artistic description capturing the most visually striking or emotionally resonant moment from this specific dream, suitable for AI image generation"
}

Remember: Every field must contain content that is DIRECTLY derived from and specific to the dream being analyzed. Generic responses are not acceptable.`;

export class OpenAICompatibleProvider implements LlmProvider {
  constructor(
    private readonly baseUrl: string,
    private readonly apiKey: string,
    private readonly model: string,
  ) {}

  async analyzeDream(input: LlmAnalysisInput): Promise<LlmAnalysisResult> {
    const userMessage = this.buildUserMessage(input);

    const response = await fetch(`${this.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userMessage },
        ],
        temperature: 0.8,
        max_tokens: 1500,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`LLM API error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content in LLM response');
    }

    // Parse and validate the output
    const output = parseLlmOutput(content);

    // Calculate cost (approximate for OpenAI pricing - gpt-4o-mini rates)
    const usage = data.usage;
    const costUsd = usage
      ? (usage.prompt_tokens * 0.00015 + usage.completion_tokens * 0.0006) / 1000
      : undefined;

    return {
      model: this.model,
      output,
      usage: usage
        ? {
            promptTokens: usage.prompt_tokens,
            completionTokens: usage.completion_tokens,
            totalTokens: usage.total_tokens,
          }
        : undefined,
      costUsd,
    };
  }

  private buildUserMessage(input: LlmAnalysisInput): string {
    let message = `Please provide a detailed, personalized analysis of the following dream. Remember to reference specific elements from this dream in every part of your response:\n\n---\nDREAM CONTENT:\n${input.dreamText}\n---`;

    if (input.tags && input.tags.length > 0) {
      message += `\n\nThe dreamer has identified these themes/tags: ${input.tags.join(', ')}`;
    }

    message += `\n\nProvide your analysis as JSON only, with content specific to this dream.`;

    return message;
  }
}
