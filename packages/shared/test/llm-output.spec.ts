import { describe, it, expect } from 'vitest';
import { extractJsonFromText, parseLlmOutput, LlmOutputSchema } from '../src/llm/llm-output.schema';

describe('LLM Output Parser', () => {
  describe('extractJsonFromText', () => {
    it('should parse valid JSON directly', () => {
      const json = '{"summary": "test"}';
      const result = extractJsonFromText(json);
      expect(result).toEqual({ summary: 'test' });
    });

    it('should extract JSON from text with preamble', () => {
      const text = 'Here is the analysis:\n\n{"summary": "test"}';
      const result = extractJsonFromText(text);
      expect(result).toEqual({ summary: 'test' });
    });

    it('should extract JSON from text with markdown code block', () => {
      const text = '```json\n{"summary": "test"}\n```';
      const result = extractJsonFromText(text);
      expect(result).toEqual({ summary: 'test' });
    });

    it('should throw error if no JSON found', () => {
      const text = 'This is just plain text with no JSON';
      expect(() => extractJsonFromText(text)).toThrow('No JSON object found in text');
    });
  });

  describe('parseLlmOutput', () => {
    const validOutput = {
      summary: 'A meaningful dream about flying',
      emotions: [
        { label: 'joy', score: 0.8 },
        { label: 'freedom', score: 0.9 },
      ],
      psychological_insights: ['Insight 1', 'Insight 2'],
      recommendations: ['Rec 1', 'Rec 2'],
      follow_up_questions: ['Question 1?', 'Question 2?'],
      image_prompt_seed: 'A person flying through clouds',
    };

    it('should parse valid LLM output', () => {
      const result = parseLlmOutput(JSON.stringify(validOutput));
      expect(result).toEqual(validOutput);
    });

    it('should parse output without optional image_prompt_seed', () => {
      const outputWithoutImage = { ...validOutput };
      delete (outputWithoutImage as any).image_prompt_seed;
      
      const result = parseLlmOutput(JSON.stringify(outputWithoutImage));
      expect(result.image_prompt_seed).toBeUndefined();
    });

    it('should throw error for invalid emotion score', () => {
      const invalidOutput = {
        ...validOutput,
        emotions: [{ label: 'joy', score: 1.5 }], // score > 1
      };

      expect(() => parseLlmOutput(JSON.stringify(invalidOutput))).toThrow();
    });

    it('should throw error for missing required fields', () => {
      const invalidOutput = {
        summary: 'test',
        // missing other required fields
      };

      expect(() => parseLlmOutput(JSON.stringify(invalidOutput))).toThrow();
    });
  });

  describe('LlmOutputSchema', () => {
    it('should validate emotion scores are between 0 and 1', () => {
      const validEmotion = { label: 'joy', score: 0.5 };
      const invalidEmotionLow = { label: 'joy', score: -0.1 };
      const invalidEmotionHigh = { label: 'joy', score: 1.1 };

      expect(LlmOutputSchema.shape.emotions.element.safeParse(validEmotion).success).toBe(true);
      expect(LlmOutputSchema.shape.emotions.element.safeParse(invalidEmotionLow).success).toBe(false);
      expect(LlmOutputSchema.shape.emotions.element.safeParse(invalidEmotionHigh).success).toBe(false);
    });
  });
});
