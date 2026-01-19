export interface LlmAnalysisInput {
  dreamText: string;
  tags?: string[];
  userProfile?: any;
}

export interface EmotionScore {
  label: string;
  score: number;
}

export interface LlmAnalysisOutput {
  summary: string;
  emotions: EmotionScore[];
  psychological_insights: string[];
  recommendations: string[];
  follow_up_questions: string[];
  image_prompt_seed?: string;
}

export interface LlmUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface LlmAnalysisResult {
  model: string;
  output: LlmAnalysisOutput;
  usage?: LlmUsage;
  costUsd?: number;
}

export interface LlmProvider {
  analyzeDream(input: LlmAnalysisInput): Promise<LlmAnalysisResult>;
}
