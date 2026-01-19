import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LlmService } from '../llm/llm.service';
import { ImageService, ImageGenerationError } from '../image/image.service';
import { ImageMode } from '@prisma/client';

@Injectable()
export class JobProcessorService {
  private readonly logger = new Logger(JobProcessorService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly llmService: LlmService,
    private readonly imageService: ImageService,
  ) {}

  async process(jobId: string): Promise<void> {
    this.logger.log(`Processing job ${jobId}`);

    // 1. Load job
    const job = await this.prisma.analysisJob.findUnique({
      where: { id: jobId },
      include: { dream: true, user: true },
    });

    if (!job) {
      this.logger.error(`Job ${jobId} not found`);
      return;
    }

    // 2. Idempotency check - if already succeeded, skip
    if (job.status === 'SUCCEEDED') {
      this.logger.log(`Job ${jobId} already succeeded, skipping`);
      return;
    }

    // 3. Mark as running
    await this.prisma.analysisJob.update({
      where: { id: jobId },
      data: {
        status: 'RUNNING',
        startedAt: new Date(),
        attempts: job.attempts + 1,
      },
    });

    try {
      // 4. Load dream (already loaded via include)
      const dream = job.dream;

      // 5. Call LLM provider
      this.logger.log(`Calling LLM for job ${jobId}`);
      const llmResult = await this.llmService.analyzeDream({
        dreamText: dream.content,
        tags: (dream.tags as string[]) || undefined,
      });

      // 6. Handle image generation for PAID users
      let imageMode: ImageMode = 'TEXT_ONLY';
      let imagePrompt: string | null = null;
      let imageUrl: string | null = null;

      if (job.tier === 'PAID' && llmResult.output.image_prompt_seed) {
        this.logger.log(`Attempting image generation for paid job ${jobId}`);
        try {
          const imageResult = await this.imageService.generate(llmResult.output.image_prompt_seed);
          imageMode = 'IMAGE';
          imagePrompt = llmResult.output.image_prompt_seed;
          imageUrl = imageResult.imageUrl;
          this.logger.log(`Image generated for job ${jobId}`);
        } catch (error) {
          // Fallback to text-only on image generation failure
          if (error instanceof ImageGenerationError) {
            this.logger.warn(
              `Image generation failed for job ${jobId}: ${error.message}. Falling back to text-only.`,
            );
          } else {
            this.logger.warn(
              `Unexpected image error for job ${jobId}: ${error}. Falling back to text-only.`,
            );
          }
          imageMode = 'TEXT_ONLY';
          imagePrompt = llmResult.output.image_prompt_seed;
        }
      }

      // 7. Save analysis result
      await this.prisma.analysisResult.create({
        data: {
          jobId: job.id,
          dreamId: dream.id,
          llmModel: llmResult.model,
          summary: llmResult.output.summary,
          emotions: llmResult.output.emotions as any,
          psychologicalInsights: llmResult.output.psychological_insights as any,
          recommendations: llmResult.output.recommendations as any,
          followUpQuestions: llmResult.output.follow_up_questions as any,
          imageMode,
          imagePrompt,
          imageUrl,
          tokenUsage: llmResult.usage ? (llmResult.usage as any) : undefined,
          costUsd: llmResult.costUsd || null,
        },
      });

      // 8. Mark job as succeeded
      await this.prisma.analysisJob.update({
        where: { id: jobId },
        data: {
          status: 'SUCCEEDED',
          finishedAt: new Date(),
        },
      });

      this.logger.log(`Job ${jobId} completed successfully`);
    } catch (error) {
      // Mark as failed
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Job ${jobId} failed: ${errorMessage}`);

      await this.prisma.analysisJob.update({
        where: { id: jobId },
        data: {
          status: 'FAILED',
          errorMessage,
          finishedAt: new Date(),
        },
      });

      // Re-throw to let BullMQ handle retries
      throw error;
    }
  }
}
