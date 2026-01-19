import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { QUEUE_PAID, QUEUE_FREE } from '@dreamscope/shared';

export const QUEUE_PAID_TOKEN = 'QUEUE_PAID';
export const QUEUE_FREE_TOKEN = 'QUEUE_FREE';

@Global()
@Module({
  providers: [
    {
      provide: QUEUE_PAID_TOKEN,
      useFactory: (configService: ConfigService) => {
        const redisUrl = configService.get<string>('REDIS_URL') || 'redis://localhost:6379';
        return new Queue(QUEUE_PAID, {
          connection: { url: redisUrl },
        });
      },
      inject: [ConfigService],
    },
    {
      provide: QUEUE_FREE_TOKEN,
      useFactory: (configService: ConfigService) => {
        const redisUrl = configService.get<string>('REDIS_URL') || 'redis://localhost:6379';
        return new Queue(QUEUE_FREE, {
          connection: { url: redisUrl },
        });
      },
      inject: [ConfigService],
    },
  ],
  exports: [QUEUE_PAID_TOKEN, QUEUE_FREE_TOKEN],
})
export class QueueModule {}
