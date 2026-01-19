import { LlmProvider, LlmAnalysisInput, LlmAnalysisResult } from '@dreamscope/shared';

export class MockProvider implements LlmProvider {
  async analyzeDream(input: LlmAnalysisInput): Promise<LlmAnalysisResult> {
    // Simulate some processing time
    await new Promise((resolve) => setTimeout(resolve, 500));

    const dreamText = input.dreamText.toLowerCase();
    
    // Generate deterministic but relevant-looking output based on dream content
    const emotions = this.generateEmotions(dreamText);
    const summary = this.generateSummary(dreamText, input.tags);

    return {
      model: 'mock-provider-v1',
      output: {
        summary,
        emotions,
        psychological_insights: [
          'This dream may reflect current life transitions or changes you are experiencing.',
          'The imagery suggests your subconscious is processing recent experiences.',
          'Consider journaling about the feelings this dream evokes.',
        ],
        recommendations: [
          'Keep a dream journal by your bedside to capture details upon waking.',
          'Practice relaxation techniques before sleep for clearer dream recall.',
          'Reflect on how the dream themes connect to your waking life.',
        ],
        follow_up_questions: [
          'What emotions did you feel during the dream?',
          'Have you experienced similar dreams before?',
          'What was happening in your life around the time of this dream?',
          'Did any specific colors or sounds stand out?',
        ],
        image_prompt_seed: `A dreamlike surreal scene: ${summary.substring(0, 100)}`,
      },
      usage: {
        promptTokens: 150,
        completionTokens: 250,
        totalTokens: 400,
      },
      costUsd: 0.001,
    };
  }

  private generateEmotions(dreamText: string): Array<{ label: string; score: number }> {
    const emotions: Array<{ label: string; score: number }> = [];

    if (dreamText.includes('happy') || dreamText.includes('joy') || dreamText.includes('laugh')) {
      emotions.push({ label: 'joy', score: 0.8 });
    }
    if (dreamText.includes('fear') || dreamText.includes('scary') || dreamText.includes('afraid')) {
      emotions.push({ label: 'fear', score: 0.7 });
    }
    if (dreamText.includes('sad') || dreamText.includes('cry') || dreamText.includes('loss')) {
      emotions.push({ label: 'sadness', score: 0.6 });
    }
    if (dreamText.includes('angry') || dreamText.includes('rage') || dreamText.includes('frustrat')) {
      emotions.push({ label: 'anger', score: 0.5 });
    }
    if (dreamText.includes('fly') || dreamText.includes('freedom') || dreamText.includes('peace')) {
      emotions.push({ label: 'serenity', score: 0.75 });
    }

    // Always include some base emotions
    if (emotions.length === 0) {
      emotions.push(
        { label: 'curiosity', score: 0.6 },
        { label: 'wonder', score: 0.5 },
      );
    }

    return emotions;
  }

  private generateSummary(dreamText: string, tags?: string[]): string {
    const tagPart = tags && tags.length > 0 
      ? ` The themes of ${tags.join(', ')} are present.` 
      : '';
    
    return `Your dream appears to be a meaningful exploration of your subconscious mind.${tagPart} The imagery and narrative suggest an internal processing of experiences and emotions. This is a common and healthy aspect of dream life.`;
  }
}
