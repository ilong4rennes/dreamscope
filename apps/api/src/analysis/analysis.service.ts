import { Injectable, Inject, NotFoundException, ForbiddenException } from '@nestjs/common';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../auth/jwt.strategy';
import { QUEUE_PAID_TOKEN, QUEUE_FREE_TOKEN } from '../queue/queue.module';
import { CacheService } from './cache.service';
import { JOB_NAME_ANALYZE_DREAM } from '@dreamscope/shared';
import { JobStatusDto, AnalysisResultDto } from './dto';

@Injectable()
export class AnalysisService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(QUEUE_PAID_TOKEN) private readonly queuePaid: Queue,
    @Inject(QUEUE_FREE_TOKEN) private readonly queueFree: Queue,
    private readonly cacheService: CacheService,
  ) {}

  async enqueueAnalysis(dreamId: string, user: AuthUser): Promise<string> {
    // Verify dream exists and belongs to user
    const dream = await this.prisma.dream.findUnique({
      where: { id: dreamId },
    });

    if (!dream) {
      throw new NotFoundException('Dream not found');
    }

    if (dream.userId !== user.id) {
      throw new ForbiddenException('Access denied');
    }

    // Create job record in DB
    const job = await this.prisma.analysisJob.create({
      data: {
        dreamId,
        userId: user.id,
        tier: user.plan,
        status: 'QUEUED',
      },
    });

    // Enqueue to appropriate queue based on tier
    const queue = user.plan === 'PAID' ? this.queuePaid : this.queueFree;
    await queue.add(
      JOB_NAME_ANALYZE_DREAM,
      { jobId: job.id },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      },
    );

    return job.id;
  }

  async getJobStatus(jobId: string, userId: string): Promise<JobStatusDto | null> {
    const job = await this.prisma.analysisJob.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      return null;
    }

    if (job.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return {
      jobId: job.id,
      status: job.status,
      createdAt: job.createdAt,
      startedAt: job.startedAt,
      finishedAt: job.finishedAt,
      errorMessage: job.errorMessage,
    };
  }

  async getJobResult(jobId: string, userId: string): Promise<AnalysisResultDto | null> {
    // Try cache first
    const cached = await this.cacheService.getAnalysisResult(jobId);
    if (cached) {
      return cached;
    }

    // Fetch from DB
    const result = await this.prisma.analysisResult.findUnique({
      where: { jobId },
      include: { job: true },
    });

    if (!result) {
      return null;
    }

    if (result.job.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const dto: AnalysisResultDto = {
      id: result.id,
      jobId: result.jobId,
      dreamId: result.dreamId,
      llmModel: result.llmModel,
      summary: result.summary,
      emotions: result.emotions as any,
      psychologicalInsights: result.psychologicalInsights as string[],
      recommendations: result.recommendations as string[],
      followUpQuestions: result.followUpQuestions as string[],
      imageMode: result.imageMode,
      imagePrompt: result.imagePrompt,
      imageUrl: result.imageUrl,
      tokenUsage: result.tokenUsage as any,
      costUsd: result.costUsd ? Number(result.costUsd) : null,
      createdAt: result.createdAt,
    };

    // Store in cache
    await this.cacheService.setAnalysisResult(jobId, dto);

    return dto;
  }
}
