import { IsString, IsOptional, IsArray, IsEnum } from 'class-validator';
import { WebhookStatus } from '@prisma/client';

export class CreateWebhookDto {
  @IsString()
  tenantId: string;

  @IsString()
  url: string;

  @IsArray()
  events: string[];

  @IsEnum(WebhookStatus)
  @IsOptional()
  status?: WebhookStatus;
}

export class UpdateWebhookDto {
  @IsString()
  @IsOptional()
  url?: string;

  @IsArray()
  @IsOptional()
  events?: string[];

  @IsEnum(WebhookStatus)
  @IsOptional()
  status?: WebhookStatus;
}
