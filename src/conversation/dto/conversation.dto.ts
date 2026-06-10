import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ConversationStatus, Priority } from '@prisma/client';

export class CreateConversationDto {
  @IsString()
  tenantId: string;

  @IsString()
  contactId: string;

  @IsEnum(ConversationStatus)
  @IsOptional()
  status?: ConversationStatus;

  @IsString()
  @IsOptional()
  assigneeId?: string;

  @IsEnum(Priority)
  @IsOptional()
  priority?: Priority;
}

export class UpdateConversationDto {
  @IsEnum(ConversationStatus)
  @IsOptional()
  status?: ConversationStatus;

  @IsString()
  @IsOptional()
  assigneeId?: string;

  @IsEnum(Priority)
  @IsOptional()
  priority?: Priority;
}
