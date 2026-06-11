import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { TenantModule } from './tenant/tenant.module';
import { ContactModule } from './contact/contact.module';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { ChannelModule } from './channel/channel.module';
import { WebhookModule } from './webhook/webhook.module';
import { MessageModule } from './message/message.module';
import { ConversationModule } from './conversation/conversation.module';
import { CampaignModule } from './campaign/campaign.module';
import { AiModule } from './ai/ai.module';
import { RagModule } from './rag/rag.module';
import { InboundModule } from './inbound/inbound.module';
import { OutboundModule } from './outbound/outbound.module';
import { ApiKeyModule } from './api-key/api-key.module';
import { OnboardingModule } from './onboarding/onboarding.module';
import { StorageModule } from './storage/storage.module';
import { BillingModule } from './billing/billing.module';
import { EvolutionModule } from './evolution/evolution.module';
import { ZernioModule } from './zernio/zernio.module';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 1000,
          limit: 5,
        },
      ],
    }),
    PrismaModule,
    TenantModule,
    ContactModule,
    AuthModule,
    HealthModule,
    ChannelModule,
    WebhookModule,
    MessageModule,
    ConversationModule,
    CampaignModule,
    AiModule,
    RagModule,
    InboundModule,
    OutboundModule,
    ApiKeyModule,
    OnboardingModule,
    StorageModule,
    BillingModule,
    EvolutionModule,
    ZernioModule,
  ],
})
export class AppModule {}
