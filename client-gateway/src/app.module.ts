import { Module } from '@nestjs/common';
import { OrdersModule } from './orders/orders.module.js';
import { ProductsModule } from './products/products.module.js';
import { NatsModule } from './transports/nats.module.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [ProductsModule, OrdersModule, AuthModule, NatsModule],
  controllers: [],
  providers: [],
})
export class AppModule {}