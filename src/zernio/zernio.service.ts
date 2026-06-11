import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ZernioService {
  private apiKey: string;

  constructor(private readonly httpService: HttpService) {
    this.apiKey = process.env.ZERNIO_API_KEY || '';
  }

  isConfigured(): boolean {
    return !!this.apiKey;
  }

  async sendWhatsAppBroadcast(phones: string[], message: string, options?: any) {
    if (!this.isConfigured()) {
      throw new Error('Zernio API not configured');
    }

    const response = await firstValueFrom(
      this.httpService.post(
        'https://api.zernio.com/v1/whatsapp/broadcast',
        {
          phones,
          message,
          ...options,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        },
      ),
    );

    return response.data;
  }

  async sendSocialPost(platform: string, content: string, mediaUrls?: string[]) {
    if (!this.isConfigured()) {
      throw new Error('Zernio API not configured');
    }

    const response = await firstValueFrom(
      this.httpService.post(
        'https://api.zernio.com/v1/social/post',
        {
          platform,
          content,
          mediaUrls,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        },
      ),
    );

    return response.data;
  }

  async getCampaignStatus(campaignId: string) {
    if (!this.isConfigured()) {
      throw new Error('Zernio API not configured');
    }

    const response = await firstValueFrom(
      this.httpService.get(`https://api.zernio.com/v1/campaigns/${campaignId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      }),
    );

    return response.data;
  }
}
