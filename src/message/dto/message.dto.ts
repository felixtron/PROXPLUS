import { IsString, IsOptional, IsEnum, IsObject } from 'class-validator';
import { MessageDirection, MessageType, MessageStatus } from '@prisma/client';

export class CreateMessageDto {
  @IsString()
  tenantId: string;

  @IsString()
  @IsOptional()
  conversationId?: string;

  @IsString()
  contactId: string;

  @IsString()
  @IsOptional()
  channelId?: string;

  @IsEnum(MessageDirection)
  direction: MessageDirection;

  @IsEnum(MessageType)
  type: MessageType;

  @IsString()
  content: string;

  @IsString()
  @IsOptional()
  mediaUrl?: string;

  @IsEnum(MessageStatus)
  @IsOptional()
  status?: MessageStatus;

  @IsString()
  @IsOptional()
  externalId?: string;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
