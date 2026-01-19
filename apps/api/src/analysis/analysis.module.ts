import { Module } from '@nestjs/common';
import { AnalysisController } from './analysis.controller';
import { AnalysisService } from './analysis.service';
import { CacheService } from './cache.service';

@Module({
  controllers: [AnalysisController],
  providers: [AnalysisService, CacheService],
})
export class AnalysisModule {}
