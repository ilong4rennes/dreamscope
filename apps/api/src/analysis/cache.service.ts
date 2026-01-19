import { Injectable, Inject } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../redis/redis.module';
import { CACHE_PREFIX_ANALYSIS_RESULT, CACHE_TTL_ANALYSIS_RESULT } from '@dreamscope/shared';
import { AnalysisResultDto } from './dto';

@Injectable()
export class CacheService {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  private getCacheKey(jobId: string): string {
    return `${CACHE_PREFIX_ANALYSIS_RESULT}:${jobId}`;
  }

  async getAnalysisResult(jobId: string): Promise<AnalysisResultDto | null> {
    const key = this.getCacheKey(jobId);
    const cached = await this.redis.get(key);
    
    if (!cached) {
      return null;
    }

    try {
      const parsed = JSON.parse(cached);
      // Restore Date objects
      parsed.createdAt = new Date(parsed.createdAt);
      return parsed;
    } catch {
      return null;
    }
  }

  async setAnalysisResult(jobId: string, result: AnalysisResultDto): Promise<void> {
    const key = this.getCacheKey(jobId);
    await this.redis.setex(key, CACHE_TTL_ANALYSIS_RESULT, JSON.stringify(result));
  }
}
