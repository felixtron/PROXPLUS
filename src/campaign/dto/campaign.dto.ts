import { IsString, IsOptional, IsArray, IsEnum, IsObject } from 'class-validator';
import { CampaignObjective, CampaignStatus, ChannelType } from '@prisma/client';

export class CreateCampaignDto {
  @IsString()
  tenantId: string;

  @IsString()
  name: string;

  @IsEnum(CampaignObjective)
  objective: CampaignObjective;

  @IsArray()
  @IsOptional()
  channels?: ChannelType[];

  @IsObject()
  @IsOptional()
  targetAudience?: Record<string, any>;

  @IsObject()
  @IsOptional()
  content?: Record<string, any>;

  @IsObject()
  @IsOptional()
  schedule?: Record<string, any>;

  @IsEnum(CampaignStatus)
  @IsOptional()
  status?: CampaignStatus;
}

export class UpdateCampaignDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEnum(CampaignObjective)
  @IsOptional()
  objective?: CampaignObjective;

  @IsArray()
  @IsOptional()
  channels?: ChannelType[];

  @IsObject()
  @IsOptional()
  targetAudience?: Record<string, any>;

  @IsObject()
  @IsOptional()
  content?: Record<string, any>;

  @IsObject()
  @IsOptional()
  schedule?: Record<string, any>;

  @IsEnum(CampaignStatus)
  @IsOptional()
  status?: CampaignStatus;
}
