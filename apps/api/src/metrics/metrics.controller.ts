import { Controller, Get, Header } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { MetricsService } from './metrics.service';

@Controller()
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Get('metrics')
  @SkipThrottle()
  @Header('Content-Type', 'text/plain')
  async metrics(): Promise<string> {
    return this.metricsService.getMetrics();
  }
}
