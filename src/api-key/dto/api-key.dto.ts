import { IsString, IsOptional, IsArray } from 'class-validator';

export class CreateApiKeyDto {
  @IsString()
  tenantId: string;

  @IsString()
  name: string;

  @IsArray()
  @IsOptional()
  permissions?: string[];
}

export class UpdateApiKeyDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsArray()
  @IsOptional()
  permissions?: string[];
}
