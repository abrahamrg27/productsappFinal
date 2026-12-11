import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { AppService, type OrderPaidPayload } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @EventPattern('order.paid')
  handleOrderPaid(@Payload() order: OrderPaidPayload) {
    return this.appService.sendOrderPaidEmail(order);
  }
}