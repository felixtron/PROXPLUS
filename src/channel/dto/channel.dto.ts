import { IsString, IsOptional, IsEnum, IsObject } from 'class-validator';
import { ChannelType, ChannelStatus } from '@prisma/client';

export class CreateChannelDto {
  @IsString()
  tenantId: string;

  @IsEnum(ChannelType)
  type: ChannelType;

  @IsString()
  provider: string;

  @IsObject()
  @IsOptional()
  config?: Record<string, any>;

  @IsEnum(ChannelStatus)
  @IsOptional()
  status?: ChannelStatus;
}

export class UpdateChannelDto {
  @IsEnum(ChannelType)
  @IsOptional()
  type?: ChannelType;

  @IsString()
  @IsOptional()
  provider?: string;

  @IsObject()
  @IsOptional()
  config?: Record<string, any>;

  @IsEnum(ChannelStatus)
  @IsOptional()
  status?: ChannelStatus;
}
