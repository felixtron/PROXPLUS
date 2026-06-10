import { IsString, IsOptional, IsNumber, IsBoolean, IsEnum, IsObject } from 'class-validator';
import { OnboardingStatus } from '@prisma/client';

export class UpdateOnboardingDto {
  @IsNumber()
  @IsOptional()
  step?: number;

  @IsEnum(OnboardingStatus)
  @IsOptional()
  status?: OnboardingStatus;

  @IsObject()
  @IsOptional()
  companyProfile?: Record<string, any>;

  @IsObject()
  @IsOptional()
  campaignObjectives?: Record<string, any>;

  @IsObject()
  @IsOptional()
  knowledgeBase?: Record<string, any>;

  @IsObject()
  @IsOptional()
  responseConfig?: Record<string, any>;

  @IsObject()
  @IsOptional()
  channelConfig?: Record<string, any>;

  @IsBoolean()
  @IsOptional()
  contextReady?: boolean;

  @IsBoolean()
  @IsOptional()
  aiEnabled?: boolean;
}
