import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller.js';
import { NatsModule } from '../transports/nats.module.js';

@Module({
  imports: [NatsModule],
  controllers: [OrdersController],
  providers: [],
})
export class OrdersModule {}