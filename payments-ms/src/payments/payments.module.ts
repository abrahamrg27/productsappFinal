import { Module } from '@nestjs/common';
import { PaymentService } from './payments.service.js';
import { PaymentsController } from './payments.controller.js';
import { NatsModule } from '../transports/nats.module.js';

@Module({
  imports: [NatsModule],
  controllers: [PaymentsController],
  providers: [PaymentService],
})
export class PaymentsModule {}
