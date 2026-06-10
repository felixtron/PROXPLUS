import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { OutboundService } from './outbound.service';

@Controller('outbound')
export class OutboundController {
  constructor(private readonly outboundService: OutboundService) {}

  @Post('send')
  async send(@Body() body: { tenantId: string; contactId: string; channelId: string; content: string; type?: string }) {
    return this.outboundService.send(body.tenantId, body.contactId, body.channelId, body.content, body.type);
  }

  @Get('status')
  async getStatus(
    @Query('tenantId') tenantId: string,
    @Query('messageId') messageId: string,
  ) {
    return this.outboundService.getStatus(tenantId, messageId);
  }
}
