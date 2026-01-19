import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import CircuitBreaker from 'opossum';

export class ImageGenerationError extends Error {
  constructor(
    message: string,
    public readonly isCircuitOpen: boolean = false,
  ) {
    super(message);
    this.name = 'ImageGenerationError';
  }
}

export interface ImageGenerationResult {
  imageUrl: string;
}

@Injectable()
export class ImageService {
  private readonly logger = new Logger(ImageService.name);
  private readonly circuitBreaker: CircuitBreaker;
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(private readonly configService: ConfigService) {
    this.baseUrl = this.configService.get<string>('IMAGE_API_BASE_URL') || '';
    this.apiKey = this.configService.get<string>('IMAGE_API_KEY') || '';

    // Create circuit breaker for image generation
    this.circuitBreaker = new CircuitBreaker(this.callImageApi.bind(this), {
      timeout: 5000, // 5 second timeout
      errorThresholdPercentage: 10,
      resetTimeout: 30000, // 30 seconds before trying again
      volumeThreshold: 5, // minimum requests before circuit can trip
    });

    this.circuitBreaker.on('open', () => {
      this.logger.warn('Circuit breaker opened for image generation');
    });

    this.circuitBreaker.on('halfOpen', () => {
      this.logger.log('Circuit breaker half-open, testing image generation');
    });

    this.circuitBreaker.on('close', () => {
      this.logger.log('Circuit breaker closed, image generation restored');
    });
  }

  async generate(prompt: string): Promise<ImageGenerationResult> {
    // If no API configured, throw an error to trigger fallback
    if (!this.baseUrl || !this.apiKey) {
      throw new ImageGenerationError('Image API not configured', false);
    }

    try {
      return await this.circuitBreaker.fire(prompt) as ImageGenerationResult;
    } catch (error) {
      if (this.circuitBreaker.opened) {
        throw new ImageGenerationError('Circuit breaker is open', true);
      }
      throw new ImageGenerationError(
        error instanceof Error ? error.message : 'Image generation failed',
        false,
      );
    }
  }

  private async callImageApi(prompt: string): Promise<ImageGenerationResult> {
    // This is a generic implementation that works with OpenAI-compatible image APIs
    // For MVP, we mock this if no real API is configured
    
    const response = await fetch(`${this.baseUrl}/v1/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        prompt,
        n: 1,
        size: '512x512',
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Image API error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    const imageUrl = data.data?.[0]?.url;

    if (!imageUrl) {
      throw new Error('No image URL in response');
    }

    return { imageUrl };
  }

  isCircuitOpen(): boolean {
    return this.circuitBreaker.opened;
  }
}
