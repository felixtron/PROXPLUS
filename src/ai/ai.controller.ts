import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { AiService } from './ai.service';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('generate-response')
  async generateResponse(@Body() body: { tenantId: string; message: string; context?: string }) {
    return this.aiService.generateResponse(body.tenantId, body.message, body.context);
  }

  @Post('analyze-intent')
  async analyzeIntent(@Body() body: { tenantId: string; message: string }) {
    return this.aiService.analyzeIntent(body.tenantId, body.message);
  }
}
