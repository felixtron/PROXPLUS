import { Controller, Get, Post, Put, Body, Param, Query } from '@nestjs/common';
import { OnboardingService } from './onboarding.service';
import { UpdateOnboardingDto } from './dto/onboarding.dto';

@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Get(':tenantId')
  async getState(@Param('tenantId') tenantId: string) {
    return this.onboardingService.getState(tenantId);
  }

  @Put(':tenantId')
  async updateState(
    @Param('tenantId') tenantId: string,
    @Body() dto: UpdateOnboardingDto,
  ) {
    return this.onboardingService.updateState(tenantId, dto);
  }

  @Post(':tenantId/complete')
  async complete(@Param('tenantId') tenantId: string) {
    return this.onboardingService.complete(tenantId);
  }
}
