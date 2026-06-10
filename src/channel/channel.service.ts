import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateChannelDto, UpdateChannelDto } from './dto/channel.dto';

@Injectable()
export class ChannelService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateChannelDto) {
    return this.prisma.channel.create({
      data: {
        tenantId: dto.tenantId,
        type: dto.type,
        provider: dto.provider,
        config: dto.config || {},
        status: dto.status || 'pending_setup',
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.channel.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const channel = await this.prisma.channel.findUnique({
      where: { id },
    });

    if (!channel) {
      throw new NotFoundException('Channel not found');
    }

    return channel;
  }

  async update(id: string, dto: UpdateChannelDto) {
    const channel = await this.prisma.channel.findUnique({
      where: { id },
    });

    if (!channel) {
      throw new NotFoundException('Channel not found');
    }

    return this.prisma.channel.update({
      where: { id },
      data: {
        type: dto.type,
        provider: dto.provider,
        config: dto.config,
        status: dto.status as any,
      },
    });
  }

  async remove(id: string) {
    const channel = await this.prisma.channel.findUnique({
      where: { id },
    });

    if (!channel) {
      throw new NotFoundException('Channel not found');
    }

    await this.prisma.channel.delete({
      where: { id },
    });

    return { id, deleted: true };
  }
}
