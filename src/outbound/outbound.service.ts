import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Resend } from 'resend';

@Injectable()
export class OutboundService {
  private resend: Resend;

  constructor(private readonly prisma: PrismaService) {
    const resendApiKey = process.env.RESEND_API_KEY;
    if (resendApiKey) {
      this.resend = new Resend(resendApiKey);
    }
  }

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

    // 4. Send via provider based on channel type
    let result: any;
    try {
      if (channel.type === 'email' && contact.email) {
        result = await this.sendEmail(contact.email, content, tenant.name);
      } else {
        // TODO: Implement WhatsApp (Evolution API), Social (Zernio), etc.
        result = { success: true, provider: channel.provider, note: 'Provider not yet implemented' };
      }

      // 5. Update message status
      await this.prisma.message.update({
        where: { id: message.id },
        data: { 
          status: result.success ? 'sent' : 'failed',
          externalId: result.messageId || null,
          metadata: { provider: channel.provider, result: result.note || 'sent' },
        },
      });

      // 6. Update conversation
      await this.prisma.conversation.update({
        where: { id: conversation.id },
        data: { updatedAt: new Date() },
      });

      return {
        id: message.id,
        conversationId: conversation.id,
        status: result.success ? 'sent' : 'failed',
        provider: channel.provider,
        result: result.note || 'sent',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      await this.prisma.message.update({
        where: { id: message.id },
        data: { 
          status: 'failed',
          metadata: { error: error.message },
        },
      });

      throw error;
    }
  }

  async sendEmail(to: string, content: string, fromName: string) {
    if (!this.resend) {
      return { success: false, note: 'Resend not configured' };
    }

    try {
      const result = await this.resend.emails.send({
        from: `${fromName} <onboarding@resend.dev>`,
        to: [to],
        subject: 'Message from ' + fromName,
        text: content,
      });

      if (result.error) {
        return { success: false, note: result.error.message };
      }

      return { 
        success: true, 
        messageId: result.data?.id,
        note: 'Email sent successfully',
      };
    } catch (error) {
      return { success: false, note: error.message };
    }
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
