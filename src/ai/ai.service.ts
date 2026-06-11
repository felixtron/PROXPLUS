import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AiService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor(private readonly prisma: PrismaService) {
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) {
      console.warn('GOOGLE_AI_API_KEY not set, AI features will be disabled');
      return;
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({
      model: process.env.GOOGLE_AI_MODEL || 'gemini-1.5-flash-latest',
    });
  }

  async generateResponse(tenantId: string, message: string, context?: string) {
    const startTime = Date.now();
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new Error('Tenant not found');
    }

    if (!this.model) {
      return {
        tenantId,
        message,
        context,
        response: 'AI service is not configured. Please set GOOGLE_AI_API_KEY.',
        model: 'none',
        tokensUsed: 0,
        latencyMs: Date.now() - startTime,
        timestamp: new Date().toISOString(),
      };
    }

    const prompt = context
      ? `Context: ${context}\n\nUser message: ${message}\n\nRespond as a helpful assistant for ${tenant.name}. Keep it concise and professional.`
      : `User message: ${message}\n\nRespond as a helpful assistant for ${tenant.name}. Keep it concise and professional.`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = result.response.text();
      const latencyMs = Date.now() - startTime;

      return {
        tenantId,
        message,
        context,
        response,
        model: process.env.GOOGLE_AI_MODEL || 'gemini-1.5-flash-latest',
        tokensUsed: result.response.usageMetadata?.totalTokenCount || 0,
        latencyMs,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('AI generation error:', error);
      return {
        tenantId,
        message,
        context,
        response: 'Sorry, I could not process your request at this time.',
        model: 'error',
        tokensUsed: 0,
        latencyMs: Date.now() - startTime,
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }
  }

  async analyzeIntent(tenantId: string, message: string) {
    const startTime = Date.now();

    if (!this.model) {
      return {
        tenantId,
        message,
        intent: 'general_inquiry',
        confidence: 0.5,
        entities: [],
        sentiment: 'neutral',
        timestamp: new Date().toISOString(),
      };
    }

    const prompt = `Analyze the following message and classify its intent. Return ONLY a JSON object with this exact structure:
{
  "intent": "one_of: general_inquiry|sales|support|appointment|complaint|greeting|goodbye|urgent",
  "confidence": 0.0_to_1.0,
  "entities": ["entity1", "entity2"],
  "sentiment": "positive|negative|neutral"
}

Message: "${message}"`;

    try {
      const result = await this.model.generateContent(prompt);
      const text = result.response.text();
      
      // Try to parse JSON from the response
      let parsed;
      try {
        // Extract JSON from markdown code blocks if present
        const jsonMatch = text.match(/```json\n?([\s\S]*?)\n?```/);
        const jsonStr = jsonMatch ? jsonMatch[1] : text;
        parsed = JSON.parse(jsonStr);
      } catch {
        parsed = {
          intent: 'general_inquiry',
          confidence: 0.5,
          entities: [],
          sentiment: 'neutral',
        };
      }

      return {
        tenantId,
        message,
        intent: parsed.intent || 'general_inquiry',
        confidence: parsed.confidence || 0.5,
        entities: parsed.entities || [],
        sentiment: parsed.sentiment || 'neutral',
        latencyMs: Date.now() - startTime,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Intent analysis error:', error);
      return {
        tenantId,
        message,
        intent: 'general_inquiry',
        confidence: 0.5,
        entities: [],
        sentiment: 'neutral',
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }
  }

  async classifyMessage(tenantId: string, message: string) {
    const intent = await this.analyzeIntent(tenantId, message);
    
    return {
      ...intent,
      priority: intent.confidence > 0.8 ? 'high' : intent.confidence > 0.6 ? 'normal' : 'low',
      shouldEscalate: intent.confidence < 0.5 || intent.intent === 'complaint' || intent.intent === 'urgent',
      category: intent.intent,
    };
  }
}
