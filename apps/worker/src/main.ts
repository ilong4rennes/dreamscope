import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import pino from 'pino';

async function bootstrap() {
  const logger = pino({
    level: process.env.LOG_LEVEL || 'info',
    transport:
      process.env.NODE_ENV !== 'production'
        ? { target: 'pino-pretty', options: { colorize: true } }
        : undefined,
  });

  const app = await NestFactory.createApplicationContext(AppModule);

  logger.info('Worker started and listening for jobs');

  // Keep the process running
  process.on('SIGINT', async () => {
    logger.info('Shutting down worker...');
    await app.close();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    logger.info('Shutting down worker...');
    await app.close();
    process.exit(0);
  });
}

bootstrap();
