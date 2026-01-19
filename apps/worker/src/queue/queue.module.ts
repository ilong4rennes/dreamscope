import { Module, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Worker } from 'bullmq';
import { QUEUE_PAID, QUEUE_FREE, JOB_NAME_ANALYZE_DREAM } from '@dreamscope/shared';
import { JobProcessorService } from './job-processor.service';
import { LlmModule } from '../llm/llm.module';
import { ImageModule } from '../image/image.module';

@Module({
  imports: [LlmModule, ImageModule],
  providers: [JobProcessorService],
})
export class QueueModule implements OnModuleInit {
  private readonly logger = new Logger(QueueModule.name);
  private paidWorker: Worker;
  private freeWorker: Worker;

  constructor(
    private readonly configService: ConfigService,
    private readonly jobProcessor: JobProcessorService,
  ) {}

  onModuleInit() {
    const redisUrl = this.configService.get<string>('REDIS_URL') || 'redis://localhost:6379';
    const concurrencyPaid = parseInt(this.configService.get<string>('WORKER_CONCURRENCY_PAID') || '10', 10);
    const concurrencyFree = parseInt(this.configService.get<string>('WORKER_CONCURRENCY_FREE') || '3', 10);

    this.logger.log(`Starting paid queue worker with concurrency ${concurrencyPaid}`);
    this.paidWorker = new Worker(
      QUEUE_PAID,
      async (job) => {
        if (job.name === JOB_NAME_ANALYZE_DREAM) {
          await this.jobProcessor.process(job.data.jobId);
        }
      },
      {
        connection: { url: redisUrl },
        concurrency: concurrencyPaid,
      },
    );

    this.paidWorker.on('completed', (job) => {
      this.logger.log(`Paid job ${job.id} completed`);
    });

    this.paidWorker.on('failed', (job, err) => {
      this.logger.error(`Paid job ${job?.id} failed: ${err.message}`);
    });

    this.logger.log(`Starting free queue worker with concurrency ${concurrencyFree}`);
    this.freeWorker = new Worker(
      QUEUE_FREE,
      async (job) => {
        if (job.name === JOB_NAME_ANALYZE_DREAM) {
          await this.jobProcessor.process(job.data.jobId);
        }
      },
      {
        connection: { url: redisUrl },
        concurrency: concurrencyFree,
        limiter: {
          max: 10,
          duration: 60000, // 10 jobs per minute for free tier
        },
      },
    );

    this.freeWorker.on('completed', (job) => {
      this.logger.log(`Free job ${job.id} completed`);
    });

    this.freeWorker.on('failed', (job, err) => {
      this.logger.error(`Free job ${job?.id} failed: ${err.message}`);
    });
  }
}
