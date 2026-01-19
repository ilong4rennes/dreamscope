import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LlmService } from './llm.service';
import { MockProvider } from './providers/mock.provider';
import { OpenAICompatibleProvider } from './providers/openai-compatible.provider';
import { LLM_PROVIDER } from './llm.constants';

export { LLM_PROVIDER } from './llm.constants';

const llmProviderFactory = {
  provide: LLM_PROVIDER,
  useFactory: (configService: ConfigService) => {
    const explicitProvider = configService.get<string>('LLM_PROVIDER');
    const apiKey = configService.get<string>('LLM_API_KEY') || '';
    
    // Auto-detect: use OpenAI if API key exists and no explicit provider set, or if explicitly set to openai_compat
    const useOpenAI = explicitProvider === 'openai_compat' || (apiKey && explicitProvider !== 'mock');
    
    if (useOpenAI && apiKey) {
      const baseUrl = configService.get<string>('LLM_BASE_URL') || 'https://api.openai.com';
      const model = configService.get<string>('LLM_MODEL') || 'gpt-4o-mini';
      console.log(`[LLM] Using OpenAI provider with model: ${model}`);
      return new OpenAICompatibleProvider(baseUrl, apiKey, model);
    }
    
    console.log('[LLM] Using Mock provider (no API key or explicitly set to mock)');
    return new MockProvider();
  },
  inject: [ConfigService],
};

@Module({
  imports: [ConfigModule],
  providers: [llmProviderFactory, LlmService],
  exports: [LlmService],
})
export class LlmModule {}
