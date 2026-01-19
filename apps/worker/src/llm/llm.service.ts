import { Injectable, Inject } from '@nestjs/common';
import { LlmProvider, LlmAnalysisInput, LlmAnalysisResult } from '@dreamscope/shared';
import { LLM_PROVIDER } from './llm.constants';

@Injectable()
export class LlmService {
  constructor(@Inject(LLM_PROVIDER) private readonly provider: LlmProvider) {}

  async analyzeDream(input: LlmAnalysisInput): Promise<LlmAnalysisResult> {
    return this.provider.analyzeDream(input);
  }
}
