import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RagService {
  constructor(private readonly prisma: PrismaService) {}

  async index(tenantId: string, content: string, type: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new Error('Tenant not found');
    }

    // TODO: Integrar con pgvector para embeddings
    // Placeholder: crea un contexto con chunks
    const context = await this.prisma.tenantContext.upsert({
      where: { tenantId },
      create: {
        tenantId,
        name: `${tenant.name} - Knowledge Base`,
        type: type as any,
        status: 'active',
        version: 1,
        chunkCount: 1,
        lastIndexed: new Date(),
      },
      update: {
        version: { increment: 1 },
        chunkCount: { increment: 1 },
        lastIndexed: new Date(),
      },
    });

    // Create chunk (placeholder - no embedding yet)
    await this.prisma.contextChunk.create({
      data: {
        tenantContextId: context.id,
        tenantId,
        content: content.substring(0, 4000),
        chunkIndex: context.chunkCount,
        metadata: { type, length: content.length },
      },
    });

    return {
      tenantId,
      contextId: context.id,
      type,
      contentLength: content.length,
      chunks: context.chunkCount,
      status: 'indexed',
      timestamp: new Date().toISOString(),
    };
  }

  async query(tenantId: string, query: string, limit: number = 5) {
    // TODO: Implementar vector similarity search con pgvector
    const context = await this.prisma.tenantContext.findUnique({
      where: { tenantId },
      include: {
        chunks: {
          take: limit,
          orderBy: { chunkIndex: 'asc' },
        },
      },
    });

    if (!context) {
      return {
        tenantId,
        query,
        results: [],
        count: 0,
        status: 'no_context',
        timestamp: new Date().toISOString(),
      };
    }

    // Placeholder: keyword matching
    const queryLower = query.toLowerCase();
    const results = context.chunks
      .filter((chunk) => chunk.content.toLowerCase().includes(queryLower))
      .map((chunk) => ({
        content: chunk.content,
        metadata: chunk.metadata,
        score: 0.5, // Placeholder score
      }));

    return {
      tenantId,
      query,
      results,
      count: results.length,
      contextVersion: context.version,
      status: 'success',
      timestamp: new Date().toISOString(),
    };
  }

  async getStatus(tenantId: string) {
    const context = await this.prisma.tenantContext.findFirst({
      where: { tenantId },
    });

    return {
      tenantId,
      status: context?.status || 'not_found',
      chunkCount: context?.chunkCount || 0,
      lastIndexed: context?.lastIndexed,
      version: context?.version || 0,
    };
  }
}
