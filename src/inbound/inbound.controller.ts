import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { InboundService } from './inbound.service';
import { EvolutionService } from '../evolution/evolution.service';

@Controller('inbound')
export class InboundController {
  constructor(
    private readonly inboundService: InboundService,
    private readonly evolutionService: EvolutionService,
  ) {}

  @Post('receive')
  async receive(@Body() body: { tenantId: string; channelId: string; payload: any }) {
    return this.inboundService.receive(body.tenantId, body.channelId, body.payload);
  }

  @Post('webhook/evolution')
  async evolutionWebhook(
    @Body() payload: any,
    @Query('tenantId') tenantId: string,
    @Query('channelId') channelId: string,
  ) {
    const normalized = this.evolutionService.normalizeWebhookPayload(payload);
    return this.inboundService.receive(tenantId, channelId, normalized);
  }

  @Get('messages')
  async getMessages(
    @Query('tenantId') tenantId: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.inboundService.getMessages(tenantId, parseInt(page), parseInt(limit));
  }
}
