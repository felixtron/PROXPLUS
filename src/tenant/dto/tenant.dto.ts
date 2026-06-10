import { IsString, IsOptional, IsObject, IsEnum, IsArray } from 'class-validator';
import { TenantStatus } from '@prisma/client';

export class CreateTenantDto {
  @IsString()
  subdomain: string;

  @IsString()
  @IsOptional()
  customDomain?: string;

  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  plan?: string;

  @IsObject()
  @IsOptional()
  features?: Record<string, any>;
}

export class UpdateTenantDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEnum(TenantStatus)
  @IsOptional()
  status?: TenantStatus;

  @IsString()
  @IsOptional()
  plan?: string;

  @IsObject()
  @IsOptional()
  features?: Record<string, any>;

  @IsString()
  @IsOptional()
  customDomain?: string;
}
