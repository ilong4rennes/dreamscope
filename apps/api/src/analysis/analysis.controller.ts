import {
  Controller,
  Post,
  Get,
  Param,
  UseGuards,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthUser } from '../auth/jwt.strategy';
import { AnalysisService } from './analysis.service';
import { JobStatusDto, AnalysisResultDto, EnqueueResponseDto } from './dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class AnalysisController {
  constructor(private readonly analysisService: AnalysisService) {}

  @Post('dreams/:id/analyze')
  @HttpCode(HttpStatus.CREATED)
  async analyze(
    @Param('id', ParseUUIDPipe) dreamId: string,
    @CurrentUser() user: AuthUser,
  ): Promise<EnqueueResponseDto> {
    const jobId = await this.analysisService.enqueueAnalysis(dreamId, user);
    return { jobId };
  }

  @Get('analysis/jobs/:jobId')
  async getJobStatus(
    @Param('jobId', ParseUUIDPipe) jobId: string,
    @CurrentUser() user: AuthUser,
  ): Promise<JobStatusDto> {
    const job = await this.analysisService.getJobStatus(jobId, user.id);
    if (!job) {
      throw new NotFoundException('Job not found');
    }
    return job;
  }

  @Get('analysis/jobs/:jobId/result')
  async getJobResult(
    @Param('jobId', ParseUUIDPipe) jobId: string,
    @CurrentUser() user: AuthUser,
  ): Promise<AnalysisResultDto> {
    const job = await this.analysisService.getJobStatus(jobId, user.id);
    if (!job) {
      throw new NotFoundException('Job not found');
    }

    if (job.status !== 'SUCCEEDED') {
      throw new ConflictException({
        message: 'Analysis not complete',
        status: job.status,
        errorMessage: job.errorMessage,
      });
    }

    const result = await this.analysisService.getJobResult(jobId, user.id);
    if (!result) {
      throw new NotFoundException('Result not found');
    }
    return result;
  }
}
