import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import Stripe from 'stripe';

@Injectable()
export class BillingService {
  private stripe: any;

  constructor(private readonly prisma: PrismaService) {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (secretKey) {
      this.stripe = new Stripe(secretKey, {
        apiVersion: '2026-05-27.dahlia',
      });
    }
  }

  async createCustomer(tenantId: string, email: string, name: string) {
    if (!this.stripe) {
      throw new Error('Stripe not configured');
    }

    const customer = await this.stripe.customers.create({
      email,
      name,
      metadata: {
        tenantId,
      },
    });

    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        stripeCustomerId: customer.id,
      },
    });

    return customer;
  }

  async createSubscription(tenantId: string, priceId: string) {
    if (!this.stripe) {
      throw new Error('Stripe not configured');
    }

    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant?.stripeCustomerId) {
      throw new Error('Tenant has no Stripe customer');
    }

    const subscription = await this.stripe.subscriptions.create({
      customer: tenant.stripeCustomerId,
      items: [{ price: priceId }],
      metadata: {
        tenantId,
      },
    });

    return subscription;
  }

  async createCheckoutSession(tenantId: string, priceId: string, successUrl: string, cancelUrl: string) {
    if (!this.stripe) {
      throw new Error('Stripe not configured');
    }

    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new Error('Tenant not found');
    }

    // Create customer if not exists
    let customerId = tenant.stripeCustomerId;
    if (!customerId) {
      const customer = await this.createCustomer(tenantId, tenant.name, tenant.name);
      customerId = customer.id;
    }

    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        tenantId,
      },
    });

    return session;
  }

  async handleWebhook(event: any) {
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object as any;
        if (session.metadata?.tenantId) {
          await this.prisma.tenant.update({
            where: { id: session.metadata.tenantId },
            data: { status: 'active' },
          });
        }
        break;
      
      case 'invoice.payment_failed':
        const invoice = event.data.object as any;
        if (invoice.metadata?.tenantId) {
          await this.prisma.tenant.update({
            where: { id: invoice.metadata.tenantId },
            data: { status: 'suspended' },
          });
        }
        break;
    }

    return { received: true };
  }
}
