import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { RagService } from './rag.service';

@Controller('rag')
export class RagController {
  constructor(private readonly ragService: RagService) {}

  @Post('index')
  async index(@Body() body: { tenantId: string; content: string; type: string }) {
    return this.ragService.index(body.tenantId, body.content, body.type);
  }

  @Post('query')
  async query(@Body() body: { tenantId: string; query: string; limit?: number }) {
    return this.ragService.query(body.tenantId, body.query, body.limit);
  }

  @Get('status')
  async getStatus(@Query('tenantId') tenantId: string) {
    return this.ragService.getStatus(tenantId);
  }
}
