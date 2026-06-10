import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OutboundService {
  constructor(private readonly prisma: PrismaService) {}

  async send(tenantId: string, contactId: string, channelId: string, content: string, type: string = 'text') {
    // 1. Validate tenant, contact, channel
    const [tenant, contact, channel] = await Promise.all([
      this.prisma.tenant.findUnique({ where: { id: tenantId } }),
      this.prisma.contact.findUnique({ where: { id: contactId } }),
      this.prisma.channel.findUnique({ where: { id: channelId } }),
    ]);

    if (!tenant) {
      throw new Error('Tenant not found');
    }
    if (!contact) {
      throw new Error('Contact not found');
    }
    if (!channel) {
      throw new Error('Channel not found');
    }

    if (channel.status !== 'active') {
      throw new Error('Channel is not active');
    }

    // 2. Find or create conversation
    const conversation = await this.findOrCreateConversation(tenantId, contactId, channelId);

    // 3. Create outbound message
    const message = await this.prisma.message.create({
      data: {
        tenantId,
        contactId,
        channelId,
        conversationId: conversation.id,
        direction: 'outbound',
        type: type as any,
        content,
        status: 'pending',
      },
    });

    // 4. Update conversation
    await this.prisma.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });

    // 5. TODO: Send via provider (Evolution, Zernio, Resend, etc.)
    // Placeholder: mark as sent
    await this.prisma.message.update({
      where: { id: message.id },
      data: { status: 'sent' },
    });

    return {
      id: message.id,
      conversationId: conversation.id,
      status: 'sent',
      provider: channel.provider,
      timestamp: new Date().toISOString(),
    };
  }

  async getStatus(tenantId: string, messageId: string) {
    const message = await this.prisma.message.findFirst({
      where: { id: messageId, tenantId },
      include: {
        contact: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        channel: {
          select: {
            id: true,
            type: true,
            provider: true,
          },
        },
      },
    });

    if (!message) {
      return { status: 'not_found' };
    }

    return {
      id: message.id,
      status: message.status,
      content: message.content,
      type: message.type,
      provider: message.channel?.provider,
      contact: message.contact,
      createdAt: message.createdAt,
      updatedAt: message.updatedAt,
    };
  }

  private async findOrCreateConversation(tenantId: string, contactId: string, channelId: string) {
    const existing = await this.prisma.conversation.findFirst({
      where: {
        tenantId,
        contactId,
        status: { not: 'closed' },
      },
      orderBy: { updatedAt: 'desc' },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.conversation.create({
      data: {
        tenantId,
        contactId,
        channelId,
        status: 'open',
        priority: 'normal',
      },
    });
  }
}
