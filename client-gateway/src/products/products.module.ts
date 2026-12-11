import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ProductController } from './products.controller.js';
import { NATS_SERVICE, PRODUCT_SERVICE } from '../config/service.js';
import { Env } from '../config/envs.js';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: NATS_SERVICE,
        transport: Transport.NATS,
        options: {
          servers: Env.natsServers,
        },
      },
    ]),
  ],
  controllers: [ProductController],
  providers: [],
})
export class ProductsModule {}
