import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import type { Request, Response } from 'express'; // <-- Agregado 'type'
import Stripe from 'stripe';
import { envs } from '../config/envs.js';
import { PaymentSessionDto } from './dto/payment-session.dto.js';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { NATS_SERVICE } from '../config/service.js';

@Injectable()
export class PaymentService {
  // Cambiado a camelCase
  private readonly stripe = new Stripe(envs.STRIPE_SECRET);
  constructor(@Inject(NATS_SERVICE) private readonly client: ClientProxy){}

  async createPaymentSession(paymentSessionDto: PaymentSessionDto) {
    const { orderId, currency, items } = paymentSessionDto;

    const lineItems = items.map((item) => ({
      price_data: {
        currency: currency,
        product_data: {
          name: item.name,
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    }));

    const session = await this.stripe.checkout.sessions.create({
      payment_intent_data: {
        metadata: {
          orderId: orderId,
        },
      },
      line_items: lineItems,
      mode: 'payment',
      // Cambiados a camelCase
      success_url: envs.STRIPE_SUCCESS_URL,
      cancel_url: envs.STRIPE_CANCEL_URL,
    });
    if(!session.url){
      throw new RpcException({
        status: HttpStatus.BAD_REQUEST,
        message:`could not create the payment session`,
      });
    }

    return {
      succes_url:session.success_url,
      cancel_url:session.cancel_url,
      url:session.url,
    };
  }

   stripeWebhook(req: Request, res: Response) {
    const sig = req.headers['stripe-signature'];
    if (!sig) {
      return res.status(400).send('Missing stripe-signature header');
    }
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(
        (req as Request & { rawBody: Buffer }).rawBody,
        sig,
        envs.STRIPE_ENDPOINTSECRET, 
      );
    } catch (err: any) {
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    switch (event.type) {
      case 'charge.succeeded': {
        const chargeSucceeded = event.data.object;
        console.log({
          metadata: chargeSucceeded.metadata,
        });
        const payload = {stripePaymentId: chargeSucceeded.id,
          orderId: chargeSucceeded.metadata.orderId,
          receipUrl: chargeSucceeded.receipt_url,
        };
        console.log({payload});
        this.client.emit('payment.succeeded', payload);
        break;
      }
      default:
        console.log(`Evento no manejado: ${event.type}`);
    }

    return res.status(200).json({ received: true });
  }
}