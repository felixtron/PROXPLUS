import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InboundService {
  constructor(private readonly prisma: PrismaService) {}

  async receive(tenantId: string, channelId: string, payload: any) {
    // 1. Parse and normalize
    const normalized = this.normalizePayload(payload);
    
    // 2. Find or create contact
    const contact = await this.findOrCreateContact(tenantId, normalized);
    
    // 3. Find or create conversation
    const conversation = await this.findOrCreateConversation(tenantId, contact.id, channelId);
    
    // 4. Create inbound message
    const inboundMessage = await this.prisma.inboundMessage.create({
      data: {
        tenantId,
        channelId,
        contactId: contact.id,
        conversationId: conversation.id,
        rawPayload: payload,
        type: normalized.type || 'text',
        content: normalized.content || '',
        mediaUrl: normalized.mediaUrl,
        language: normalized.language,
        status: 'received',
      },
    });

    // 5. Update conversation timestamp
    await this.prisma.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });

    // 6. Create message record
    const message = await this.prisma.message.create({
      data: {
        tenantId,
        conversationId: conversation.id,
        contactId: contact.id,
        channelId,
        direction: 'inbound',
        type: normalized.type || 'text',
        content: normalized.content || '',
        mediaUrl: normalized.mediaUrl,
        status: 'delivered',
        externalId: normalized.externalId,
      },
    });

    return {
      id: inboundMessage.id,
      messageId: message.id,
      contactId: contact.id,
      conversationId: conversation.id,
      status: 'received',
      timestamp: new Date().toISOString(),
    };
  }

  async getMessages(tenantId: string, page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.inboundMessage.findMany({
        where: { tenantId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          contact: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
              email: true,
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
      }),
      this.prisma.inboundMessage.count({ where: { tenantId } }),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  private normalizePayload(payload: any) {
    // Normalize different provider formats
    if (payload.message) {
      return {
        type: payload.message.type || 'text',
        content: payload.message.text || payload.message.content || '',
        mediaUrl: payload.message.mediaUrl,
        phone: payload.from || payload.sender?.phone,
        email: payload.sender?.email,
        externalId: payload.id || payload.messageId,
        language: payload.language,
      };
    }

    return {
      type: payload.type || 'text',
      content: payload.text || payload.content || '',
      mediaUrl: payload.mediaUrl,
      phone: payload.from || payload.phone,
      email: payload.email,
      externalId: payload.id,
      language: payload.language,
    };
  }

  private async findOrCreateContact(tenantId: string, normalized: any) {
    const existing = await this.prisma.contact.findFirst({
      where: {
        tenantId,
        OR: [
          ...(normalized.phone ? [{ phone: normalized.phone }] : []),
          ...(normalized.email ? [{ email: normalized.email }] : []),
        ],
      },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.contact.create({
      data: {
        tenantId,
        phone: normalized.phone,
        email: normalized.email,
        status: 'open',
        tags: [],
      },
    });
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
