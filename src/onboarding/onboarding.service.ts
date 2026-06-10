import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateOnboardingDto } from './dto/onboarding.dto';

@Injectable()
export class OnboardingService {
  constructor(private readonly prisma: PrismaService) {}

  async getState(tenantId: string) {
    const state = await this.prisma.onboardingState.findUnique({
      where: { tenantId },
    });

    if (!state) {
      return this.prisma.onboardingState.create({
        data: {
          tenantId,
          step: 1,
          status: 'in_progress',
        },
      });
    }

    return state;
  }

  async updateState(tenantId: string, dto: UpdateOnboardingDto) {
    const state = await this.getState(tenantId);

    return this.prisma.onboardingState.update({
      where: { id: state.id },
      data: {
        step: dto.step,
        status: dto.status as any,
        companyProfile: dto.companyProfile,
        campaignObjectives: dto.campaignObjectives,
        knowledgeBase: dto.knowledgeBase,
        responseConfig: dto.responseConfig,
        channelConfig: dto.channelConfig,
        contextReady: dto.contextReady,
        aiEnabled: dto.aiEnabled,
      },
    });
  }

  async complete(tenantId: string) {
    const state = await this.getState(tenantId);

    return this.prisma.onboardingState.update({
      where: { id: state.id },
      data: {
        status: 'completed',
        step: 5,
      },
    });
  }
}
