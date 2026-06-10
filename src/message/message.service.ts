import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto } from './dto/message.dto';

@Injectable()
export class MessageService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateMessageDto) {
    return this.prisma.message.create({
      data: {
        tenantId: dto.tenantId,
        conversationId: dto.conversationId,
        contactId: dto.contactId,
        channelId: dto.channelId,
        direction: dto.direction,
        type: dto.type,
        content: dto.content,
        mediaUrl: dto.mediaUrl,
        status: dto.status || 'pending',
        externalId: dto.externalId,
        metadata: dto.metadata || {},
      },
    });
  }

  async findAll(params: { tenantId: string; conversationId?: string; contactId?: string; page: number; limit: number }) {
    const { tenantId, conversationId, contactId, page, limit } = params;
    const skip = (page - 1) * limit;

    const where: any = { tenantId };
    if (conversationId) where.conversationId = conversationId;
    if (contactId) where.contactId = contactId;

    const [data, total] = await Promise.all([
      this.prisma.message.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          contact: true,
          channel: true,
        },
      }),
      this.prisma.message.count({ where }),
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

  async findOne(id: string) {
    const message = await this.prisma.message.findUnique({
      where: { id },
      include: {
        contact: true,
        channel: true,
      },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    return message;
  }
}
