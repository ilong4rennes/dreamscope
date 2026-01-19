export interface EmotionScore {
  label: string;
  score: number;
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export class AnalysisResultDto {
  id: string;
  jobId: string;
  dreamId: string;
  llmModel: string;
  summary: string;
  emotions: EmotionScore[];
  psychologicalInsights: string[];
  recommendations: string[];
  followUpQuestions: string[];
  imageMode: string;
  imagePrompt: string | null;
  imageUrl: string | null;
  tokenUsage: TokenUsage | null;
  costUsd: number | null;
  createdAt: Date;
}
