import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class EvolutionService {
  private baseUrl: string;
  private apiKey: string;

  constructor(private readonly httpService: HttpService) {
    this.baseUrl = process.env.EVOLUTION_API_URL || '';
    this.apiKey = process.env.EVOLUTION_API_KEY || '';
  }

  isConfigured(): boolean {
    return !!this.baseUrl && !!this.apiKey;
  }

  async sendMessage(instance: string, number: string, message: string) {
    if (!this.isConfigured()) {
      throw new Error('Evolution API not configured');
    }

    const response = await firstValueFrom(
      this.httpService.post(
        `${this.baseUrl}/message/sendText/${instance}`,
        {
          number,
          text: message,
        },
        {
          headers: {
            'apikey': this.apiKey,
            'Content-Type': 'application/json',
          },
        },
      ),
    );

    return response.data;
  }

  async sendMedia(instance: string, number: string, mediaUrl: string, caption?: string) {
    if (!this.isConfigured()) {
      throw new Error('Evolution API not configured');
    }

    const response = await firstValueFrom(
      this.httpService.post(
        `${this.baseUrl}/message/sendMedia/${instance}`,
        {
          number,
          media: mediaUrl,
          caption: caption || '',
        },
        {
          headers: {
            'apikey': this.apiKey,
            'Content-Type': 'application/json',
          },
        },
      ),
    );

    return response.data;
  }

  async getInstanceStatus(instance: string) {
    if (!this.isConfigured()) {
      throw new Error('Evolution API not configured');
    }

    const response = await firstValueFrom(
      this.httpService.get(`${this.baseUrl}/instance/connectionState/${instance}`, {
        headers: {
          'apikey': this.apiKey,
        },
      }),
    );

    return response.data;
  }

  normalizeWebhookPayload(payload: any) {
    // Evolution API v2 webhook payload format
    const data = payload.data || payload;
    
    return {
      type: this.mapMessageType(data.messageType || data.type),
      content: data.message?.text || data.message?.caption || data.message?.conversation || data.text || '',
      mediaUrl: data.message?.mediaUrl || data.message?.url || data.mediaUrl,
      phone: data.key?.remoteJid?.replace('@s.whatsapp.net', '') || data.sender || data.from,
      externalId: data.key?.id || data.messageId || data.id,
      instance: data.instance || payload.instance,
      timestamp: data.messageTimestamp || data.timestamp,
      rawPayload: payload,
    };
  }

  private mapMessageType(type: string): string {
    const typeMap: Record<string, string> = {
      'conversation': 'text',
      'extendedTextMessage': 'text',
      'imageMessage': 'image',
      'videoMessage': 'video',
      'audioMessage': 'audio',
      'documentMessage': 'document',
      'locationMessage': 'location',
    };

    return typeMap[type] || 'text';
  }
}
